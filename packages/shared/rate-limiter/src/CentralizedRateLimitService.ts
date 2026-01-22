import { createClient, RedisClientType } from 'redis';
import { RateLimitConfig, DEFAULT_RATE_LIMIT_CONFIG } from './config';

/**
 * Centralized rate limiting service using Redis
 */
export class CentralizedRateLimitService {
  private redisClient: RedisClientType;
  private config: RateLimitConfig;
  private readonly DEFAULT_LIMITS: { [key: string]: number } = {
    // Authentication operations
    'auth:login': 10,      // 10 login attempts per hour
    'auth:signup': 5,      // 5 signup attempts per hour
    'auth:otp': 30,        // 30 OTP requests per hour
    'auth:refresh': 100,   // 100 refresh token requests per hour
    
    // User operations
    'user:profile_update': 50,  // 50 profile updates per hour
    'user:post_create': 100,    // 100 posts per hour
    'user:comment_create': 200, // 200 comments per hour
    'user:like': 1000,          // 1000 likes per hour
    
    // Payment operations
    'payment:transaction': 50,  // 50 transactions per hour
    
    // Video operations
    'video:upload': 10,         // 10 uploads per hour
    'video:view': 1000,         // 1000 views per hour
    
    // API operations (general)
    'api:read': 1000,           // 1000 read operations per hour
    'api:write': 100,           // 100 write operations per hour
  };

  constructor(redisUrl: string, config?: RateLimitConfig) {
    this.config = config || DEFAULT_RATE_LIMIT_CONFIG;
    this.redisClient = createClient({ url: redisUrl });
    this.redisClient.connect().catch(console.error);
  }

  /**
   * Get the limit for a specific user type
   * @param userType The type of user (standard, creator, business)
   * @returns The limit for the user type
   */
  getUserTypeLimit(userType: 'standard' | 'creator' | 'business'): number {
    return this.config.userTypeLimits[userType];
  }

  /**
   * Get the time window in seconds
   * @returns The time window in seconds
   */
  getTimeWindow(): number {
    return this.config.timeWindow;
  }

  /**
   * Check if an operation is allowed based on rate limits
   * @param identifier Unique identifier for the user/service (e.g., user ID, IP address)
   * @param operation The operation being rate limited
   * @param customLimit Optional custom limit for this operation
   * @returns Whether the operation is allowed
   */
  async isAllowed(identifier: string, operation: string, customLimit?: number, userType?: 'standard' | 'creator' | 'business'): Promise<boolean> {
    let limit = customLimit || this.DEFAULT_LIMITS[operation];
    
    // If no custom limit and no default limit, use user type limit
    if (!limit && userType) {
      limit = this.getUserTypeLimit(userType);
    } else if (!limit) {
      // Default to 100 if not specified
      limit = 100;
    }
    
    const key = `rate_limit:${operation}:${identifier}`;
    
    const currentCount = await this.redisClient.get(key);
    const count = currentCount ? parseInt(currentCount, 10) : 0;
    
    return count < limit;
  }

  /**
   * Record an operation for rate limiting purposes
   * @param identifier Unique identifier for the user/service
   * @param operation The operation being rate limited
   */
  async recordOperation(identifier: string, operation: string): Promise<void> {
    const key = `rate_limit:${operation}:${identifier}`;
    
    // Increment the counter
    const currentCount = await this.redisClient.incr(key);
    
    // If this is the first operation, set the expiration
    if (currentCount === 1) {
      await this.redisClient.expire(key, this.getTimeWindow());
    }
  }

  /**
   * Get the number of operations remaining before hitting the rate limit
   * @param identifier Unique identifier for the user/service
   * @param operation The operation being rate limited
   * @param customLimit Optional custom limit for this operation
   * @returns Number of operations remaining
   */
  async getOperationsRemaining(identifier: string, operation: string, customLimit?: number, userType?: 'standard' | 'creator' | 'business'): Promise<number> {
    let limit = customLimit || this.DEFAULT_LIMITS[operation];
    
    // If no custom limit and no default limit, use user type limit
    if (!limit && userType) {
      limit = this.getUserTypeLimit(userType);
    } else if (!limit) {
      // Default to 100 if not specified
      limit = 100;
    }
    
    const key = `rate_limit:${operation}:${identifier}`;
    
    const currentCount = await this.redisClient.get(key);
    const count = currentCount ? parseInt(currentCount, 10) : 0;
    
    return Math.max(0, limit - count);
  }

  /**
   * Reset rate limit for a specific identifier and operation
   * @param identifier Unique identifier for the user/service
   * @param operation The operation being rate limited
   */
  async resetRateLimit(identifier: string, operation: string): Promise<void> {
    const key = `rate_limit:${operation}:${identifier}`;
    await this.redisClient.del(key);
  }

  /**
   * Get rate limit information for a specific identifier and operation
   * @param identifier Unique identifier for the user/service
   * @param operation The operation being rate limited
   * @param customLimit Optional custom limit for this operation
   * @returns Rate limit information
   */
  async getRateLimitInfo(identifier: string, operation: string, customLimit?: number, userType?: 'standard' | 'creator' | 'business'): Promise<{
    allowed: boolean;
    limit: number;
    remaining: number;
    resetTime: number;
  }> {
    let limit = customLimit || this.DEFAULT_LIMITS[operation];
    
    // If no custom limit and no default limit, use user type limit
    if (!limit && userType) {
      limit = this.getUserTypeLimit(userType);
    } else if (!limit) {
      // Default to 100 if not specified
      limit = 100;
    }
    
    const key = `rate_limit:${operation}:${identifier}`;
    
    const currentCount = await this.redisClient.get(key);
    const count = currentCount ? parseInt(currentCount, 10) : 0;
    const remaining = Math.max(0, limit - count);
    
    // Get TTL to determine reset time
    const ttl = await this.redisClient.ttl(key);
    const resetTime = ttl > 0 ? Date.now() + ttl * 1000 : Date.now();
    
    return {
      allowed: remaining > 0,
      limit,
      remaining,
      resetTime
    };
  }

  /**
   * Block an identifier for a specific operation
   * @param identifier Unique identifier for the user/service
   * @param operation The operation being rate limited
   * @param duration Duration to block in seconds (default: 1 hour)
   */
  async blockIdentifier(identifier: string, operation: string, duration: number = 3600): Promise<void> {
    const key = `rate_limit:block:${operation}:${identifier}`;
    await this.redisClient.setEx(key, duration, 'blocked');
  }

  /**
   * Check if an identifier is blocked for a specific operation
   * @param identifier Unique identifier for the user/service
   * @param operation The operation being rate limited
   * @returns Whether the identifier is blocked
   */
  async isIdentifierBlocked(identifier: string, operation: string): Promise<boolean> {
    const key = `rate_limit:block:${operation}:${identifier}`;
    const result = await this.redisClient.get(key);
    return result === 'blocked';
  }
}