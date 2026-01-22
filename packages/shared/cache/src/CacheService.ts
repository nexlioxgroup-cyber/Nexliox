import { createClient, RedisClientType } from 'redis';

export interface CacheOptions {
  ttl?: number; // Time to live in seconds
  namespace?: string; // Namespace for cache keys
}

export interface CacheConfig {
  redisUrl: string;
  defaultTTL: number;
  namespace: string;
}

export class CacheService {
  private redisClient: RedisClientType;
  private readonly DEFAULT_TTL: number;
  private readonly NAMESPACE: string;

  constructor(config: CacheConfig) {
    this.redisClient = createClient({ url: config.redisUrl });
    this.DEFAULT_TTL = config.defaultTTL;
    this.NAMESPACE = config.namespace;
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
   * Invalidate all keys with a specific prefix
   * @param prefix Key prefix to invalidate
   */
  async invalidatePrefix(prefix: string): Promise<void> {
    try {
      const fullPrefix = this.getFullKey(prefix);
      // Use SCAN to find all keys with the given prefix and delete them
      for await (const key of this.redisClient.scanIterator({ MATCH: `${fullPrefix}*`, COUNT: 100 })) {
        await this.redisClient.del(key);
      }
    } catch (error) {
      console.error(`Error invalidating cache prefix ${prefix}:`, error);
    }
  }

  /**
   * Invalidate all cache entries
   */
  async flushAll(): Promise<void> {
    try {
      await this.redisClient.flushAll();
    } catch (error) {
      console.error('Error flushing all cache entries:', error);
    }
  }

  /**
   * Get the full key with namespace
   * @param key Cache key
   * @returns Full key with namespace
   */
  private getFullKey(key: string): string {
    return `${this.NAMESPACE}:${key}`;
  }

  /**
   * Close the Redis connection
   */
  async close(): Promise<void> {
    try {
      await this.redisClient.quit();
    } catch (error) {
      console.error('Error closing Redis connection:', error);
    }
  }
}