import { RedisClientType } from 'redis';
import { Edge } from '../../domain/models/Edge';

/**
 * Interface for neighbor cache repository operations.
 * Provides methods for managing user neighbor relationships in cache.
 * 
 * This interface defines the contract for caching user neighbor relationships
 * using a scoring mechanism for ranking. Neighbors are stored with scores that
 * represent the strength or quality of the relationship, enabling ranked retrieval.
 */
export interface NeighborCacheRepository {
  /**
   * Add a neighbor to a user's cache with a score for ranking.
   * 
   * Stores a neighbor relationship in the cache with an associated score
   * that determines the neighbor's rank. Higher scores indicate stronger
   * or more relevant relationships.
   * 
   * @param userId - The ID of the user for whom to add the neighbor
   * @param neighborId - The ID of the neighbor to add
   * @param score - The score for ranking the neighbor (higher is better)
   * 
   * @example
   * ```typescript
   * await repo.addNeighbor('user123', 'neighbor456', 8.5);
   * ```
   */
  addNeighbor(userId: string, neighborId: string, score: number): Promise<void>;
  
  /**
   * Get a user's neighbors from cache.
   * 
   * Retrieves the top neighbors for a user based on their scores in descending order.
   * The neighbors are returned as an array of IDs without their scores.
   * 
   * @param userId - The ID of the user whose neighbors to retrieve
   * @param limit - The maximum number of neighbors to return
   * @returns Array of neighbor IDs ordered by score (highest first)
   * 
   * @example
   * ```typescript
   * const neighbors = await repo.getNeighbors('user123', 10);
   * console.log(neighbors); // ['neighbor1', 'neighbor2', ...]
   * ```
   */
  getNeighbors(userId: string, limit: number): Promise<string[]>;
  
  /**
   * Remove a neighbor from a user's cache.
   * 
   * Removes a specific neighbor relationship from the user's cache.
   * 
   * @param userId - The ID of the user
   * @param neighborId - The ID of the neighbor to remove
   * 
   * @example
   * ```typescript
   * await repo.removeNeighbor('user123', 'neighbor456');
   * ```
   */
  removeNeighbor(userId: string, neighborId: string): Promise<void>;
  
  /**
   * Clear all cached neighbors for a user.
   * 
   * Removes all neighbor relationships for the specified user from the cache.
   * 
   * @param userId - The ID of the user whose cache to clear
   * 
   * @example
   * ```typescript
   * await repo.clearUserCache('user123');
   * ```
   */
  clearUserCache(userId: string): Promise<void>;
  
  /**
   * Update the score of a neighbor in the cache.
   * 
   * Updates the score of an existing neighbor relationship. If the neighbor
   * doesn't exist, it will be added. The TTL is adjusted based on the new score.
   * 
   * @param userId - The ID of the user
   * @param neighborId - The ID of the neighbor to update
   * @param score - The new score for the neighbor
   * 
   * @example
   * ```typescript
   * await repo.updateNeighborScore('user123', 'neighbor456', 9.2);
   * ```
   */
  updateNeighborScore(userId: string, neighborId: string, score: number): Promise<void>;
  
  /**
   * Get the score of a neighbor in the cache.
   * 
   * Retrieves the score associated with a specific neighbor relationship.
   * 
   * @param userId - The ID of the user
   * @param neighborId - The ID of the neighbor
   * @returns The score of the neighbor, or null if not found
   * 
   * @example
   * ```typescript
   * const score = await repo.getNeighborScore('user123', 'neighbor456');
   * if (score !== null) {
   *   console.log(`Neighbor score: ${score}`);
   * }
   * ```
   */
  getNeighborScore(userId: string, neighborId: string): Promise<number | null>;
  
  /**
   * Get multiple neighbors with their scores.
   * 
   * Retrieves the top neighbors for a user along with their scores.
   * Results are ordered by score in descending order.
   * 
   * @param userId - The ID of the user whose neighbors to retrieve
   * @param limit - The maximum number of neighbors to return
   * @returns Array of neighbor objects with IDs and scores
   * 
   * @example
   * ```typescript
   * const neighbors = await repo.getNeighborsWithScores('user123', 10);
   * neighbors.forEach(n => console.log(`${n.neighborId}: ${n.score}`));
   * ```
   */
  getNeighborsWithScores(userId: string, limit: number): Promise<Array<{neighborId: string, score: number}>>;
}

