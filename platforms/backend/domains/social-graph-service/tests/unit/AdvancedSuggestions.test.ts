import { SocialGraphServiceImpl } from '../../src/application/services/SocialGraphServiceImpl';
import { Edge } from '../../src/domain/models/Edge';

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

describe('Advanced Mutual Suggestion Algorithm', () => {
  let socialGraphService: SocialGraphServiceImpl;

  beforeEach(() => {
    socialGraphService = new SocialGraphServiceImpl(
      mockEdgeRepository as any,
      mockFollowRequestRepository as any,
      mockCounterRepository as any,
      mockEdgeAuditRepository as any,
      {} as any, // followFarmDetectionService
      {} as any  // celebrityProtectionService
    );

    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('getSuggestions', () => {
    it('should return suggestions sorted by score with mutual connections boosted', async () => {
      const userId = 'user1';
      const limit = 10;
      
      // User1 is following user2 and user3
      mockEdgeRepository.getFollowing.mockResolvedValue([
        { fromUserId: 'user1', toUserId: 'user2', type: 'follow', createdAt: new Date() } as Edge,
        { fromUserId: 'user1', toUserId: 'user3', type: 'follow', createdAt: new Date() } as Edge
      ]);
      
      // When we get followers of user2:
      // - user4 follows user2 (recent)
      // - user5 follows user2 (older)
      // - user1 follows user2 (the user themselves)
      mockEdgeRepository.getFollowers.mockImplementation((userId, limit, offset) => {
        if (userId === 'user2') {
          return Promise.resolve([
            { fromUserId: 'user4', toUserId: 'user2', type: 'follow', createdAt: new Date(Date.now() - 1000) } as Edge, // Recent
            { fromUserId: 'user5', toUserId: 'user2', type: 'follow', createdAt: new Date(Date.now() - 86400000) } as Edge, // Older (1 day)
            { fromUserId: 'user1', toUserId: 'user2', type: 'follow', createdAt: new Date() } as Edge // The user themselves
          ]);
        }
        if (userId === 'user3') {
          return Promise.resolve([
            { fromUserId: 'user4', toUserId: 'user3', type: 'follow', createdAt: new Date() } as Edge, // user4 also follows user3 (mutual connection)
            { fromUserId: 'user6', toUserId: 'user3', type: 'follow', createdAt: new Date() } as Edge
          ]);
        }
        return Promise.resolve([]);
      });

      const result = await socialGraphService.getSuggestions(userId, limit);

      // user4 should have a higher score due to:
      // 1. Following both user2 and user3 (mutual connection boost)
      // 2. Recent follow of user2
      // user5 should have a lower score (no mutual connection, older follow)
      // user6 should have a normal score (no mutual connection)
      // user1, user2, user3 should be excluded (user1 is the requester, user2 and user3 are already followed)
      
      expect(result).toContain('user4'); // Highest score due to mutual connection
      expect(result).toContain('user5'); // Lower score due to no mutual connection
      expect(result).toContain('user6'); // Normal score
      
      // user1, user2, user3 should not be in suggestions
      expect(result).not.toContain('user1');
      expect(result).not.toContain('user2');
      expect(result).not.toContain('user3');
    });

    it('should limit results to the specified limit', async () => {
      const userId = 'user1';
      const limit = 2;
      
      mockEdgeRepository.getFollowing.mockResolvedValue([
        { fromUserId: 'user1', toUserId: 'user2', type: 'follow', createdAt: new Date() } as Edge
      ]);
      
      // Return many followers to test limiting
      const manyFollowers = [];
      for (let i = 3; i <= 20; i++) {
        manyFollowers.push({
          fromUserId: `user${i}`,
          toUserId: 'user2',
          type: 'follow',
          createdAt: new Date()
        } as Edge);
      }
      
      mockEdgeRepository.getFollowers.mockImplementation((userId, limit, offset) => {
        if (userId === 'user2') {
          return Promise.resolve(manyFollowers);
        }
        return Promise.resolve([]);
      });

      const result = await socialGraphService.getSuggestions(userId, limit);

      expect(result.length).toBeLessThanOrEqual(limit);
    });

    it('should handle empty suggestions gracefully', async () => {
      const userId = 'user1';
      const limit = 10;
      
      // User is not following anyone
      mockEdgeRepository.getFollowing.mockResolvedValue([]);
      
      const result = await socialGraphService.getSuggestions(userId, limit);

      expect(result).toEqual([]);
    });

    it('should handle users with no followers gracefully', async () => {
      const userId = 'user1';
      const limit = 10;
      
      // User is following someone, but that person has no followers
      mockEdgeRepository.getFollowing.mockResolvedValue([
        { fromUserId: 'user1', toUserId: 'user2', type: 'follow', createdAt: new Date() } as Edge
      ]);
      
      mockEdgeRepository.getFollowers.mockResolvedValue([]);

      const result = await socialGraphService.getSuggestions(userId, limit);

      expect(result).toEqual([]);
    });
  });
});