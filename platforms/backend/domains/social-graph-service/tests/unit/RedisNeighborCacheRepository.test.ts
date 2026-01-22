import { RedisNeighborCacheRepository } from '../../src/infrastructure/repositories/RedisNeighborCacheRepository';

// Mock Redis client
const mockRedisClient = {
  zAdd: jest.fn(),
  zRange: jest.fn(),
  zRem: jest.fn(),
  del: jest.fn(),
  expire: jest.fn()
};

describe('RedisNeighborCacheRepository', () => {
  let neighborCacheRepository: RedisNeighborCacheRepository;

  beforeEach(() => {
    neighborCacheRepository = new RedisNeighborCacheRepository(mockRedisClient as any);
    jest.clearAllMocks();
  });

  describe('addNeighbor', () => {
    it('should add a neighbor to the cache with the correct score', async () => {
      const userId = 'user1';
      const neighborId = 'user2';
      const score = 1234567890;

      await neighborCacheRepository.addNeighbor(userId, neighborId, score);

      expect(mockRedisClient.zAdd).toHaveBeenCalledWith(
        'social_graph:neighbors:user1',
        { score, value: neighborId }
      );
      expect(mockRedisClient.expire).toHaveBeenCalledWith(
        'social_graph:neighbors:user1',
        3600
      );
    });
  });

  describe('getNeighbors', () => {
    it('should retrieve neighbors from the cache', async () => {
      const userId = 'user1';
      const limit = 10;
      
      mockRedisClient.zRange.mockResolvedValue([
        { score: 1234567890, value: 'user2' },
        { score: 1234567000, value: 'user3' }
      ]);

      const neighbors = await neighborCacheRepository.getNeighbors(userId, limit);

      expect(neighbors).toEqual(['user2', 'user3']);
      expect(mockRedisClient.zRange).toHaveBeenCalledWith(
        'social_graph:neighbors:user1',
        0,
        limit - 1,
        { REV: true }
      );
    });
  });

  describe('removeNeighbor', () => {
    it('should remove a neighbor from the cache', async () => {
      const userId = 'user1';
      const neighborId = 'user2';

      await neighborCacheRepository.removeNeighbor(userId, neighborId);

      expect(mockRedisClient.zRem).toHaveBeenCalledWith(
        'social_graph:neighbors:user1',
        neighborId
      );
    });
  });

  describe('clearUserCache', () => {
    it('should clear the user cache', async () => {
      const userId = 'user1';

      await neighborCacheRepository.clearUserCache(userId);

      expect(mockRedisClient.del).toHaveBeenCalledWith(
        'social_graph:neighbors:user1'
      );
    });
  });
});