import { RedisNeighborCacheRepository } from '../../src/infrastructure/repositories/RedisNeighborCacheRepository';

// Mock Redis client
const mockRedisClient = {
  zAdd: jest.fn(),
  zRange: jest.fn(),
  zRem: jest.fn(),
  del: jest.fn(),
  expire: jest.fn()
};

describe('RedisNeighborCacheRepository Enhanced', () => {
  let redisNeighborCacheRepository: RedisNeighborCacheRepository;

  beforeEach(() => {
    redisNeighborCacheRepository = new RedisNeighborCacheRepository(mockRedisClient as any);
    
    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('getNeighbors', () => {
    it('should handle array of objects with score and value properties', async () => {
      const userId = 'user1';
      const limit = 10;
      
      // Mock Redis client to return array of objects
      mockRedisClient.zRange.mockResolvedValue([
        { score: 100, value: 'neighbor1' },
        { score: 90, value: 'neighbor2' },
        { score: 80, value: 'neighbor3' }
      ]);
      
      const result = await redisNeighborCacheRepository.getNeighbors(userId, limit);
      
      expect(result).toEqual(['neighbor1', 'neighbor2', 'neighbor3']);
      expect(mockRedisClient.zRange).toHaveBeenCalledWith(
        `social_graph:neighbors:${userId}`,
        0,
        limit - 1,
        { REV: true }
      );
    });

    it('should handle array of plain strings', async () => {
      const userId = 'user1';
      const limit = 10;
      
      // Mock Redis client to return array of strings
      mockRedisClient.zRange.mockResolvedValue(['neighbor1', 'neighbor2', 'neighbor3']);
      
      const result = await redisNeighborCacheRepository.getNeighbors(userId, limit);
      
      expect(result).toEqual(['neighbor1', 'neighbor2', 'neighbor3']);
      expect(mockRedisClient.zRange).toHaveBeenCalledWith(
        `social_graph:neighbors:${userId}`,
        0,
        limit - 1,
        { REV: true }
      );
    });

    it('should handle empty array', async () => {
      const userId = 'user1';
      const limit = 10;
      
      // Mock Redis client to return empty array
      mockRedisClient.zRange.mockResolvedValue([]);
      
      const result = await redisNeighborCacheRepository.getNeighbors(userId, limit);
      
      expect(result).toEqual([]);
      expect(mockRedisClient.zRange).toHaveBeenCalledWith(
        `social_graph:neighbors:${userId}`,
        0,
        limit - 1,
        { REV: true }
      );
    });
  });
});