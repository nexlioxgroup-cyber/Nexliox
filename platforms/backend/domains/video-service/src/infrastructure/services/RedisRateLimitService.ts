import { RateLimitService } from '../../application/services/RateLimitService';
import { createClient, RedisClientType } from 'redis';

export class RedisRateLimitService implements RateLimitService {
  private redisClient: RedisClientType;
  private readonly TIME_WINDOW = 60 * 60; // 1 hour in seconds

  constructor(redisUrl: string) {
    this.redisClient = createClient({ url: redisUrl });
    this.redisClient.connect().catch(console.error);
  }

  async canPerformOperation(userId: string, operation: string): Promise<boolean> {
    const limit = this.getLimitForOperation(operation);
    const key = `video_${operation}:${userId}`;
    
    const currentCount = await this.redisClient.get(key);
    const count = currentCount ? parseInt(currentCount, 10) : 0;
    
    return count < limit;
  }

  async recordOperation(userId: string, operation: string): Promise<void> {
    const key = `video_${operation}:${userId}`;
    
    // Increment the counter
    const currentCount = await this.redisClient.incr(key);
    
    // If this is the first operation, set the expiration
    if (currentCount === 1) {
      await this.redisClient.expire(key, this.TIME_WINDOW);
    }
  }

  async getOperationsRemaining(userId: string, operation: string): Promise<number> {
    const limit = this.getLimitForOperation(operation);
    const key = `video_${operation}:${userId}`;
    
    const currentCount = await this.redisClient.get(key);
    const count = currentCount ? parseInt(currentCount, 10) : 0;
    
    return Math.max(0, limit - count);
  }

  private getLimitForOperation(operation: string): number {
    switch (operation) {
      case 'upload':
        return 10; // 10 uploads per hour
      case 'view':
        return 100; // 100 views per hour
      default:
        return 1000; // 1000 operations per hour
    }
  }
}