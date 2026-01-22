import { RateLimitService } from '../../application/services/RateLimitService';
import { createClient, RedisClientType } from 'redis';

export class RedisRateLimitService implements RateLimitService {
  private redisClient: RedisClientType;
  private readonly PROFILE_EDIT_LIMIT_STANDARD = 10; // edits per day
  private readonly PROFILE_EDIT_LIMIT_VERIFIED = 60; // edits per day
  private readonly FOLLOW_LIMIT_STANDARD = 50; // follows per day
  private readonly FOLLOW_LIMIT_VERIFIED = 200; // follows per day
  private readonly TIME_WINDOW = 24 * 60 * 60; // 24 hours in seconds

  constructor(redisUrl: string) {
    this.redisClient = createClient({ url: redisUrl });
    this.redisClient.connect().catch(console.error);
  }

  async canEditProfile(userId: string, isVerified: boolean): Promise<boolean> {
    const limit = isVerified ? this.PROFILE_EDIT_LIMIT_VERIFIED : this.PROFILE_EDIT_LIMIT_STANDARD;
    const key = `profile_edits:${userId}`;
    
    const currentCount = await this.redisClient.get(key);
    const count = currentCount ? parseInt(currentCount, 10) : 0;
    
    return count < limit;
  }

  async canFollowUser(userId: string): Promise<boolean> {
    // For now, we'll use the same logic as profile edits but with different limits
    // In a more sophisticated implementation, we might want to check if the user is verified
    const key = `follows:${userId}`;
    
    const currentCount = await this.redisClient.get(key);
    const count = currentCount ? parseInt(currentCount, 10) : 0;
    
    // For simplicity, we'll assume all users have the standard limit
    // In a real implementation, we would check verification status
    return count < this.FOLLOW_LIMIT_STANDARD;
  }

  async recordProfileEdit(userId: string): Promise<void> {
    const key = `profile_edits:${userId}`;
    
    // Increment the counter
    const currentCount = await this.redisClient.incr(key);
    
    // If this is the first edit, set the expiration
    if (currentCount === 1) {
      await this.redisClient.expire(key, this.TIME_WINDOW);
    }
  }

  async recordFollow(userId: string): Promise<void> {
    const key = `follows:${userId}`;
    
    // Increment the counter
    const currentCount = await this.redisClient.incr(key);
    
    // If this is the first follow, set the expiration
    if (currentCount === 1) {
      await this.redisClient.expire(key, this.TIME_WINDOW);
    }
  }

  async getEditsRemaining(userId: string, isVerified: boolean): Promise<number> {
    const limit = isVerified ? this.PROFILE_EDIT_LIMIT_VERIFIED : this.PROFILE_EDIT_LIMIT_STANDARD;
    const key = `profile_edits:${userId}`;
    
    const currentCount = await this.redisClient.get(key);
    const count = currentCount ? parseInt(currentCount, 10) : 0;
    
    return Math.max(0, limit - count);
  }

  async getFollowsRemaining(userId: string): Promise<number> {
    // For simplicity, we'll assume all users have the standard limit
    // In a real implementation, we would check verification status
    const limit = this.FOLLOW_LIMIT_STANDARD;
    const key = `follows:${userId}`;
    
    const currentCount = await this.redisClient.get(key);
    const count = currentCount ? parseInt(currentCount, 10) : 0;
    
    return Math.max(0, limit - count);
  }
}