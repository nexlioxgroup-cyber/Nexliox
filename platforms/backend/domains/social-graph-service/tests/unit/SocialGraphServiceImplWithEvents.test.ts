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

const mockKafkaEventPublisher = {
  publishEvent: jest.fn()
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

describe('SocialGraphServiceImpl with Kafka Events', () => {
  let socialGraphService: SocialGraphServiceImpl;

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
      mockKafkaEventPublisher as any
    );

    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('followUser', () => {
    it('should publish a follow event', async () => {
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

      await socialGraphService.followUser(fromUserId, toUserId);

      expect(mockKafkaEventPublisher.publishEvent).toHaveBeenCalledWith(expect.objectContaining({
        eventType: 'follow',
        fromUserId,
        toUserId,
        timestamp: expect.any(Number)
      }));
    });
  });

  describe('unfollowUser', () => {
    it('should publish an unfollow event', async () => {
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

      expect(mockKafkaEventPublisher.publishEvent).toHaveBeenCalledWith(expect.objectContaining({
        eventType: 'unfollow',
        fromUserId,
        toUserId,
        timestamp: expect.any(Number)
      }));
    });
  });

  describe('blockUser', () => {
    it('should publish a block event', async () => {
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

      await socialGraphService.blockUser(fromUserId, toUserId);

      expect(mockKafkaEventPublisher.publishEvent).toHaveBeenCalledWith(expect.objectContaining({
        eventType: 'block',
        fromUserId,
        toUserId,
        timestamp: expect.any(Number)
      }));
    });
  });

  describe('unblockUser', () => {
    it('should publish an unblock event', async () => {
      const fromUserId = 'user1';
      const toUserId = 'user2';
      const existingEdge = {
        id: 'edge1',
        fromUserId,
        toUserId,
        type: 'block',
        metadata: {},
        createdAt: new Date(),
        updatedAt: new Date()
      } as Edge;
      
      mockEdgeRepository.findByUsers.mockResolvedValue(existingEdge);
      mockEdgeRepository.delete.mockResolvedValue(undefined);
      mockCounterRepository.decrementBlocked.mockResolvedValue({} as Counter);
      mockEdgeAuditRepository.create.mockResolvedValue({} as any);

      await socialGraphService.unblockUser(fromUserId, toUserId);

      expect(mockKafkaEventPublisher.publishEvent).toHaveBeenCalledWith(expect.objectContaining({
        eventType: 'unblock',
        fromUserId,
        toUserId,
        timestamp: expect.any(Number)
      }));
    });
  });

  describe('muteUser', () => {
    it('should publish a mute event', async () => {
      const fromUserId = 'user1';
      const toUserId = 'user2';
      
      mockEdgeRepository.findByUsers.mockResolvedValue(null);
      mockEdgeRepository.create.mockResolvedValue({
        id: 'edge1',
        fromUserId,
        toUserId,
        type: 'mute',
        metadata: {},
        createdAt: new Date(),
        updatedAt: new Date()
      } as Edge);
      
      mockEdgeAuditRepository.create.mockResolvedValue({} as any);

      await socialGraphService.muteUser(fromUserId, toUserId);

      expect(mockKafkaEventPublisher.publishEvent).toHaveBeenCalledWith(expect.objectContaining({
        eventType: 'mute',
        fromUserId,
        toUserId,
        timestamp: expect.any(Number)
      }));
    });
  });

  describe('unmuteUser', () => {
    it('should publish an unmute event', async () => {
      const fromUserId = 'user1';
      const toUserId = 'user2';
      const existingEdge = {
        id: 'edge1',
        fromUserId,
        toUserId,
        type: 'mute',
        metadata: {},
        createdAt: new Date(),
        updatedAt: new Date()
      } as Edge;
      
      mockEdgeRepository.findByUsers.mockResolvedValue(existingEdge);
      mockEdgeRepository.delete.mockResolvedValue(undefined);
      mockEdgeAuditRepository.create.mockResolvedValue({} as any);

      await socialGraphService.unmuteUser(fromUserId, toUserId);

      expect(mockKafkaEventPublisher.publishEvent).toHaveBeenCalledWith(expect.objectContaining({
        eventType: 'unmute',
        fromUserId,
        toUserId,
        timestamp: expect.any(Number)
      }));
    });
  });

  describe('createFollowRequest', () => {
    it('should publish a follow_request_created event', async () => {
      const fromUserId = 'user1';
      const toUserId = 'user2';
      const request = {
        id: 'request1',
        fromUserId,
        toUserId,
        status: 'pending' as 'pending' | 'accepted' | 'rejected' | 'expired',
        expiresAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      } as FollowRequest;
      
      mockEdgeRepository.findByUsers.mockResolvedValue(null);
      mockEdgeRepository.create.mockResolvedValue(null);
      mockFollowRequestRepository.findByUsers.mockResolvedValue(null);
      mockFollowRequestRepository.create.mockResolvedValue(request);

      await socialGraphService.createFollowRequest(fromUserId, toUserId);

      expect(mockKafkaEventPublisher.publishEvent).toHaveBeenCalledWith(expect.objectContaining({
        eventType: 'follow_request_created',
        fromUserId,
        toUserId,
        timestamp: expect.any(Number)
      }));
    });
  });

  describe('acceptFollowRequest', () => {
    it('should publish a follow_request_accepted event', async () => {
      const requestId = 'request1';
      const request = {
        id: requestId,
        fromUserId: 'user1',
        toUserId: 'user2',
        status: 'pending' as 'pending' | 'accepted' | 'rejected' | 'expired',
        expiresAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      } as FollowRequest;
      
      mockFollowRequestRepository.findById.mockResolvedValue(request);
      mockEdgeRepository.create.mockResolvedValue({
        id: 'edge1',
        fromUserId: 'user1',
        toUserId: 'user2',
        type: 'follow',
        metadata: {},
        createdAt: new Date(),
        updatedAt: new Date()
      } as Edge);
      mockFollowRequestRepository.update.mockResolvedValue({} as any);
      mockCounterRepository.incrementFollowing.mockResolvedValue({} as Counter);
      mockCounterRepository.incrementFollowers.mockResolvedValue({} as Counter);
      mockEdgeAuditRepository.create.mockResolvedValue({} as any);

      await socialGraphService.acceptFollowRequest(requestId);

      expect(mockKafkaEventPublisher.publishEvent).toHaveBeenCalledWith(expect.objectContaining({
        eventType: 'follow_request_accepted',
        fromUserId: 'user1',
        toUserId: 'user2',
        timestamp: expect.any(Number)
      }));
    });
  });

  describe('rejectFollowRequest', () => {
    it('should publish a follow_request_rejected event', async () => {
      const requestId = 'request1';
      const request = {
        id: requestId,
        fromUserId: 'user1',
        toUserId: 'user2',
        status: 'pending' as 'pending' | 'accepted' | 'rejected' | 'expired',
        expiresAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      } as FollowRequest;
      
      mockFollowRequestRepository.findById.mockResolvedValue(request);
      mockFollowRequestRepository.update.mockResolvedValue({} as any);
      mockEdgeAuditRepository.create.mockResolvedValue({} as any);

      await socialGraphService.rejectFollowRequest(requestId);

      expect(mockKafkaEventPublisher.publishEvent).toHaveBeenCalledWith({
        eventType: 'follow_request_rejected',
        fromUserId: 'user1',
        toUserId: 'user2',
        timestamp: expect.any(Number),
        metadata: {
          requestId: 'request1'
        }
      });
    });
  });

  describe('publishEvent', () => {
    it('should handle errors when publishing events', async () => {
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
      mockKafkaEventPublisher.publishEvent.mockRejectedValue(new Error('Kafka error'));

      // Should not throw an error even if Kafka fails
      await expect(socialGraphService.followUser(fromUserId, toUserId)).resolves.toBeDefined();
      
      expect(mockKafkaEventPublisher.publishEvent).toHaveBeenCalledWith({
        eventType: 'follow',
        fromUserId,
        toUserId,
        timestamp: expect.any(Number),
        metadata: {}
      });
    });

    it('should do nothing if Kafka event publisher is not available', async () => {
      // Create service without Kafka event publisher
      const serviceWithoutKafka = new SocialGraphServiceImpl(
        mockEdgeRepository as any,
        mockFollowRequestRepository as any,
        mockCounterRepository as any,
        mockEdgeAuditRepository as any,
        mockFollowFarmDetectionService as any,
        mockCelebrityProtectionService as any,
        undefined,
        undefined
      );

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

      // Should not throw any errors
      await expect(serviceWithoutKafka.followUser(fromUserId, toUserId)).resolves.toBeDefined();
    });
  });
});