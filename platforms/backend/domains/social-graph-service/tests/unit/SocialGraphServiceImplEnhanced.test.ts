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

// Mock services
const mockFollowFarmDetectionService = {
  detectFollowFarmActivity: jest.fn(),
  shouldThrottleUser: jest.fn(),
  getRecentFollows: jest.fn(),
  getRecentFollowRequests: jest.fn()
};

const mockCelebrityProtectionService = {
  checkCelebrityProtection: jest.fn(),
  requiresVerification: jest.fn()
};

// Mock Kafka event publisher with enhanced methods
const mockKafkaEventPublisher = {
  publishEvent: jest.fn(),
  publishEvents: jest.fn(),
  publishFeedEvent: jest.fn(),
  publishRecommendationEvent: jest.fn(),
  connect: jest.fn(),
  disconnect: jest.fn()
};

describe('SocialGraphServiceImpl Enhanced', () => {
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

  describe('publishEvents', () => {
    it('should publish multiple events', async () => {
      const events = [
        {
          eventType: 'follow' as const,
          fromUserId: 'user1',
          toUserId: 'user2',
          timestamp: Date.now(),
          metadata: {}
        },
        {
          eventType: 'counter_updated' as const,
          fromUserId: 'user1',
          toUserId: 'user2',
          timestamp: Date.now(),
          metadata: { action: 'follow' }
        }
      ];

      await (socialGraphService as any).publishEvents(events);

      expect(mockKafkaEventPublisher.publishEvents).toHaveBeenCalledWith(events);
    });

    it('should fallback to individual publishing if batch method is not available', async () => {
      // Create a service without the enhanced publishEvents method
      const mockKafkaWithoutBatch = {
        publishEvent: jest.fn(),
        connect: jest.fn(),
        disconnect: jest.fn()
      };

      const serviceWithoutBatch = new SocialGraphServiceImpl(
        mockEdgeRepository as any,
        mockFollowRequestRepository as any,
        mockCounterRepository as any,
        mockEdgeAuditRepository as any,
        mockFollowFarmDetectionService as any,
        mockCelebrityProtectionService as any,
        mockNeighborCacheRepository as any,
        mockKafkaWithoutBatch as any
      );

      const events = [
        {
          eventType: 'follow' as const,
          fromUserId: 'user1',
          toUserId: 'user2',
          timestamp: Date.now(),
          metadata: {}
        }
      ];

      await (serviceWithoutBatch as any).publishEvents(events);

      expect(mockKafkaWithoutBatch.publishEvent).toHaveBeenCalledWith(events[0]);
    });
  });

  describe('publishFeedEvent', () => {
    it('should publish feed events with context', async () => {
      const event = {
        eventType: 'follow' as const,
        fromUserId: 'user1',
        toUserId: 'user2',
        timestamp: Date.now(),
        metadata: {}
      };

      const context = {
        relationshipType: 'follow',
        context: 'user_interaction'
      };

      await (socialGraphService as any).publishFeedEvent(event, context);

      expect(mockKafkaEventPublisher.publishFeedEvent).toHaveBeenCalledWith(event, context);
    });

    it('should fallback to regular event publishing with enriched metadata', async () => {
      // Create a service without the enhanced publishFeedEvent method
      const mockKafkaWithoutFeed = {
        publishEvent: jest.fn(),
        connect: jest.fn(),
        disconnect: jest.fn()
      };

      const serviceWithoutFeed = new SocialGraphServiceImpl(
        mockEdgeRepository as any,
        mockFollowRequestRepository as any,
        mockCounterRepository as any,
        mockEdgeAuditRepository as any,
        mockFollowFarmDetectionService as any,
        mockCelebrityProtectionService as any,
        mockNeighborCacheRepository as any,
        mockKafkaWithoutFeed as any
      );

      const event = {
        eventType: 'follow' as const,
        fromUserId: 'user1',
        toUserId: 'user2',
        timestamp: Date.now(),
        metadata: {}
      };

      const context = {
        relationshipType: 'follow',
        context: 'user_interaction'
      };

      await (serviceWithoutFeed as any).publishFeedEvent(event, context);

      expect(mockKafkaWithoutFeed.publishEvent).toHaveBeenCalledWith({
        ...event,
        metadata: {
          ...event.metadata,
          ...context,
          service: 'social-graph',
          timestamp: expect.any(Number)
        }
      });
    });
  });

  describe('publishRecommendationEvent', () => {
    it('should publish recommendation events with engagement data', async () => {
      const event = {
        eventType: 'follow_request_accepted' as const,
        fromUserId: 'user1',
        toUserId: 'user2',
        timestamp: Date.now(),
        metadata: {}
      };

      const engagementData = {
        engagementScore: 1.5,
        relationshipStrength: 'new_follow_via_request'
      };

      await (socialGraphService as any).publishRecommendationEvent(event, engagementData);

      expect(mockKafkaEventPublisher.publishRecommendationEvent).toHaveBeenCalledWith(event, engagementData);
    });

    it('should fallback to regular event publishing with engagement data in metadata', async () => {
      // Create a service without the enhanced publishRecommendationEvent method
      const mockKafkaWithoutRec = {
        publishEvent: jest.fn(),
        connect: jest.fn(),
        disconnect: jest.fn()
      };

      const serviceWithoutRec = new SocialGraphServiceImpl(
        mockEdgeRepository as any,
        mockFollowRequestRepository as any,
        mockCounterRepository as any,
        mockEdgeAuditRepository as any,
        mockFollowFarmDetectionService as any,
        mockCelebrityProtectionService as any,
        mockNeighborCacheRepository as any,
        mockKafkaWithoutRec as any
      );

      const event = {
        eventType: 'follow_request_accepted' as const,
        fromUserId: 'user1',
        toUserId: 'user2',
        timestamp: Date.now(),
        metadata: {}
      };

      const engagementData = {
        engagementScore: 1.5,
        relationshipStrength: 'new_follow_via_request'
      };

      await (serviceWithoutRec as any).publishRecommendationEvent(event, engagementData);

      expect(mockKafkaWithoutRec.publishEvent).toHaveBeenCalledWith({
        ...event,
        eventType: 'user_engagement',
        metadata: {
          ...event.metadata,
          ...engagementData,
          service: 'social-graph',
          timestamp: expect.any(Number)
        }
      });
    });
  });

  describe('followUser with enhanced events', () => {
    it('should publish enhanced events when following a user', async () => {
      const fromUserId = 'user1';
      const toUserId = 'user2';
      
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
        userId: fromUserId,
        followersCount: 10,
        followingCount: 5,
        blockedCount: 0,
        updatedAt: new Date()
      };

      // Mock repository responses
      mockEdgeRepository.findByUsers.mockResolvedValue(null);
      mockEdgeRepository.create.mockResolvedValue(mockEdge);
      mockCounterRepository.incrementFollowing.mockResolvedValue(mockCounter);
      mockCounterRepository.incrementFollowers.mockResolvedValue({
        ...mockCounter,
        userId: toUserId,
        followersCount: 15
      });
      mockEdgeAuditRepository.create.mockResolvedValue({});
      mockCelebrityProtectionService.requiresVerification.mockResolvedValue(false);
      mockFollowFarmDetectionService.shouldThrottleUser.mockResolvedValue(false);

      await socialGraphService.followUser(fromUserId, toUserId);

      // Verify regular follow event
      expect(mockKafkaEventPublisher.publishFeedEvent).toHaveBeenCalledWith(
        {
          eventType: 'follow',
          fromUserId,
          toUserId,
          timestamp: expect.any(Number),
          metadata: {}
        },
        {
          action: 'follow',
          relationshipType: 'follow',
          context: 'user_interaction'
        }
      );

      // Verify recommendation event
      expect(mockKafkaEventPublisher.publishRecommendationEvent).toHaveBeenCalledWith(
        {
          eventType: 'follow_request_accepted',
          fromUserId,
          toUserId,
          timestamp: expect.any(Number),
          metadata: {}
        },
        {
          action: 'follow',
          engagementScore: 1.0,
          relationshipStrength: 'new_follow'
        }
      );
    });
  });

  describe('blockUser with enhanced events', () => {
    it('should publish enhanced events when blocking a user', async () => {
      const fromUserId = 'user1';
      const toUserId = 'user2';
      
      const mockEdge: Edge = {
        id: 'edge1',
        fromUserId,
        toUserId,
        type: 'block',
        metadata: {},
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const mockCounter: Counter = {
        userId: fromUserId,
        followersCount: 10,
        followingCount: 5,
        blockedCount: 1,
        updatedAt: new Date()
      };

      // Mock repository responses
      mockEdgeRepository.findByUsers.mockResolvedValue(null);
      mockEdgeRepository.create.mockResolvedValue(mockEdge);
      mockCounterRepository.incrementBlocked.mockResolvedValue(mockCounter);
      mockEdgeAuditRepository.create.mockResolvedValue({});

      await socialGraphService.blockUser(fromUserId, toUserId);

      // Verify regular block event
      expect(mockKafkaEventPublisher.publishFeedEvent).toHaveBeenCalledWith(
        {
          eventType: 'block',
          fromUserId,
          toUserId,
          timestamp: expect.any(Number),
          metadata: {}
        },
        {
          action: 'block',
          relationshipType: 'block',
          context: 'user_interaction'
        }
      );

      // Verify recommendation event
      expect(mockKafkaEventPublisher.publishRecommendationEvent).toHaveBeenCalledWith(
        {
          eventType: 'user_engagement',
          fromUserId,
          toUserId,
          timestamp: expect.any(Number),
          metadata: {}
        },
        {
          action: 'block',
          engagementScore: -2.0,
          relationshipStrength: 'blocked'
        }
      );
    });
  });
});