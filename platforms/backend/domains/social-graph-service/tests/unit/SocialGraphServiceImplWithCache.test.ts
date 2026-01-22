import { SocialGraphServiceImpl } from '../../src/application/services/SocialGraphServiceImpl';
import { Edge } from '../../src/domain/models/Edge';
import { FollowRequest } from '../../src/domain/models/FollowRequest';
import { Counter } from '../../src/domain/models/Counter';

// Mock repositories
const mockEdgeRepository = {
  create: jest.fn(),
  findByUsers: jest.fn(),
  findByUserAndType: jest.fn(),
  delete: jest.fn(),
  update: jest.fn(),
  exists: jest.fn(),
  getFollowers: jest.fn(),
  getFollowing: jest.fn(),
  getMutuals: jest.fn()
};

const mockFollowRequestRepository = {
  create: jest.fn(),
  findById: jest.fn(),
  findByUsers: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  findPendingRequests: jest.fn(),
  expireRequests: jest.fn()
};

const mockCounterRepository = {
  create: jest.fn(),
  findByUserId: jest.fn(),
  update: jest.fn(),
  incrementFollowers: jest.fn(),
  decrementFollowers: jest.fn(),
  incrementFollowing: jest.fn(),
  decrementFollowing: jest.fn(),
  incrementBlocked: jest.fn(),
  decrementBlocked: jest.fn()
};

const mockEdgeAuditRepository = {
  create: jest.fn(),
  findByUserId: jest.fn(),
  findByAction: jest.fn(),
  deleteOlderThan: jest.fn()
};

const mockNeighborCacheRepository = {
  addNeighbor: jest.fn(),
  getNeighbors: jest.fn(),
  removeNeighbor: jest.fn(),
  clearUserCache: jest.fn()
};

// Mock services
const mockFollowFarmDetectionService = {
  detectFollowFarmActivity: jest.fn(),
  shouldThrottleUser: jest.fn()
};

const mockCelebrityProtectionService = {
  checkCelebrityProtection: jest.fn(),
  requiresVerification: jest.fn()
};

