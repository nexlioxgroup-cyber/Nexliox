import { createClient, RedisClientType } from 'redis';

export interface CacheOptions {
  ttl?: number; // Time to live in seconds
  namespace?: string; // Namespace for cache keys
}

export class RedisCacheService {
  private redisClient: RedisClientType;
  private readonly DEFAULT_TTL = 300; // 5 minutes default TTL
  private NAMESPACE: string = 'video_service';

  constructor(redisUrl: string, options?: { namespace?: string }) {
    this.redisClient = createClient({ url: redisUrl });
    this.NAMESPACE = options?.namespace || this.NAMESPACE;
    this.redisClient.connect().catch(console.error);
  }

  /**
   * Get a value from cache
   * @param key Cache key
   * @returns Cached value or null if not found
   */
  async get<T>(key: string): Promise<T | null> {
    try {
      const fullKey = this.getFullKey(key);
      const cachedValue = await this.redisClient.get(fullKey);
      
      if (cachedValue === null) {
        return null;
      }
      
      return JSON.parse(cachedValue) as T;
    } catch (error) {
      console.error(`Error getting cache key ${key}:`, error);
      return null;
    }
  }

  /**
   * Set a value in cache
   * @param key Cache key
   * @param value Value to cache
   * @param options Cache options (TTL, etc.)
   */
  async set<T>(key: string, value: T, options?: CacheOptions): Promise<void> {
    try {
      const fullKey = this.getFullKey(key);
      const ttl = options?.ttl || this.DEFAULT_TTL;
      const serializedValue = JSON.stringify(value);
      
      if (ttl > 0) {
        await this.redisClient.setEx(fullKey, ttl, serializedValue);
      } else {
        await this.redisClient.set(fullKey, serializedValue);
      }
    } catch (error) {
      console.error(`Error setting cache key ${key}:`, error);
    }
  }

  /**
   * Delete a value from cache
   * @param key Cache key
   */
  async delete(key: string): Promise<void> {
    try {
      const fullKey = this.getFullKey(key);
      await this.redisClient.del(fullKey);
    } catch (error) {
      console.error(`Error deleting cache key ${key}:`, error);
    }
  }

  /**
   * Check if a key exists in cache
   * @param key Cache key
   * @returns True if key exists, false otherwise
   */
  async exists(key: string): Promise<boolean> {
    try {
      const fullKey = this.getFullKey(key);
      const result = await this.redisClient.exists(fullKey);
      return result > 0;
    } catch (error) {
      console.error(`Error checking cache key ${key}:`, error);
      return false;
    }
  }

  /**
   * Invalidate all cache keys with a specific prefix
   * @param prefix Key prefix to invalidate
   */
  async invalidateByPrefix(prefix: string): Promise<void> {
    try {
      const fullPrefix = this.getFullKey(prefix);
      const keys = await this.redisClient.keys(`${fullPrefix}*`);
      
      if (keys.length > 0) {
        await this.redisClient.del(keys);
      }
    } catch (error) {
      console.error(`Error invalidating cache by prefix ${prefix}:`, error);
    }
  }

  /**
   * Get cache statistics
   * @returns Cache statistics
   */
  async getStats(): Promise<{ 
    keys: number; 
    memoryUsage?: number;
    hitRate?: number;
  }> {
    try {
      const keys = await this.redisClient.dbSize();
      return { keys };
    } catch (error) {
      console.error('Error getting cache stats:', error);
      return { keys: 0 };
    }
  }

  /**
   * Clear all cache entries for this namespace
   */
  async clearNamespace(): Promise<void> {
    try {
      const keys = await this.redisClient.keys(`${this.NAMESPACE}:*`);
      if (keys.length > 0) {
        await this.redisClient.del(keys);
      }
    } catch (error) {
      console.error(`Error clearing namespace ${this.NAMESPACE}:`, error);
    }
  }

  /**
   * Construct full key with namespace
   * @param key Base key
   * @returns Full key with namespace
   */
  private getFullKey(key: string): string {
    return `${this.NAMESPACE}:${key}`;
  }

  /**
   * Close the Redis connection
   */
  async close(): Promise<void> {
    await this.redisClient.quit();
  }
}