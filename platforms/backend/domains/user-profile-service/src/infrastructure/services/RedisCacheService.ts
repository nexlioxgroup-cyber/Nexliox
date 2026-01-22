import { CacheService } from '../../application/services/CacheService';
import { createClient, RedisClientType } from 'redis';

export class RedisCacheService implements CacheService {
  private redisClient: RedisClientType;

  constructor(redisUrl: string) {
    this.redisClient = createClient({ url: redisUrl });
    this.redisClient.connect().catch(console.error);
  }

  async get<T>(key: string): Promise<T | null> {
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

  async set<T>(key: string, value: T, ttl?: number): Promise<void> {
    try {
      const serializedValue = JSON.stringify(value);
      if (ttl) {
        await this.redisClient.setEx(key, ttl, serializedValue);
      } else {
        await this.redisClient.set(key, serializedValue);
      }
    } catch (error) {
      console.error(`Error setting cache key ${key}:`, error);
    }
  }

  async delete(key: string): Promise<void> {
    try {
      await this.redisClient.del(key);
    } catch (error) {
      console.error(`Error deleting cache key ${key}:`, error);
    }
  }

  async invalidatePrefix(prefix: string): Promise<void> {
    try {
      // Use SCAN to find all keys with the given prefix and delete them
      for await (const key of this.redisClient.scanIterator({ MATCH: `${prefix}*`, COUNT: 100 })) {
        await this.redisClient.del(key);
      }
    } catch (error) {
      console.error(`Error invalidating cache prefix ${prefix}:`, error);
    }
  }

  async exists(key: string): Promise<boolean> {
    try {
      const result = await this.redisClient.exists(key);
      return result > 0;
    } catch (error) {
      console.error(`Error checking cache key existence ${key}:`, error);
      return false;
    }
  }
}