describe('SocialGraphServiceImpl with Redis Cache', () => {
  let socialGraphService: SocialGraphServiceImpl;

  beforeEach(() => {
    socialGraphService = new SocialGraphServiceImpl(
      mockEdgeRepository as any,
      mockFollowRequestRepository as any,
      mockCounterRepository as any,
      mockEdgeAuditRepository as any,
      mockFollowFarmDetectionService as any,
      mockCelebrityProtectionService as any,
      mockNeighborCacheRepository as any
    );

    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('getSuggestions', () => {
    it('should return cached suggestions when available', async () => {
      const userId = 'user1';
      const limit = 5;
      const cachedSuggestions = ['user2', 'user3', 'user4'];
      
      mockNeighborCacheRepository.getNeighbors.mockResolvedValue(cachedSuggestions);

      const result = await socialGraphService.getSuggestions(userId, limit);

      expect(result).toEqual(cachedSuggestions);
      expect(mockNeighborCacheRepository.getNeighbors).toHaveBeenCalledWith(userId, limit);
      // Should not call database methods when cache is available
      expect(mockEdgeRepository.getFollowing).not.toHaveBeenCalled();
    });

    it('should fall back to database when cache is empty', async () => {
      const userId = 'user1';
      const limit = 5;
      
      // Cache returns empty array
      mockNeighborCacheRepository.getNeighbors.mockResolvedValue([]);
      
      // Database returns some suggestions
      mockEdgeRepository.getFollowing.mockResolvedValue([
        { fromUserId: 'user1', toUserId: 'user2', type: 'follow' } as Edge
      ]);
      
      mockEdgeRepository.getFollowers.mockImplementation((userId, limit, offset) => {
        if (userId === 'user2') {
          return Promise.resolve([
            { fromUserId: 'user3', toUserId: 'user2', type: 'follow' } as Edge,
            { fromUserId: 'user4', toUserId: 'user2', type: 'follow' } as Edge
          ]);
        }
        return Promise.resolve([]);
      });

      const result = await socialGraphService.getSuggestions(userId, limit);

      expect(result).toEqual(['user3', 'user4']);
      expect(mockNeighborCacheRepository.getNeighbors).toHaveBeenCalledWith(userId, limit);
      expect(mockEdgeRepository.getFollowing).toHaveBeenCalledWith(userId, 100, 0);
      expect(mockEdgeRepository.getFollowers).toHaveBeenCalledWith('user2', 10, 0);
    });

    it('should refresh cache after computing suggestions from database', async () => {
      const userId = 'user1';
      const limit = 5;
      
      // Cache returns empty array
      mockNeighborCacheRepository.getNeighbors.mockResolvedValue([]);
      mockNeighborCacheRepository.clearUserCache.mockResolvedValue(undefined);
      mockNeighborCacheRepository.addNeighbor.mockResolvedValue(undefined);
      
      // Database returns some suggestions
      mockEdgeRepository.getFollowing.mockResolvedValue([
        { fromUserId: 'user1', toUserId: 'user2', type: 'follow', createdAt: new Date() } as Edge
      ]);
      
      mockEdgeRepository.getFollowers.mockImplementation((userId, limit, offset) => {
        if (userId === 'user2') {
          return Promise.resolve([
            { fromUserId: 'user3', toUserId: 'user2', type: 'follow', createdAt: new Date() } as Edge
          ]);
        }
        return Promise.resolve([]);
      });

      await socialGraphService.getSuggestions(userId, limit);

      // Should refresh cache
      expect(mockNeighborCacheRepository.clearUserCache).toHaveBeenCalledWith(userId);
      expect(mockNeighborCacheRepository.addNeighbor).toHaveBeenCalledWith(userId, 'user3', expect.any(Number));
    });
  });

  describe('followUser', () => {
    it('should refresh neighbor cache for both users after following', async () => {
      const fromUserId = 'user1';
      const toUserId = 'user2';
      
      mockEdgeRepository.findByUsers.mockResolvedValue(null);
      mockEdgeRepository.create.mockResolvedValue({
        id: 'edge1',
        fromUserId,
        toUserId,
        type: 'follow',
        metadata: {},
        createdAt: new Date(),
        updatedAt: new Date()
      } as Edge);
      
      mockCounterRepository.incrementFollowing.mockResolvedValue({} as Counter);
      mockCounterRepository.incrementFollowers.mockResolvedValue({} as Counter);
      mockEdgeAuditRepository.create.mockResolvedValue({} as any);
      mockNeighborCacheRepository.clearUserCache.mockResolvedValue(undefined);
      mockNeighborCacheRepository.addNeighbor.mockResolvedValue(undefined);

      await socialGraphService.followUser(fromUserId, toUserId);

      // Should refresh cache for both users
      expect(mockNeighborCacheRepository.clearUserCache).toHaveBeenCalledWith(fromUserId);
      expect(mockNeighborCacheRepository.clearUserCache).toHaveBeenCalledWith(toUserId);
    });
  });

  describe('unfollowUser', () => {
    it('should refresh neighbor cache for both users after unfollowing', async () => {
      const fromUserId = 'user1';
      const toUserId = 'user2';
      const existingEdge = {
        id: 'edge1',
        fromUserId,
        toUserId,
        type: 'follow',
        metadata: {},
        createdAt: new Date(),
        updatedAt: new Date()
      } as Edge;
      
      mockEdgeRepository.findByUsers.mockResolvedValue(existingEdge);
      mockEdgeRepository.delete.mockResolvedValue(undefined);
      mockCounterRepository.decrementFollowing.mockResolvedValue({} as Counter);
      mockCounterRepository.decrementFollowers.mockResolvedValue({} as Counter);
      mockEdgeAuditRepository.create.mockResolvedValue({} as any);
      mockNeighborCacheRepository.clearUserCache.mockResolvedValue(undefined);
      mockNeighborCacheRepository.addNeighbor.mockResolvedValue(undefined);

      await socialGraphService.unfollowUser(fromUserId, toUserId);

      // Should refresh cache for both users
      expect(mockNeighborCacheRepository.clearUserCache).toHaveBeenCalledWith(fromUserId);
      expect(mockNeighborCacheRepository.clearUserCache).toHaveBeenCalledWith(toUserId);
    });
  });

  describe('refreshNeighborCache', () => {
    it('should populate cache with user neighbors', async () => {
      const userId = 'user1';
      
      mockNeighborCacheRepository.clearUserCache.mockResolvedValue(undefined);
      mockEdgeRepository.getFollowers.mockResolvedValue([
        { fromUserId: 'user2', toUserId: 'user1', type: 'follow', createdAt: new Date('2023-01-01') } as Edge,
        { fromUserId: 'user3', toUserId: 'user1', type: 'follow', createdAt: new Date('2023-01-02') } as Edge
      ]);
      mockNeighborCacheRepository.addNeighbor.mockResolvedValue(undefined);

      await socialGraphService.refreshNeighborCache(userId);

      expect(mockNeighborCacheRepository.clearUserCache).toHaveBeenCalledWith(userId);
      expect(mockEdgeRepository.getFollowers).toHaveBeenCalledWith(userId, 1000, 0);
      expect(mockNeighborCacheRepository.addNeighbor).toHaveBeenCalledWith(userId, 'user2', new Date('2023-01-01').getTime());
      expect(mockNeighborCacheRepository.addNeighbor).toHaveBeenCalledWith(userId, 'user3', new Date('2023-01-02').getTime());
    });

    it('should do nothing if neighbor cache repository is not available', async () => {
      // Create service without neighbor cache repository
      const serviceWithoutCache = new SocialGraphServiceImpl(
        mockEdgeRepository as any,
        mockFollowRequestRepository as any,
        mockCounterRepository as any,
        mockEdgeAuditRepository as any,
        mockFollowFarmDetectionService as any,
        mockCelebrityProtectionService as any,
        undefined
      );

      await serviceWithoutCache.refreshNeighborCache('user1');

      // Should not throw any errors
      expect(true).toBe(true);
    });
  });
});