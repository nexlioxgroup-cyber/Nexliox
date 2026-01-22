import { SocialGraphServiceImpl } from '../../src/application/services/SocialGraphServiceImpl';
import { FollowFarmDetectionService } from '../../src/application/services/FollowFarmDetectionService';
import { CelebrityProtectionService } from '../../src/application/services/CelebrityProtectionService';
import { Edge } from '../../src/domain/models/Edge';
import { Counter } from '../../src/domain/models/Counter';
import { FollowRequest } from '../../src/domain/models/FollowRequest';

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
  getMutuals: jest.fn(),
  getRecentFollowing: jest.fn()
};

const mockFollowRequestRepository = {
  create: jest.fn(),
  findById: jest.fn(),
  findByUsers: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  findPendingRequests: jest.fn(),
  expireRequests: jest.fn(),
  getRecentRequests: jest.fn()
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

const mockKafkaEventPublisher = {
  publishEvent: jest.fn(),
  connect: jest.fn(),
  disconnect: jest.fn()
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

describe('SocialGraphServiceImpl with Follow Farm Detection', () => {
  let socialGraphService: SocialGraphServiceImpl;

  beforeEach(() => {
    socialGraphService = new SocialGraphServiceImpl(
      mockEdgeRepository as any,
      mockFollowRequestRepository as any,
      mockCounterRepository as any,
      mockEdgeAuditRepository as any,
      mockFollowFarmDetectionService as any,
      mockCelebrityProtectionService as any,
      mockNeighborCacheRepository as any,
      mockKafkaEventPublisher as any
    );

    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('followUser', () => {
    it('should throw an error when a follow farmer is throttled', async () => {
      const fromUserId = 'follow-farmer';
      const toUserId = 'target-user';
      
      // Mock the edge repository to return null (no existing edge)
      mockEdgeRepository.findByUsers.mockResolvedValue(null);
      
      // Mock the edge repository to return null (not blocked)
      mockEdgeRepository.findByUsers.mockResolvedValueOnce(null);
      
      // Mock follow farm detection to identify a follow farmer
      mockFollowFarmDetectionService.detectFollowFarmActivity.mockResolvedValue({
        isFollowFarmer: true,
        reason: 'High follow volume with low acceptance rate',
        riskScore: 95
      });
      
      // Mock throttling decision to throttle the user
      mockFollowFarmDetectionService.shouldThrottleUser.mockResolvedValue(true);
      
      // Expect the follow operation to throw an error
      await expect(socialGraphService.followUser(fromUserId, toUserId))
        .rejects
        .toThrow('Follow limit exceeded. Please try again later.');
      
      // Verify that the edge was not created
      expect(mockEdgeRepository.create).not.toHaveBeenCalled();
    });

    it('should allow a follow farmer to follow when not throttled', async () => {
      const fromUserId = 'follow-farmer';
      const toUserId = 'target-user';
      
      const mockEdge: Edge = {
        id: 'edge1',
        fromUserId,
        toUserId,
        type: 'follow',
        metadata: {},
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const mockCounter: Counter = {
        userId: toUserId,
        followersCount: 1,
        followingCount: 0,
        blockedCount: 0,
        updatedAt: new Date()
      };
      
      // Mock the edge repository to return null (no existing edge)
      mockEdgeRepository.findByUsers.mockResolvedValue(null);
      
      // Mock the edge repository to return null (not blocked)
      mockEdgeRepository.findByUsers.mockResolvedValueOnce(null);
      
      // Mock follow farm detection to identify a follow farmer
      mockFollowFarmDetectionService.detectFollowFarmActivity.mockResolvedValue({
        isFollowFarmer: true,
        reason: 'High follow volume with low acceptance rate',
        riskScore: 95
      });
      
      // Mock throttling decision to not throttle the user
      mockFollowFarmDetectionService.shouldThrottleUser.mockResolvedValue(false);
      
      // Mock edge creation
      mockEdgeRepository.create.mockResolvedValue(mockEdge);
      
      // Mock counter updates
      mockCounterRepository.incrementFollowing.mockResolvedValue(mockCounter);
      mockCounterRepository.incrementFollowers.mockResolvedValue(mockCounter);
      
      // Mock audit log creation
      mockEdgeAuditRepository.create.mockResolvedValue({});
      
      // Mock event publishing
      mockKafkaEventPublisher.publishEvent.mockResolvedValue(undefined);
      
      // Mock getFollowing to return an empty array to prevent iteration errors
      mockEdgeRepository.getFollowing.mockResolvedValue([]);
      
      const result = await socialGraphService.followUser(fromUserId, toUserId);
      
      expect(result).toEqual(mockEdge);
      expect(mockEdgeRepository.create).toHaveBeenCalledWith({
        fromUserId,
        toUserId,
        type: 'follow',
        metadata: {}
      });
      expect(mockCounterRepository.incrementFollowing).toHaveBeenCalledWith(fromUserId);
      expect(mockCounterRepository.incrementFollowers).toHaveBeenCalledWith(toUserId);
      expect(mockEdgeAuditRepository.create).toHaveBeenCalledWith({
        fromUserId,
        toUserId,
        action: 'follow',
        metadata: {}
      });
      expect(mockKafkaEventPublisher.publishEvent).toHaveBeenCalledWith({
        eventType: 'follow',
        fromUserId,
        toUserId,
        timestamp: expect.any(Number),
        metadata: {}
      });
      expect(mockKafkaEventPublisher.publishEvent).toHaveBeenCalledWith({
        eventType: 'counter_updated',
        fromUserId,
        toUserId,
        timestamp: expect.any(Number),
        metadata: {
          action: 'follow',
          followersCount: mockCounter.followersCount,
          followingCount: mockCounter.followingCount
        }
      });
    });
  });
});