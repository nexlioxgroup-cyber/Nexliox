import { createClient, RedisClientType } from 'redis';
import { Bid } from '../../domain/models/Auction';

export class AuctionCache {
  private redisClient: RedisClientType;
  private readonly CACHE_TTL = 300; // 5 minutes

  constructor() {
    // Initialize Redis client for caching
    this.redisClient = createClient({
      url: process.env.NEXLIOX_MONETIZATION_ADS_REDIS_URL || 'redis://localhost:6379'
    });
    
    // Connect to Redis
    this.redisClient.connect().catch(console.error);
  }

  async cacheBids(auctionId: string, bids: Bid[]): Promise<void> {
    if (!this.redisClient.isOpen) return;
    
    try {
      const key = this.getBidsCacheKey(auctionId);
      const bidsJson = JSON.stringify(bids);
      await this.redisClient.setEx(key, this.CACHE_TTL, bidsJson);
    } catch (error) {
      console.error('Error caching bids:', error);
    }
  }

  async getCachedBids(auctionId: string): Promise<Bid[] | null> {
    if (!this.redisClient.isOpen) return null;
    
    try {
      const key = this.getBidsCacheKey(auctionId);
      const cachedBids = await this.redisClient.get(key);
      
      if (cachedBids) {
        return JSON.parse(cachedBids);
      }
      
      return null;
    } catch (error) {
      console.error('Error getting cached bids:', error);
      return null;
    }
  }

  async invalidateBidsCache(auctionId: string): Promise<void> {
    if (!this.redisClient.isOpen) return;
    
    try {
      const key = this.getBidsCacheKey(auctionId);
      await this.redisClient.del(key);
    } catch (error) {
      console.error('Error invalidating bids cache:', error);
    }
  }

  private getBidsCacheKey(auctionId: string): string {
    return `auction:${auctionId}:bids`;
  }
}