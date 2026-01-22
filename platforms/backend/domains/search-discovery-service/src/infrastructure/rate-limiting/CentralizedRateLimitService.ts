import { createClient, RedisClientType } from 'redis';

/**
 * Centralized rate limiting service using Redis
 */
export class CentralizedRateLimitService {
  private redisClient: RedisClientType;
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
  
  private readonly TIME_WINDOW = 60 * 60; // 1 hour in seconds

  constructor(redisUrl: string) {
    this.redisClient = createClient({ url: redisUrl });
    this.redisClient.connect().catch(console.error);
  }

  /**
   * Check if an operation is allowed based on rate limits
   * @param identifier Unique identifier for the user/service (e.g., user ID, IP address)
   * @param operation The operation being rate limited
   * @param customLimit Optional custom limit for this operation
   * @returns Whether the operation is allowed
   */
  async isAllowed(identifier: string, operation: string, customLimit?: number): Promise<boolean> {
    const limit = customLimit || this.DEFAULT_LIMITS[operation] || 100; // Default to 100 if not specified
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
      await this.redisClient.expire(key, this.TIME_WINDOW);
    }
  }

  /**
   * Get the number of operations remaining before hitting the rate limit
   * @param identifier Unique identifier for the user/service
   * @param operation The operation being rate limited
   * @param customLimit Optional custom limit for this operation
   * @returns Number of operations remaining
   */
  async getOperationsRemaining(identifier: string, operation: string, customLimit?: number): Promise<number> {
    const limit = customLimit || this.DEFAULT_LIMITS[operation] || 100; // Default to 100 if not specified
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
  async getRateLimitInfo(identifier: string, operation: string, customLimit?: number): Promise<{
    allowed: boolean;
    limit: number;
    remaining: number;
    resetTime: number;
  }> {
    const limit = customLimit || this.DEFAULT_LIMITS[operation] || 100;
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