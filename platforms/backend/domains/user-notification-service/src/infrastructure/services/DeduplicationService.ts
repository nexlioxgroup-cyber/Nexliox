import { createClient, RedisClientType } from 'redis';

export class DeduplicationService {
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
      console.log('Redis client initialized successfully');
    } catch (error) {
      console.error('Failed to initialize Redis client:', error);
      this.initialized = false;
    }
  }

  /**
   * Check if a notification is a duplicate
   * @param userId The user ID
   * @param eventType The type of event/notification
   * @param dedupeKey A unique key for deduplication (optional)
   * @param timeWindow Time window in seconds to check for duplicates (default: 1 hour)
   * @returns True if duplicate, false otherwise
   */
  async isDuplicate(
    userId: string,
    eventType: string,
    dedupeKey?: string,
    timeWindow: number = 3600 // 1 hour default
  ): Promise<boolean> {
    if (!this.initialized || !this.redisClient) {
      console.warn('Redis not initialized, skipping deduplication check');
      return false;
    }

    try {
      // Generate a key for deduplication
      const key = dedupeKey || `dedupe:${userId}:${eventType}`;
      
      // Check if the key exists in Redis
      const exists = await this.redisClient.exists(key);
      
      return exists === 1;
    } catch (error) {
      console.error('Error checking for duplicate notification:', error);
      return false;
    }
  }

  /**
   * Mark a notification as processed to prevent duplicates
   * @param userId The user ID
   * @param eventType The type of event/notification
   * @param dedupeKey A unique key for deduplication (optional)
   * @param ttl Time to live in seconds (default: 1 hour)
   * @returns True if successfully marked, false otherwise
   */
  async markAsProcessed(
    userId: string,
    eventType: string,
    dedupeKey?: string,
    ttl: number = 3600 // 1 hour default
  ): Promise<boolean> {
    if (!this.initialized || !this.redisClient) {
      console.warn('Redis not initialized, skipping deduplication marking');
      return false;
    }

    try {
      // Generate a key for deduplication
      const key = dedupeKey || `dedupe:${userId}:${eventType}`;
      
      // Set the key with TTL
      await this.redisClient.setEx(key, ttl, '1');
      
      return true;
    } catch (error) {
      console.error('Error marking notification as processed:', error);
      return false;
    }
  }

  /**
   * Clear deduplication records for a user
   * @param userId The user ID
   * @returns Number of keys deleted
   */
  async clearUserDeduplicationRecords(userId: string): Promise<number> {
    if (!this.initialized || !this.redisClient) {
      console.warn('Redis not initialized, skipping deduplication clearing');
      return 0;
    }

    try {
      // Find all keys for this user
      const pattern = `dedupe:${userId}:*`;
      const keys = await this.redisClient.keys(pattern);
      
      if (keys.length === 0) {
        return 0;
      }
      
      // Delete all keys
      const result = await this.redisClient.del(keys);
      return result;
    } catch (error) {
      console.error('Error clearing user deduplication records:', error);
      return 0;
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