import { SocialGraphServiceImpl } from '../../src/application/services/SocialGraphServiceImpl';
import { Edge } from '../../src/domain/models/Edge';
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

describe('Celebrity Protection', () => {
  let socialGraphService: SocialGraphServiceImpl;

  beforeEach(() => {
    socialGraphService = new SocialGraphServiceImpl(
      mockEdgeRepository as any,
      mockFollowRequestRepository as any,
      mockCounterRepository as any,
      mockEdgeAuditRepository as any
    );

    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('isCelebrity', () => {
    it('should return true for users with 10,000 or more followers', async () => {
      const userId = 'celebrity-user';
      
      mockCounterRepository.findByUserId.mockResolvedValue({
        userId,
        followersCount: 15000,
        followingCount: 100,
        blockedCount: 50,
        updatedAt: new Date()
      } as Counter);

      const result = await socialGraphService.isCelebrity(userId);

      expect(result).toBe(true);
    });

    it('should return false for users with fewer than 10,000 followers', async () => {
      const userId = 'regular-user';
      
      mockCounterRepository.findByUserId.mockResolvedValue({
        userId,
        followersCount: 5000,
        followingCount: 100,
        blockedCount: 50,
        updatedAt: new Date()
      } as Counter);

      const result = await socialGraphService.isCelebrity(userId);

      expect(result).toBe(false);
    });

    it('should return false for users with no counter data', async () => {
      const userId = 'new-user';
      
      mockCounterRepository.findByUserId.mockResolvedValue(null);

      const result = await socialGraphService.isCelebrity(userId);

      expect(result).toBe(false);
    });
  });

  describe('followUser', () => {
    it('should log when a celebrity is being followed', async () => {
      const fromUserId = 'user1';
      const toUserId = 'celebrity-user';
      
      // Mock console.log to verify it's called
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      
      mockEdgeRepository.findByUsers.mockResolvedValue(null);
      mockCounterRepository.findByUserId.mockResolvedValue({
        userId: toUserId,
        followersCount: 15000,
        followingCount: 100,
        blockedCount: 50,
        updatedAt: new Date()
      } as Counter);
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

      await socialGraphService.followUser(fromUserId, toUserId);

      expect(consoleSpy).toHaveBeenCalledWith(`User ${fromUserId} is following celebrity ${toUserId}`);
      
      consoleSpy.mockRestore();
    });

    it('should not log when a regular user is being followed', async () => {
      const fromUserId = 'user1';
      const toUserId = 'regular-user';
      
      // Mock console.log to verify it's not called
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      
      mockEdgeRepository.findByUsers.mockResolvedValue(null);
      mockCounterRepository.findByUserId.mockResolvedValue({
        userId: toUserId,
        followersCount: 5000,
        followingCount: 100,
        blockedCount: 50,
        updatedAt: new Date()
      } as Counter);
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

      await socialGraphService.followUser(fromUserId, toUserId);

      expect(consoleSpy).not.toHaveBeenCalledWith(expect.stringContaining('celebrity'));
      
      consoleSpy.mockRestore();
    });
  });
});