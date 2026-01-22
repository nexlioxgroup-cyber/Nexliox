import RedisClient from "./RedisClient";
import { RedisClientType } from "redis";

class CacheService {
  private static instance: CacheService;
  private redisClient: RedisClientType;

  private constructor() {
    const redisConnection = RedisClient.getInstance();
    this.redisClient = redisConnection.getClient();
  }

  public static getInstance(): CacheService {
    if (!CacheService.instance) {
      CacheService.instance = new CacheService();
    }
    return CacheService.instance;
  }

  /**
   * Get a value from cache
   * @param key Cache key
   * @returns Cached value or null if not found
   */
  public async get<T>(key: string): Promise<T | null> {
    try {
      const value = await this.redisClient.get(key);
      if (value === null) {
        return null;
      }
      return JSON.parse(value) as T;
    } catch (error) {
      console.error(`Error getting cache key ${key}:`, error);
      return null;
    }
  }

  /**
   * Set a value in cache
   * @param key Cache key
   * @param value Value to cache
   * @param ttl Time to live in seconds (optional)
   */
  public async set<T>(key: string, value: T, ttl?: number): Promise<void> {
    try {
      const stringValue = JSON.stringify(value);
      if (ttl) {
        await this.redisClient.setEx(key, ttl, stringValue);
      } else {
        await this.redisClient.set(key, stringValue);
      }
    } catch (error) {
      console.error(`Error setting cache key ${key}:`, error);
    }
  }

  /**
   * Delete a value from cache
   * @param key Cache key
   */
  public async delete(key: string): Promise<void> {
    try {
      await this.redisClient.del(key);
    } catch (error) {
      console.error(`Error deleting cache key ${key}:`, error);
    }
  }

  /**
   * Check if a key exists in cache
   * @param key Cache key
   * @returns True if key exists, false otherwise
   */
  public async exists(key: string): Promise<boolean> {
    try {
      const result = await this.redisClient.exists(key);
      return result > 0;
    } catch (error) {
      console.error(`Error checking existence of cache key ${key}:`, error);
      return false;
    }
  }

  /**
   * Increment a numeric value in cache
   * @param key Cache key
   * @param amount Amount to increment by (default: 1)
   */
  public async increment(key: string, amount: number = 1): Promise<number> {
    try {
      return await this.redisClient.incrBy(key, amount);
    } catch (error) {
      console.error(`Error incrementing cache key ${key}:`, error);
      return 0;
    }
  }

  /**
   * Decrement a numeric value in cache
   * @param key Cache key
   * @param amount Amount to decrement by (default: 1)
   */
  public async decrement(key: string, amount: number = 1): Promise<number> {
    try {
      return await this.redisClient.decrBy(key, amount);
    } catch (error) {
      console.error(`Error decrementing cache key ${key}:`, error);
      return 0;
    }
  }

  /**
   * Close the Redis connection
   */
  public async close(): Promise<void> {
    const redisConnection = RedisClient.getInstance();
    await redisConnection.close();
  }
}

export default CacheService;