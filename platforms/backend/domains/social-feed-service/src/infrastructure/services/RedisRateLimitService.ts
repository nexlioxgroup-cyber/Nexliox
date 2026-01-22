import { RateLimitService } from '../../application/services/RateLimitService';
import { createClient, RedisClientType } from 'redis';

export class RedisRateLimitService implements RateLimitService {
  private redisClient: RedisClientType;
  private readonly OPERATION_LIMITS: { [key: string]: number } = {
    post: 30,      // 30 posts per hour
    comment: 100,  // 100 comments per hour
    like: 500,     // 500 likes per hour
    follow: 50     // 50 follows per hour
  };
  private readonly TIME_WINDOW = 60 * 60; // 1 hour in seconds

  constructor(redisUrl: string) {
    this.redisClient = createClient({ url: redisUrl });
    this.redisClient.connect().catch(console.error);
  }

  async canPerformOperation(userId: string, operation: string): Promise<boolean> {
    const limit = this.OPERATION_LIMITS[operation] || 100; // Default to 100 if not specified
    const key = `social_${operation}:${userId}`;
    
    const currentCount = await this.redisClient.get(key);
    const count = currentCount ? parseInt(currentCount, 10) : 0;
    
    return count < limit;
  }

  async recordOperation(userId: string, operation: string): Promise<void> {
    const key = `social_${operation}:${userId}`;
    
    // Increment the counter
    const currentCount = await this.redisClient.incr(key);
    
    // If this is the first operation, set the expiration
    if (currentCount === 1) {
      await this.redisClient.expire(key, this.TIME_WINDOW);
    }
  }

  async getOperationsRemaining(userId: string, operation: string): Promise<number> {
    const limit = this.OPERATION_LIMITS[operation] || 100; // Default to 100 if not specified
    const key = `social_${operation}:${userId}`;
    
    const currentCount = await this.redisClient.get(key);
    const count = currentCount ? parseInt(currentCount, 10) : 0;
    
    return Math.max(0, limit - count);
  }
}