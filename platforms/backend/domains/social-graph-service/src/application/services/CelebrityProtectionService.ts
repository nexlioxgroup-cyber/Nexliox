import { CounterRepository } from '../../domain/repositories/CounterRepository';
import { createClient, RedisClientType } from 'redis';

/**
 * Result interface for celebrity protection checks.
 * Contains information about a user's celebrity status and rate limiting state.
 */
export interface CelebrityProtectionResult {
  /** 
   * Whether the user is considered a celebrity based on follower count.
   * Celebrities are users who have more followers than the configured threshold.
   */
  isCelebrity: boolean;
  
  /** 
   * Whether the user is currently being throttled due to rate limiting.
   * Throttling occurs when a celebrity user receives too many follow requests
   * within the configured time window.
   */
  isThrottled: boolean;
  
  /** 
   * Number of remaining requests before throttling occurs.
   * This represents how many more follow requests can be made before
   * the rate limit is exceeded.
   */
  remainingRequests: number;
  
  /** 
   * Optional reset time for throttling.
   * Indicates when the throttling will be lifted based on the sliding window algorithm.
   */
  resetTime?: Date;
}

/**
 * Configuration interface for celebrity protection settings.
 * Defines the thresholds and limits used for celebrity account protection.
 */
interface CelebrityProtectionConfig {
  /** 
   * Threshold for celebrity status (number of followers).
   * Users with follower counts equal to or greater than this value
   * are considered celebrities and subject to rate limiting.
   */
  celebrityThreshold: number;
  
  /** 
   * Throttle limit for celebrity accounts.
   * Maximum number of follow requests allowed within the time window.
   */
  celebrityThrottleLimit: number;
  
  /** 
   * Time window for rate limiting in seconds.
   * Defines the sliding window duration for tracking follow requests.
   */
  timeWindowSeconds: number;
}

/**
 * Service for protecting against celebrity account abuse and implementing rate limiting.
 * Celebrity accounts are those with a large number of followers that may be targeted for abuse.
 * 
 * This service uses a sliding window algorithm with Redis sorted sets to track follow requests
 * and enforce rate limits on celebrity accounts. When a user exceeds the configured number of
 * followers (celebrity threshold), they become subject to rate limiting to prevent abuse.
 * 
 * The service tracks follow attempts in real-time and applies throttling when the configured
 * limits are exceeded within the time window.
 */
export class CelebrityProtectionService {
  private config: CelebrityProtectionConfig;
  private redisClient: RedisClientType | null = null;
  
  /**
   * Creates a new CelebrityProtectionService instance.
   * 
   * @param counterRepository - Repository for accessing user follower counts
   * @param redisUrl - Optional Redis connection URL for rate limiting storage
   * 
   * @example
   * ```typescript
   * const service = new CelebrityProtectionService(counterRepo, 'redis://localhost:6379');
   * ```
   */
  constructor(
    private counterRepository: CounterRepository,
    redisUrl?: string
  ) {
    // Default configuration values
    this.config = {
      celebrityThreshold: 10000, // 10,000 followers to be considered a celebrity
      celebrityThrottleLimit: 100, // 100 requests per time window
      timeWindowSeconds: 3600 // 1 hour time window
    };
    
    // Initialize Redis client if URL is provided
    if (redisUrl) {
      this.redisClient = createClient({ url: redisUrl });
      this.redisClient.connect().catch(console.error);
    }
  }

