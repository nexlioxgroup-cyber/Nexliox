export interface CacheService {
  /**
   * Get a value from the cache
   * @param key The cache key
   * @returns The cached value or null if not found
   */
  get<T>(key: string): Promise<T | null>;
  
  /**
   * Set a value in the cache
   * @param key The cache key
   * @param value The value to cache
   * @param ttl Time to live in seconds (optional)
   */
  set<T>(key: string, value: T, ttl?: number): Promise<void>;
  
  /**
   * Delete a value from the cache
   * @param key The cache key
   */
  delete(key: string): Promise<void>;
  
  /**
   * Invalidate all cache entries with a specific prefix
   * @param prefix The prefix to invalidate
   */
  invalidatePrefix(prefix: string): Promise<void>;
  
  /**
   * Check if a key exists in the cache
   * @param key The cache key
   * @returns True if the key exists, false otherwise
   */
  exists(key: string): Promise<boolean>;
}