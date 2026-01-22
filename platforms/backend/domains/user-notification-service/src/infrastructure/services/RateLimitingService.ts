import { createClient, RedisClientType } from 'redis';

export class RateLimitingService {
  private redisClient: RedisClientType | null = null;
  private initialized: boolean = false;

  constructor() {
    // Initialize Redis client
    this.initializeRedis();
  }

  private async initializeRedis(): Promise<void> {
    try {
      // In a real implementation, you would get Redis configuration from environment variables
      const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
      
      this.redisClient = createClient({
        url: redisUrl
      });
      
      await this.redisClient.connect();
      this.initialized = true;
      console.log('Redis client initialized successfully for rate limiting');
    } catch (error) {
      console.error('Failed to initialize Redis client for rate limiting:', error);
      this.initialized = false;
    }
  }

  /**
   * Check if a user has exceeded the rate limit for a specific action
   * @param userId The user ID
   * @param action The action being rate limited (e.g., 'send_notification')
   * @param limit Maximum number of requests allowed
   * @param window Time window in seconds
   * @returns Object with isAllowed (boolean) and remaining requests
   */
  async checkRateLimit(
    userId: string,
    action: string,
    limit: number,
    window: number
  ): Promise<{ isAllowed: boolean; remaining: number; resetTime?: number }> {
    if (!this.initialized || !this.redisClient) {
      console.warn('Redis not initialized, skipping rate limiting check');
      return { isAllowed: true, remaining: limit };
    }

    try {
      const key = `rate_limit:${userId}:${action}`;
      
      // Get current count and TTL
      const [count, ttl] = await Promise.all([
        this.redisClient.get(key),
        this.redisClient.ttl(key)
      ]);
      
      const currentCount = count ? parseInt(count, 10) : 0;
      
      // If key doesn't exist or has expired
      if (currentCount === 0) {
        // Set the key with the limit and expiration
        await this.redisClient.setEx(key, window, '1');
        return { isAllowed: true, remaining: limit - 1 };
      }
      
      // If user is within the limit
      if (currentCount < limit) {
        // Increment the count
        const newCount = await this.redisClient.incr(key);
        return { isAllowed: true, remaining: limit - newCount };
      }
      
      // User has exceeded the limit
      return { 
        isAllowed: false, 
        remaining: 0,
        resetTime: ttl > 0 ? Date.now() + (ttl * 1000) : undefined
      };
    } catch (error) {
      console.error('Error checking rate limit:', error);
      // Fail open - allow the request if Redis is unavailable
      return { isAllowed: true, remaining: limit };
    }
  }

  /**
   * Check if a user is flooding notifications
   * @param userId The user ID
   * @param timeWindow Time window in seconds to check for flooding (default: 60 seconds)
   * @param threshold Number of notifications that constitutes flooding (default: 10)
   * @returns True if user is flooding, false otherwise
   */
  async isFlooding(
    userId: string,
    timeWindow: number = 60,
    threshold: number = 10
  ): Promise<boolean> {
    if (!this.initialized || !this.redisClient) {
      console.warn('Redis not initialized, skipping flood detection');
      return false;
    }

    try {
      const key = `flood_detection:${userId}`;
      
      // Get current count
      const count = await this.redisClient.get(key);
      const currentCount = count ? parseInt(count, 10) : 0;
      
      // If user has exceeded the threshold, they are flooding
      if (currentCount >= threshold) {
        return true;
      }
      
      // Increment the count with expiration
      if (currentCount === 0) {
        await this.redisClient.setEx(key, timeWindow, '1');
      } else {
        await this.redisClient.incr(key);
      }
      
      return false;
    } catch (error) {
      console.error('Error checking for flooding:', error);
      return false;
    }
  }

  /**
   * Apply rate limiting based on user type
   * @param userId The user ID
   * @param userType The type of user (standard, creator, business)
   * @returns Object with isAllowed (boolean) and remaining requests
   */
  async applyUserTypeRateLimit(
    userId: string,
    userType: 'standard' | 'creator' | 'business' = 'standard'
  ): Promise<{ isAllowed: boolean; remaining: number; limit: number }> {
    // Define rate limits per user type
    const rateLimits = {
      standard: { limit: 50, window: 3600 }, // 50 per hour
      creator: { limit: 500, window: 3600 }, // 500 per hour
      business: { limit: 2000, window: 3600 } // 2000 per hour
    };
    
    const { limit, window } = rateLimits[userType];
    
    const result = await this.checkRateLimit(userId, 'send_notification', limit, window);
    return {
      isAllowed: result.isAllowed,
      remaining: result.remaining,
      limit: limit
    };
  }

  /**
   * Reset rate limit for a user and action
   * @param userId The user ID
   * @param action The action
   */
  async resetRateLimit(userId: string, action: string): Promise<void> {
    if (!this.initialized || !this.redisClient) {
      return;
    }

    try {
      const key = `rate_limit:${userId}:${action}`;
      await this.redisClient.del(key);
    } catch (error) {
      console.error('Error resetting rate limit:', error);
    }
  }

  /**
   * Close the Redis connection
   */
  async close(): Promise<void> {
    if (this.redisClient) {
      await this.redisClient.quit();
    }
  }
}