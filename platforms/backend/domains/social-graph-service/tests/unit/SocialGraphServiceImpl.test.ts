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

describe('SocialGraphServiceImpl', () => {
  let socialGraphService: SocialGraphServiceImpl;

  // Mock services
  const mockFollowFarmDetectionService = {
    detectFollowFarmActivity: jest.fn(),
    shouldThrottleUser: jest.fn()
  };

  const mockCelebrityProtectionService = {
    checkCelebrityProtection: jest.fn(),
    requiresVerification: jest.fn()
  };

  beforeEach(() => {
    // Mock the follow farm detection service methods
    mockFollowFarmDetectionService.detectFollowFarmActivity.mockResolvedValue({ isFollowFarmer: false, riskScore: 0 });
    mockFollowFarmDetectionService.shouldThrottleUser.mockResolvedValue(false);
    
    // Mock the celebrity protection service methods
    mockCelebrityProtectionService.checkCelebrityProtection.mockResolvedValue({ isCelebrity: false, isThrottled: false, remainingRequests: Infinity });
    mockCelebrityProtectionService.requiresVerification.mockResolvedValue(false);

    socialGraphService = new SocialGraphServiceImpl(
      mockEdgeRepository as any,
      mockFollowRequestRepository as any,
      mockCounterRepository as any,
      mockEdgeAuditRepository as any,
      mockFollowFarmDetectionService as any,
      mockCelebrityProtectionService as any,
      undefined,
      undefined
    );

    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('followUser', () => {
    it('should create a follow edge and update counters', async () => {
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

      const result = await socialGraphService.followUser(fromUserId, toUserId);

      expect(result.type).toBe('follow');
      expect(mockEdgeRepository.create).toHaveBeenCalled();
      expect(mockCounterRepository.incrementFollowing).toHaveBeenCalledWith(fromUserId);
      expect(mockCounterRepository.incrementFollowers).toHaveBeenCalledWith(toUserId);
      expect(mockEdgeAuditRepository.create).toHaveBeenCalledWith({
        fromUserId,
        toUserId,
        action: 'follow',
        metadata: {}
      });
    });

    it('should throw an error when trying to follow yourself', async () => {
      const userId = 'user1';
      
      await expect(socialGraphService.followUser(userId, userId))
        .rejects
        .toThrow('Cannot follow yourself');
    });

    it('should return existing edge if already following', async () => {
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

      const result = await socialGraphService.followUser(fromUserId, toUserId);

      expect(result).toBe(existingEdge);
      expect(mockEdgeRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('unfollowUser', () => {
    it('should delete the follow edge and update counters', async () => {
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

      await socialGraphService.unfollowUser(fromUserId, toUserId);

      expect(mockEdgeRepository.delete).toHaveBeenCalledWith('edge1');
      expect(mockCounterRepository.decrementFollowing).toHaveBeenCalledWith(fromUserId);
      expect(mockCounterRepository.decrementFollowers).toHaveBeenCalledWith(toUserId);
      expect(mockEdgeAuditRepository.create).toHaveBeenCalledWith({
        fromUserId,
        toUserId,
        action: 'unfollow',
        metadata: {}
      });
    });

    it('should throw an error when not following the user', async () => {
      const fromUserId = 'user1';
      const toUserId = 'user2';
      
      mockEdgeRepository.findByUsers.mockResolvedValue(null);

      await expect(socialGraphService.unfollowUser(fromUserId, toUserId))
        .rejects
        .toThrow('Not following this user');
    });
  });

  describe('blockUser', () => {
    it('should create a block edge and update counters', async () => {
      const fromUserId = 'user1';
      const toUserId = 'user2';
      
      mockEdgeRepository.findByUsers.mockResolvedValue(null);
      mockEdgeRepository.create.mockResolvedValue({
        id: 'edge1',
        fromUserId,
        toUserId,
        type: 'block',
        metadata: {},
        createdAt: new Date(),
        updatedAt: new Date()
      } as Edge);
      
      mockCounterRepository.incrementBlocked.mockResolvedValue({} as Counter);
      mockEdgeAuditRepository.create.mockResolvedValue({} as any);

      const result = await socialGraphService.blockUser(fromUserId, toUserId);

      expect(result.type).toBe('block');
      expect(mockEdgeRepository.create).toHaveBeenCalled();
      expect(mockCounterRepository.incrementBlocked).toHaveBeenCalledWith(fromUserId);
      expect(mockEdgeAuditRepository.create).toHaveBeenCalledWith({
        fromUserId,
        toUserId,
        action: 'block',
        metadata: {}
      });
    });

    it('should remove existing follow relationships when blocking', async () => {
      const fromUserId = 'user1';
      const toUserId = 'user2';
      const existingFollowEdge = {
        id: 'edge1',
        fromUserId,
        toUserId,
        type: 'follow',
        metadata: {},
        createdAt: new Date(),
        updatedAt: new Date()
      } as Edge;
      
      mockEdgeRepository.findByUsers.mockResolvedValue(existingFollowEdge);
      mockEdgeRepository.create.mockResolvedValue({
        id: 'edge2',
        fromUserId,
        toUserId,
        type: 'block',
        metadata: {},
        createdAt: new Date(),
        updatedAt: new Date()
      } as Edge);
      
      mockEdgeRepository.delete.mockResolvedValue(undefined);
      mockCounterRepository.incrementBlocked.mockResolvedValue({} as Counter);
      mockCounterRepository.decrementFollowing.mockResolvedValue({} as Counter);
      mockCounterRepository.decrementFollowers.mockResolvedValue({} as Counter);
      mockEdgeAuditRepository.create.mockResolvedValue({} as any);

      const result = await socialGraphService.blockUser(fromUserId, toUserId);

      expect(result.type).toBe('block');
      expect(mockEdgeRepository.delete).toHaveBeenCalledWith('edge1');
      expect(mockCounterRepository.decrementFollowing).toHaveBeenCalledWith(fromUserId);
      expect(mockCounterRepository.decrementFollowers).toHaveBeenCalledWith(toUserId);
      expect(mockCounterRepository.incrementBlocked).toHaveBeenCalledWith(fromUserId);
    });
  });
});