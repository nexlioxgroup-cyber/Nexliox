import { FrequencyCappingService } from './FrequencyCappingService';
import { createClient, RedisClientType } from 'redis';

export class FrequencyCappingServiceImpl implements FrequencyCappingService {
  private redisClient: RedisClientType;

  constructor() {
    // Initialize Redis client for tracking impressions
    this.redisClient = createClient({
      url: process.env.NEXLIOX_MONETIZATION_ADS_REDIS_URL || 'redis://localhost:6379'
    });
    
    // Connect to Redis
    this.redisClient.connect().catch(console.error);
  }

  async isFrequencyCapReached(
    userId: string,
    campaignId: string,
    frequencyCap?: number,
    frequencyCapPeriod?: string
  ): Promise<boolean> {
    // If no frequency cap is set, user is not capped
    if (!frequencyCap || !frequencyCapPeriod) {
      return false;
    }

    // Get the current impression count for this user and campaign
    const key = this.getRedisKey(userId, campaignId, frequencyCapPeriod);
    const countStr = await this.redisClient.get(key);
    const count = countStr ? parseInt(countStr, 10) : 0;

    // Return true if user has reached or exceeded the frequency cap
    return count >= frequencyCap;
  }

  async recordImpression(userId: string, campaignId: string): Promise<void> {
    // Increment the impression count for this user and campaign
    const key = this.getRedisKey(userId, campaignId, 'day'); // Default to daily tracking
    await this.redisClient.incr(key);
    
    // Set expiration to ensure keys don't accumulate indefinitely
    // Set to 31 days to cover monthly caps
    await this.redisClient.expire(key, 31 * 24 * 60 * 60);
  }

  private getRedisKey(userId: string, campaignId: string, period: string): string {
    const now = new Date();
    let datePart = '';

    switch (period) {
      case 'hour':
        datePart = `${now.getFullYear()}${(now.getMonth() + 1).toString().padStart(2, '0')}${now.getDate().toString().padStart(2, '0')}${now.getHours().toString().padStart(2, '0')}`;
        break;
      case 'day':
        datePart = `${now.getFullYear()}${(now.getMonth() + 1).toString().padStart(2, '0')}${now.getDate().toString().padStart(2, '0')}`;
        break;
      case 'week':
        // Get the Monday of the current week
        const monday = new Date(now);
        monday.setDate(now.getDate() - now.getDay() + (now.getDay() === 0 ? -6 : 1));
        datePart = `${monday.getFullYear()}${(monday.getMonth() + 1).toString().padStart(2, '0')}${monday.getDate().toString().padStart(2, '0')}`;
        break;
      case 'month':
        datePart = `${now.getFullYear()}${(now.getMonth() + 1).toString().padStart(2, '0')}`;
        break;
      default:
        datePart = `${now.getFullYear()}${(now.getMonth() + 1).toString().padStart(2, '0')}${now.getDate().toString().padStart(2, '0')}`;
    }

    return `freq_cap:${userId}:${campaignId}:${period}:${datePart}`;
  }
}