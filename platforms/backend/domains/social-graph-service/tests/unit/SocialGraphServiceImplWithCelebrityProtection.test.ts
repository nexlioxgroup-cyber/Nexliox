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

describe('SocialGraphServiceImpl with Celebrity Protection', () => {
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
    it('should log when following a celebrity that requires verification', async () => {
      const fromUserId = 'regular-user';
      const toUserId = 'celebrity-user';
      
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
        followersCount: 15000, // Celebrity threshold is 10,000
        followingCount: 100,
        blockedCount: 50,
        updatedAt: new Date()
      };
      
      // Mock console.log to verify it's called
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      
      // Mock the edge repository to return null (no existing edge)
      mockEdgeRepository.findByUsers.mockResolvedValue(null);
      
      // Mock the edge repository to return null (not blocked)
      mockEdgeRepository.findByUsers.mockResolvedValueOnce(null);
      
      // Mock celebrity detection to identify a celebrity
      mockCounterRepository.findByUserId.mockResolvedValue(mockCounter);
      
      // Mock celebrity protection to require verification
      mockCelebrityProtectionService.requiresVerification.mockResolvedValue(true);
      
      // Mock edge creation
      mockEdgeRepository.create.mockResolvedValue(mockEdge);
      
      // Mock counter updates
      mockCounterRepository.incrementFollowing.mockResolvedValue(mockCounter);
      mockCounterRepository.incrementFollowers.mockResolvedValue({
        ...mockCounter,
        followersCount: 15001
      });
      
      // Mock audit log creation
      mockEdgeAuditRepository.create.mockResolvedValue({});
      
      // Mock event publishing
      mockKafkaEventPublisher.publishEvent.mockResolvedValue(undefined);
      
      const result = await socialGraphService.followUser(fromUserId, toUserId);
      
      expect(result).toEqual(mockEdge);
      expect(consoleSpy).toHaveBeenCalledWith(`User ${fromUserId} is following celebrity ${toUserId}`);
      
      // Verify all the operations were called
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
          followersCount: 15001,
          followingCount: mockCounter.followingCount
        }
      });
      
      consoleSpy.mockRestore();
    });

    it('should not log when following a celebrity that does not require verification', async () => {
      const fromUserId = 'regular-user';
      const toUserId = 'celebrity-user';
      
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
        followersCount: 15000, // Celebrity threshold is 10,000
        followingCount: 100,
        blockedCount: 50,
        updatedAt: new Date()
      };
      
      // Mock console.log to verify it's not called
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      
      // Mock the edge repository to return null (no existing edge)
      mockEdgeRepository.findByUsers.mockResolvedValue(null);
      
      // Mock the edge repository to return null (not blocked)
      mockEdgeRepository.findByUsers.mockResolvedValueOnce(null);
      
      // Mock celebrity detection to identify a celebrity
      mockCounterRepository.findByUserId.mockResolvedValue(mockCounter);
      
      // Mock celebrity protection to not require verification
      mockCelebrityProtectionService.requiresVerification.mockResolvedValue(false);
      
      // Mock edge creation
      mockEdgeRepository.create.mockResolvedValue(mockEdge);
      
      // Mock counter updates
      mockCounterRepository.incrementFollowing.mockResolvedValue(mockCounter);
      mockCounterRepository.incrementFollowers.mockResolvedValue({
        ...mockCounter,
        followersCount: 15001
      });
      
      // Mock audit log creation
      mockEdgeAuditRepository.create.mockResolvedValue({});
      
      // Mock event publishing
      mockKafkaEventPublisher.publishEvent.mockResolvedValue(undefined);
      
      const result = await socialGraphService.followUser(fromUserId, toUserId);
      
      expect(result).toEqual(mockEdge);
      expect(consoleSpy).not.toHaveBeenCalledWith(expect.stringContaining('celebrity'));
      
      // Verify all the operations were called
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
          followersCount: 15001,
          followingCount: mockCounter.followingCount
        }
      });
      
      consoleSpy.mockRestore();
    });
  });
});