/**
 * Redis implementation of the NeighborCacheRepository interface.
 * Manages user neighbor relationships in Redis using sorted sets for efficient ranking.
 * 
 * This implementation uses Redis sorted sets to store neighbor relationships with scores.
 * Sorted sets provide efficient O(log N) operations for adding, removing, and retrieving
 * neighbors by rank. The implementation also includes automatic TTL management where
 * high-quality suggestions (score > 5) receive extended TTL.
 * 
 * Cache keys follow the pattern: social_graph:neighbors:{userId}
 * 
 * TTL Management:
 * - Default TTL: 1 hour (3600 seconds) for regular suggestions
 * - Extended TTL: 24 hours (86400 seconds) for high-quality suggestions (score > 5)
 */
export class RedisNeighborCacheRepository implements NeighborCacheRepository {
  private readonly NEIGHBOR_CACHE_PREFIX = 'social_graph:neighbors:';
  private readonly DEFAULT_TTL = 3600; // 1 hour in seconds
  private readonly EXTENDED_TTL = 86400; // 24 hours in seconds for high-quality suggestions

  /**
   * Creates a new RedisNeighborCacheRepository instance.
   * 
   * @param redisClient - The Redis client instance to use for cache operations
   * 
   * @example
   * ```typescript
   * const repo = new RedisNeighborCacheRepository(redisClient);
   * ```
   */
  constructor(private redisClient: RedisClientType) {}

  /**
   * Add a neighbor to a user's cache with a score for ranking.
   * 
   * Stores a neighbor relationship in Redis sorted set with the provided score.
   * Automatically manages TTL based on the score value - higher scores receive
   * extended TTL to preserve high-quality suggestions longer.
   * 
   * @param userId - The ID of the user for whom to add the neighbor
   * @param neighborId - The ID of the neighbor to add
   * @param score - The score for ranking the neighbor (higher is better)
   * 
   * @example
   * ```typescript
   * await repo.addNeighbor('user123', 'neighbor456', 8.5);
   * ```
   */
  async addNeighbor(userId: string, neighborId: string, score: number): Promise<void> {
    const key = this.getCacheKey(userId);
    await this.redisClient.zAdd(key, { score, value: neighborId });
    
    // Use extended TTL for high-quality suggestions (score > 5)
    const ttl = score > 5 ? this.EXTENDED_TTL : this.DEFAULT_TTL;
    await this.redisClient.expire(key, ttl);
  }

  /**
   * Get a user's neighbors from cache.
   * 
   * Retrieves the top neighbors for a user based on their scores in descending order.
   * The neighbors are returned as an array of IDs without their scores.
   * 
   * Handles different response formats from the Redis client to ensure compatibility.
   * 
   * @param userId - The ID of the user whose neighbors to retrieve
   * @param limit - The maximum number of neighbors to return
   * @returns Array of neighbor IDs ordered by score (highest first)
   * 
   * @example
   * ```typescript
   * const neighbors = await repo.getNeighbors('user123', 10);
   * console.log(neighbors); // ['neighbor1', 'neighbor2', ...]
   * ```
   */
  async getNeighbors(userId: string, limit: number): Promise<string[]> {
    const key = this.getCacheKey(userId);
    const result = await this.redisClient.zRange(key, 0, limit - 1, { REV: true });
    // Based on the Redis client documentation and tests, when using REV option,
    // the result should be an array of objects with score and value properties
    if (Array.isArray(result)) {
      // Check if result contains objects with score and value properties
      if (result.length > 0 && typeof result[0] === 'object' && result[0] !== null && 'value' in result[0]) {
        return (result as unknown as { score: number; value: string }[]).map(item => item.value);
      }
      // If result contains plain strings
      return result as unknown as string[];
    }
    return [];
  }

