import { EdgeRepository } from '../../domain/repositories/EdgeRepository';
import { FollowRequestRepository } from '../../domain/repositories/FollowRequestRepository';
import { createClient, RedisClientType } from 'redis';

/**
 * Interface representing follow activity for detection purposes.
 * Used to track user follow behaviors that may indicate follow farming activity.
 */
export interface FollowActivity {
  /** 
   * ID of the user performing the action.
   * This is the user who is initiating follow requests.
   */
  userId: string;
  
  /** 
   * Timestamp of the action.
   * When the follow-related action occurred.
   */
  timestamp: Date;
  
  /** 
   * Type of action performed.
   * Can be 'follow' for direct follows, 'unfollow' for unfollowing, 
   * or 'follow_request' for follow requests that require approval.
   */
  action: 'follow' | 'unfollow' | 'follow_request';
  
  /** 
   * ID of the target user.
   * The user who is being followed or whose follow request is being processed.
   */
  targetUserId: string;
}

/**
 * Result interface for follow farm detection.
 * Contains the results of analyzing a user's follow behavior to determine
 * if they exhibit characteristics of a follow farm account.
 */
export interface FollowFarmDetectionResult {
  /** 
   * Whether the user is identified as a follow farmer.
   * True if the user exhibits follow farming behavior based on configured thresholds.
   */
  isFollowFarmer: boolean;
  
  /** 
   * Optional reason for the detection.
   * Provides human-readable explanation of why the user was flagged as a follow farmer.
   */
  reason?: string;
  
  /** 
   * Risk score from 0-100, where 100 is highest risk.
   * Quantifies the likelihood that the user is engaging in follow farming behavior.
   */
  riskScore: number;
}

/**
 * Configuration interface for follow farm detection settings.
 * Defines the thresholds and limits used for identifying and mitigating follow farm behavior.
 */
interface FollowFarmDetectionConfig {
  /** 
   * Threshold for follow farm detection (number of follows in 24h).
   * Users who follow more than this number of accounts within 24 hours
   * are flagged for additional scrutiny.
   */
  followThreshold: number;
  
  /** 
   * Minimum acceptance rate for follow requests.
   * Percentage (as decimal) of follow requests that must be accepted.
   * Users with rates below this threshold are considered follow farmers.
   */
  minAcceptanceRate: number;
  
  /** 
   * Throttle limit for follow farm accounts.
   * Maximum number of follow attempts allowed within the time window
   * for users flagged as follow farmers.
   */
  throttleLimit: number;
  
  /** 
   * Time window for rate limiting in seconds.
   * Defines the sliding window duration for tracking follow attempts.
   */
  timeWindowSeconds: number;
}

/**
 * Service for detecting and preventing follow farm behavior.
 * Follow farms are accounts that follow large numbers of users with low acceptance rates.
 * 
 * This service identifies potential follow farm accounts by analyzing their follow behavior
 * patterns, including high volume following with low acceptance rates. It uses a sliding window
 * algorithm with Redis sorted sets to track follow attempts and enforce rate limits on
 * accounts flagged as potential follow farmers.
 * 
 * Detection criteria:
 * 1. Following more than 1000 accounts within 24 hours
 * 2. Acceptance rate of follow requests below 1%
 * 
 * Mitigation strategies:
 * - Rate limiting for flagged accounts
 * - Throttling follow attempts
 */
export class FollowFarmDetectionService {
  private config: FollowFarmDetectionConfig;
  private redisClient: RedisClientType | null = null;
  
  /**
   * Creates a new FollowFarmDetectionService instance.
   * 
   * @param edgeRepository - Repository for accessing user follow relationships
   * @param followRequestRepository - Repository for accessing follow request data
   * @param redisUrl - Optional Redis connection URL for rate limiting storage
   * 
   * @example
   * ```typescript
   * const service = new FollowFarmDetectionService(edgeRepo, followReqRepo, 'redis://localhost:6379');
   * ```
   */
  constructor(
    private edgeRepository: EdgeRepository,
    private followRequestRepository: FollowRequestRepository,
    redisUrl?: string
  ) {
    // Default configuration values
    this.config = {
      followThreshold: 1000, // 1000 follows in 24h
      minAcceptanceRate: 0.01, // 1% acceptance rate
      throttleLimit: 50, // 50 follow attempts per time window when flagged
      timeWindowSeconds: 3600 // 1 hour time window
    };
    
    // Initialize Redis client if URL is provided
    if (redisUrl) {
      this.redisClient = createClient({ url: redisUrl });
      this.redisClient.connect().catch(console.error);
    }
  }