  /**
   * Check celebrity protection status for a user.
   * 
   * Determines if a user is considered a celebrity based on their follower count
   * and checks if they are currently being throttled due to excessive follow requests.
   * 
   * Uses a sliding window algorithm with Redis sorted sets to track follow requests
   * within the configured time window. Old entries outside the window are automatically
   * removed, and the current count is calculated to determine throttling status.
   * 
   * @param userId - The ID of the user to check
   * @returns Celebrity protection result containing status, throttling info, and limits
   * 
   * @example
   * ```typescript
   * const result = await service.checkCelebrityProtection('user123');
   * if (result.isThrottled) {
   *   console.log(`Rate limit exceeded. Try again at ${result.resetTime}`);
   * }
   * ```
   */
  async checkCelebrityProtection(userId: string): Promise<CelebrityProtectionResult> {
    // Get user's follower count
    const counter = await this.counterRepository.findByUserId(userId);
    const followerCount = counter?.followersCount || 0;

    // Check if user is a celebrity (has more followers than threshold)
    const isCelebrity = followerCount >= this.config.celebrityThreshold;

    if (!isCelebrity) {
      return {
        isCelebrity: false,
        isThrottled: false,
        remainingRequests: Infinity
      };
    }

    // For celebrities, check if they're being throttled
    if (this.redisClient) {
      try {
        const key = `celebrity_throttle:${userId}`;
        const currentTime = Math.floor(Date.now() / 1000);
        const windowStart = currentTime - this.config.timeWindowSeconds;
        
        // Remove old entries outside the time window
        await this.redisClient.zRemRangeByScore(key, 0, windowStart);
        
        // Get current count of requests in the window
        const currentCount = await this.redisClient.zCard(key);
        
        // Check if user is throttled
        const isThrottled = currentCount >= this.config.celebrityThrottleLimit;
        
        // Get remaining requests
        const remainingRequests = Math.max(0, this.config.celebrityThrottleLimit - currentCount);
        
        // Calculate reset time (when the oldest request in window will expire)
        let resetTime: Date | undefined;
        if (currentCount > 0) {
          const oldestElements = await this.redisClient.zRange(key, 0, 0);
          if (oldestElements.length > 0) {
            // Get the score for the oldest element
            const scores = await this.redisClient.zScore(key, oldestElements[0]);
            if (scores !== null) {
              const oldestTime = scores;
              resetTime = new Date((oldestTime + this.config.timeWindowSeconds) * 1000);
            }
          }
        }
        
        return {
          isCelebrity: true,
          isThrottled,
          remainingRequests,
          resetTime
        };
      } catch (error) {
        console.warn('Failed to check celebrity throttling, falling back to no throttling', error);
        // Fallback to no throttling if Redis fails
        return {
          isCelebrity: true,
          isThrottled: false,
          remainingRequests: this.config.celebrityThrottleLimit
        };
      }
    }
    
    // If no Redis client, fall back to simplified implementation
    return {
      isCelebrity: true,
      isThrottled: false,
      remainingRequests: this.config.celebrityThrottleLimit
    };
  }

  /**
   * Record a follow attempt for rate limiting purposes.
   * 
   * Adds a timestamp entry to the Redis sorted set for the specified user,
   * allowing the service to track follow request frequency and enforce rate limits.
   * 
   * The entry includes a unique identifier combining timestamp and random value
   * to prevent collisions when multiple requests occur at the same second.
   * 
   * @param userId - The ID of the celebrity user being followed
   * 
   * @example
   * ```typescript
   * await service.recordFollowAttempt('celebrity123');
   * ```
   */
  async recordFollowAttempt(userId: string): Promise<void> {
    if (!this.redisClient) {
      return;
    }
    
    try {
      const key = `celebrity_throttle:${userId}`;
      const currentTime = Math.floor(Date.now() / 1000);
      const windowStart = currentTime - this.config.timeWindowSeconds;
      
      // Add current timestamp to the sorted set
      await this.redisClient.zAdd(key, { score: currentTime, value: `${currentTime}-${Math.random()}` });
      
      // Set expiration for the key to clean up old data
      await this.redisClient.expire(key, this.config.timeWindowSeconds + 60);
    } catch (error) {
      console.warn('Failed to record follow attempt for celebrity throttling', error);
    }
  }

  /**
   * Check if a user requires verification based on celebrity protection.
   * 
   * Determines if additional verification steps are required when following
   * a celebrity account. Currently, this simply checks if the user is a celebrity,
   * but could be extended to include more sophisticated verification logic.
   * 
   * @param userId - The ID of the user to check
   * @returns True if verification is required (user is a celebrity), false otherwise
   * 
   * @example
   * ```typescript
   * const needsVerification = await service.requiresVerification('user123');
   * if (needsVerification) {
   *   // Implement verification flow
   * }
   * ```
   */
  async requiresVerification(userId: string): Promise<boolean> {
    const protection = await this.checkCelebrityProtection(userId);
    // In a real implementation, this might check if the user is requesting
    // verification or if they've exceeded certain thresholds
    return protection.isCelebrity;
  }
}