  /**
   * Remove a neighbor from a user's cache.
   * 
   * Removes a specific neighbor relationship from the user's Redis sorted set.
   * 
   * @param userId - The ID of the user
   * @param neighborId - The ID of the neighbor to remove
   * 
   * @example
   * ```typescript
   * await repo.removeNeighbor('user123', 'neighbor456');
   * ```
   */
  async removeNeighbor(userId: string, neighborId: string): Promise<void> {
    const key = this.getCacheKey(userId);
    await this.redisClient.zRem(key, neighborId);
  }

  /**
   * Clear all cached neighbors for a user.
   * 
   * Removes all neighbor relationships for the specified user by deleting
   * the entire Redis key associated with their neighbor cache.
   * 
   * @param userId - The ID of the user whose cache to clear
   * 
   * @example
   * ```typescript
   * await repo.clearUserCache('user123');
   * ```
   */
  async clearUserCache(userId: string): Promise<void> {
    const key = this.getCacheKey(userId);
    await this.redisClient.del(key);
  }

  /**
   * Update the score of a neighbor in the cache.
   * 
   * Updates the score of an existing neighbor relationship. If the neighbor
   * doesn't exist, it will be added. The TTL is adjusted based on the new score.
   * 
   * @param userId - The ID of the user
   * @param neighborId - The ID of the neighbor to update
   * @param score - The new score for the neighbor
   * 
   * @example
   * ```typescript
   * await repo.updateNeighborScore('user123', 'neighbor456', 9.2);
   * ```
   */
  async updateNeighborScore(userId: string, neighborId: string, score: number): Promise<void> {
    const key = this.getCacheKey(userId);
    await this.redisClient.zAdd(key, { score, value: neighborId });
    
    // Update TTL based on new score
    const ttl = score > 5 ? this.EXTENDED_TTL : this.DEFAULT_TTL;
    await this.redisClient.expire(key, ttl);
  }

  /**
   * Get the score of a neighbor in the cache.
   * 
   * Retrieves the score associated with a specific neighbor relationship
   * from the Redis sorted set.
   * 
   * @param userId - The ID of the user
   * @param neighborId - The ID of the neighbor
   * @returns The score of the neighbor, or null if not found
   * 
   * @example
   * ```typescript
   * const score = await repo.getNeighborScore('user123', 'neighbor456');
   * if (score !== null) {
   *   console.log(`Neighbor score: ${score}`);
   * }
   * ```
   */
  async getNeighborScore(userId: string, neighborId: string): Promise<number | null> {
    const key = this.getCacheKey(userId);
    const result = await this.redisClient.zScore(key, neighborId);
    return result !== null ? parseFloat(String(result)) : null;
  }

  /**
   * Get multiple neighbors with their scores.
   * 
   * Retrieves the top neighbors for a user along with their scores.
   * Results are ordered by score in descending order.
   * 
   * @param userId - The ID of the user whose neighbors to retrieve
   * @param limit - The maximum number of neighbors to return
   * @returns Array of neighbor objects with IDs and scores
   * 
   * @example
   * ```typescript
   * const neighbors = await repo.getNeighborsWithScores('user123', 10);
   * neighbors.forEach(n => console.log(`${n.neighborId}: ${n.score}`));
   * ```
   */
  async getNeighborsWithScores(userId: string, limit: number): Promise<Array<{neighborId: string, score: number}>> {
    const key = this.getCacheKey(userId);
    const result = await this.redisClient.zRangeWithScores(key, 0, limit - 1, { REV: true });
    
    if (Array.isArray(result)) {
      return result.map(item => ({
        neighborId: item.value,
        score: item.score
      }));
    }
    
    return [];
  }

  /**
   * Generate the Redis key for a user's neighbor cache.
   * 
   * Creates a consistent key format for storing user neighbor relationships
   * in Redis. The key follows the pattern: social_graph:neighbors:{userId}
   * 
   * @param userId - The ID of the user
   * @returns The Redis key for the user's neighbor cache
   * 
   * @private
   */
  private getCacheKey(userId: string): string {
    return `${this.NEIGHBOR_CACHE_PREFIX}${userId}`;
  }
}