  /**
   * Detect follow farm activity for a user.
   * 
   * Analyzes a user's recent follow behavior to determine if they exhibit
   * characteristics of a follow farm account. The detection is based on:
   * 1. High volume following (more than 1000 follows in 24 hours)
   * 2. Low acceptance rate of follow requests (less than 1%)
   * 
   * @param userId - The ID of the user to analyze
   * @returns Follow farm detection result with risk assessment
   * 
   * @example
   * ```typescript
   * const result = await service.detectFollowFarmActivity('user123');
   * if (result.isFollowFarmer) {
   *   console.log(`User flagged as follow farmer: ${result.reason}`);
   * }
   * ```
   */
  async detectFollowFarmActivity(userId: string): Promise<FollowFarmDetectionResult> {
    // Check if user has followed more than 1000 people in the last 24 hours
    const recentFollows = await this.getRecentFollows(userId, 24);
    
    if (recentFollows.length > this.config.followThreshold) {
      // Check acceptance rate - if less than 1% of follow requests are accepted
      const recentFollowRequests = await this.getRecentFollowRequests(userId, 24);
      if (recentFollowRequests.length > 0) {
        const acceptedRequests = recentFollowRequests.filter(req => req.status === 'accepted').length;
        const acceptanceRate = acceptedRequests / recentFollowRequests.length;
        
        if (acceptanceRate < this.config.minAcceptanceRate) { // Less than 1% acceptance rate
          return {
            isFollowFarmer: true,
            reason: `High follow volume (${recentFollows.length} follows in 24h) with low acceptance rate (${(acceptanceRate * 100).toFixed(2)}%)`,
            riskScore: 95
          };
        }
      }
    }
    
    // Additional heuristics could be added here:
    // - Check for pattern-based following (same time intervals)
    // - Check for bot-like behavior (follow/unfollow cycles)
    // - Check for suspicious target accounts
    
    return {
      isFollowFarmer: false,
      riskScore: 0
    };
  }

  /**
   * Determine if a user should be throttled based on follow farm detection.
   * 
   * Checks if a user has been flagged as a follow farmer and if they should
   * be rate limited based on their recent follow attempt activity. Uses a
   * sliding window algorithm with Redis sorted sets to track follow attempts.
   * 
   * @param userId - The ID of the user to check
   * @returns True if the user should be throttled, false otherwise
   * 
   * @example
   * ```typescript
   * const shouldThrottle = await service.shouldThrottleUser('user123');
   * if (shouldThrottle) {
   *   // Apply rate limiting
   * }
   * ```
   */
  async shouldThrottleUser(userId: string): Promise<boolean> {
    const detectionResult = await this.detectFollowFarmActivity(userId);
    
    // If user is detected as a follow farmer, check if they should be throttled
    if (detectionResult.isFollowFarmer) {
      if (this.redisClient) {
        try {
          const key = `follow_farm_throttle:${userId}`;
          const currentTime = Math.floor(Date.now() / 1000);
          const windowStart = currentTime - this.config.timeWindowSeconds;
          
          // Remove old entries outside the time window
          await this.redisClient.zRemRangeByScore(key, 0, windowStart);
          
          // Get current count of requests in the window
          const currentCount = await this.redisClient.zCard(key);
          
          // Check if user is throttled
          return currentCount >= this.config.throttleLimit;
        } catch (error) {
          console.warn('Failed to check follow farm throttling, falling back to detection result', error);
          // Fallback to just the detection result if Redis fails
          return detectionResult.isFollowFarmer;
        }
      }
      
      // If no Redis client, fall back to just the detection result
      return detectionResult.isFollowFarmer;
    }
    
    return false;
  }

  /**
   * Record a follow attempt for rate limiting purposes.
   * 
   * Adds a timestamp entry to the Redis sorted set for the specified user,
   * allowing the service to track follow attempt frequency and enforce rate limits
   * for users flagged as potential follow farmers.
   * 
   * The entry includes a unique identifier combining timestamp and random value
   * to prevent collisions when multiple requests occur at the same second.
   * 
   * @param userId - The ID of the user attempting to follow
   * 
   * @example
   * ```typescript
   * await service.recordFollowAttempt('user123');
   * ```
   */
  async recordFollowAttempt(userId: string): Promise<void> {
    if (!this.redisClient) {
      return;
    }
    
    try {
      const key = `follow_farm_throttle:${userId}`;
      const currentTime = Math.floor(Date.now() / 1000);
      
      // Add current timestamp to the sorted set
      await this.redisClient.zAdd(key, { score: currentTime, value: `${currentTime}-${Math.random()}` });
      
      // Set expiration for the key to clean up old data
      await this.redisClient.expire(key, this.config.timeWindowSeconds + 60);
    } catch (error) {
      console.warn('Failed to record follow attempt for follow farm throttling', error);
    }
  }

  /**
   * Get recent follow actions for a user.
   * 
   * Retrieves all follow actions (edges) created by the specified user
   * within the given time period.
   * 
   * @param userId - The ID of the user whose follows to retrieve
   * @param hours - The number of hours to look back
   * @returns Array of recent follow actions
   * 
   * @private
   */
  private async getRecentFollows(userId: string, hours: number): Promise<any[]> {
    const since = new Date(Date.now() - hours * 60 * 60 * 1000);
    
    // Query the edges table for recent follows
    return await this.edgeRepository.getRecentFollowing(userId, since);
  }

  /**
   * Get recent follow requests for a user.
   * 
   * Retrieves all follow requests initiated by the specified user
   * within the given time period.
   * 
   * @param userId - The ID of the user whose follow requests to retrieve
   * @param hours - The number of hours to look back
   * @returns Array of recent follow requests
   * 
   * @private
   */
  private async getRecentFollowRequests(userId: string, hours: number): Promise<any[]> {
    const since = new Date(Date.now() - hours * 60 * 60 * 1000);
    
    // Query the follow_requests table for recent requests
    return await this.followRequestRepository.getRecentRequests(userId, since);
  }
}