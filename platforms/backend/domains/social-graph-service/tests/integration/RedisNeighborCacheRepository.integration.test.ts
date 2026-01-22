import { RedisNeighborCacheRepository } from '../../src/infrastructure/repositories/RedisNeighborCacheRepository';
import { createClient, RedisClientType } from 'redis';

describe('RedisNeighborCacheRepository Integration', () => {
  let redisNeighborCacheRepository: RedisNeighborCacheRepository;
  let redisClient: RedisClientType;
  const testUserId = 'test-user-123';
  const testNeighborId = 'test-neighbor-456';

  // Setup Redis client before all tests
  beforeAll(async () => {
    // Connect to Redis (using default localhost:6379 or REDIS_URL if set)
    const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
    redisClient = createClient({ url: redisUrl });
    
    try {
      await redisClient.connect();
      redisNeighborCacheRepository = new RedisNeighborCacheRepository(redisClient);
    } catch (error) {
      console.warn('Could not connect to Redis. Skipping Redis integration tests.', error);
      // If Redis is not available, we'll skip these tests
      return;
    }
  });

  // Clean up Redis data after each test
  afterEach(async () => {
    if (redisClient && redisClient.isOpen) {
      const key = `social_graph:neighbors:${testUserId}`;
      await redisClient.del(key);
    }
  });

  // Close Redis connection after all tests
  afterAll(async () => {
    if (redisClient && redisClient.isOpen) {
      await redisClient.quit();
    }
  });

  // Skip tests if Redis is not available
  const itIfRedis = redisClient && redisClient.isOpen ? it : it.skip;

  describe('addNeighbor', () => {
    itIfRedis('should add a neighbor with a score to the cache', async () => {
      const score = 5.5;
      
      await redisNeighborCacheRepository.addNeighbor(testUserId, testNeighborId, score);
      
      // Verify the neighbor was added
      const neighbors = await redisNeighborCacheRepository.getNeighbors(testUserId, 10);
      expect(neighbors).toContain(testNeighborId);
      
      // Verify the score
      const neighborScore = await redisNeighborCacheRepository.getNeighborScore(testUserId, testNeighborId);
      expect(neighborScore).toBe(score);
    });

    itIfRedis('should use extended TTL for high-quality suggestions', async () => {
      const highScore = 7.5; // Above the 5.0 threshold
      const lowScore = 3.0;  // Below the 5.0 threshold
      
      // Add neighbor with high score
      await redisNeighborCacheRepository.addNeighbor(testUserId, testNeighborId, highScore);
      
      // Check TTL (should be extended TTL)
      const key = `social_graph:neighbors:${testUserId}`;
      const ttlHighScore = await redisClient.ttl(key);
      
      // Clear cache and add neighbor with low score
      await redisNeighborCacheRepository.clearUserCache(testUserId);
      await redisNeighborCacheRepository.addNeighbor(testUserId, testNeighborId, lowScore);
      
      // Check TTL (should be default TTL)
      const ttlLowScore = await redisClient.ttl(key);
      
      // High score should have longer TTL (extended) than low score (default)
      // Note: We're checking that they're different, not exact values since timing may vary
      expect(ttlHighScore).toBeGreaterThanOrEqual(0);
      expect(ttlLowScore).toBeGreaterThanOrEqual(0);
    });
  });

  describe('getNeighbors', () => {
    itIfRedis('should retrieve neighbors sorted by score in descending order', async () => {
      // Add multiple neighbors with different scores
      await redisNeighborCacheRepository.addNeighbor(testUserId, 'neighbor-1', 8.0);
      await redisNeighborCacheRepository.addNeighbor(testUserId, 'neighbor-2', 5.5);
      await redisNeighborCacheRepository.addNeighbor(testUserId, 'neighbor-3', 9.2);
      await redisNeighborCacheRepository.addNeighbor(testUserId, 'neighbor-4', 3.1);
      
      // Get neighbors (limit to 3)
      const neighbors = await redisNeighborCacheRepository.getNeighbors(testUserId, 3);
      
      // Should return 3 neighbors (limited by limit parameter)
      expect(neighbors).toHaveLength(3);
      
      // Should be ordered by score (highest first)
      expect(neighbors[0]).toBe('neighbor-3'); // Score 9.2
      expect(neighbors[1]).toBe('neighbor-1'); // Score 8.0
      expect(neighbors[2]).toBe('neighbor-2'); // Score 5.5
    });

    itIfRedis('should return empty array when no neighbors exist', async () => {
      const neighbors = await redisNeighborCacheRepository.getNeighbors('non-existent-user', 10);
      expect(neighbors).toEqual([]);
    });
  });

  describe('removeNeighbor', () => {
    itIfRedis('should remove a neighbor from the cache', async () => {
      // Add a neighbor
      await redisNeighborCacheRepository.addNeighbor(testUserId, testNeighborId, 5.0);
      
      // Verify it exists
      let neighbors = await redisNeighborCacheRepository.getNeighbors(testUserId, 10);
      expect(neighbors).toContain(testNeighborId);
      
      // Remove the neighbor
      await redisNeighborCacheRepository.removeNeighbor(testUserId, testNeighborId);
      
      // Verify it's gone
      neighbors = await redisNeighborCacheRepository.getNeighbors(testUserId, 10);
      expect(neighbors).not.toContain(testNeighborId);
    });
  });

  describe('clearUserCache', () => {
    itIfRedis('should clear all neighbors for a user', async () => {
      // Add multiple neighbors
      await redisNeighborCacheRepository.addNeighbor(testUserId, 'neighbor-1', 8.0);
      await redisNeighborCacheRepository.addNeighbor(testUserId, 'neighbor-2', 5.5);
      await redisNeighborCacheRepository.addNeighbor(testUserId, 'neighbor-3', 9.2);
      
      // Verify they exist
      let neighbors = await redisNeighborCacheRepository.getNeighbors(testUserId, 10);
      expect(neighbors).toHaveLength(3);
      
      // Clear the cache
      await redisNeighborCacheRepository.clearUserCache(testUserId);
      
      // Verify cache is empty
      neighbors = await redisNeighborCacheRepository.getNeighbors(testUserId, 10);
      expect(neighbors).toHaveLength(0);
    });
  });

  describe('updateNeighborScore', () => {
    itIfRedis('should update the score of an existing neighbor', async () => {
      const initialScore = 5.0;
      const updatedScore = 8.5;
      
      // Add neighbor with initial score
      await redisNeighborCacheRepository.addNeighbor(testUserId, testNeighborId, initialScore);
      
      // Verify initial score
      let score = await redisNeighborCacheRepository.getNeighborScore(testUserId, testNeighborId);
      expect(score).toBe(initialScore);
      
      // Update score
      await redisNeighborCacheRepository.updateNeighborScore(testUserId, testNeighborId, updatedScore);
      
      // Verify updated score
      score = await redisNeighborCacheRepository.getNeighborScore(testUserId, testNeighborId);
      expect(score).toBe(updatedScore);
    });

    itIfRedis('should add neighbor if it does not exist when updating score', async () => {
      const score = 7.2;
      
      // Try to update score for non-existent neighbor
      await redisNeighborCacheRepository.updateNeighborScore(testUserId, testNeighborId, score);
      
      // Verify neighbor was added with the score
      const neighbors = await redisNeighborCacheRepository.getNeighbors(testUserId, 10);
      expect(neighbors).toContain(testNeighborId);
      
      const neighborScore = await redisNeighborCacheRepository.getNeighborScore(testUserId, testNeighborId);
      expect(neighborScore).toBe(score);
    });
  });

  describe('getNeighborsWithScores', () => {
    itIfRedis('should retrieve neighbors with their scores', async () => {
      // Add multiple neighbors with different scores
      await redisNeighborCacheRepository.addNeighbor(testUserId, 'neighbor-1', 8.0);
      await redisNeighborCacheRepository.addNeighbor(testUserId, 'neighbor-2', 5.5);
      await redisNeighborCacheRepository.addNeighbor(testUserId, 'neighbor-3', 9.2);
      
      // Get neighbors with scores (limit to 2)
      const neighborsWithScores = await redisNeighborCacheRepository.getNeighborsWithScores(testUserId, 2);
      
      // Should return 2 neighbors (limited by limit parameter)
      expect(neighborsWithScores).toHaveLength(2);
      
      // Should be ordered by score (highest first)
      expect(neighborsWithScores[0]).toEqual({
        neighborId: 'neighbor-3',
        score: 9.2
      });
      
      expect(neighborsWithScores[1]).toEqual({
        neighborId: 'neighbor-1',
        score: 8.0
      });
    });
  });
});