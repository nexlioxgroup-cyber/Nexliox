import { Pool } from 'pg';
import { RedisClientType } from 'redis';
import { Kafka } from 'kafkajs';
import { SocialGraphServiceImpl } from '../../src/application/services/SocialGraphServiceImpl';
import { FollowFarmDetectionService } from '../../src/application/services/FollowFarmDetectionService';
import { CelebrityProtectionService } from '../../src/application/services/CelebrityProtectionService';
import { PostgreSQLEdgeRepository } from '../../src/infrastructure/repositories/PostgreSQLEdgeRepository';
import { PostgreSQLFollowRequestRepository } from '../../src/infrastructure/repositories/PostgreSQLFollowRequestRepository';
import { PostgreSQLCounterRepository } from '../../src/infrastructure/repositories/PostgreSQLCounterRepository';
import { PostgreSQLEdgeAuditRepository } from '../../src/infrastructure/repositories/PostgreSQLEdgeAuditRepository';
import { RedisNeighborCacheRepository } from '../../src/infrastructure/repositories/RedisNeighborCacheRepository';
import { KafkaEventPublisher } from '../../src/infrastructure/eventbus/KafkaEventPublisher';

// Mock database pool
const mockDbPool = {
  query: jest.fn()
};

// Mock Redis client
const mockRedisClient = {
  zAdd: jest.fn(),
  zRange: jest.fn(),
  zRem: jest.fn(),
  del: jest.fn(),
  expire: jest.fn()
};

// Mock Kafka client
const mockKafka = {
  producer: jest.fn().mockReturnThis()
};

describe('SocialGraphService Integration', () => {
  let socialGraphService: SocialGraphServiceImpl;
  let edgeRepository: PostgreSQLEdgeRepository;
  let followRequestRepository: PostgreSQLFollowRequestRepository;
  let counterRepository: PostgreSQLCounterRepository;
  let edgeAuditRepository: PostgreSQLEdgeAuditRepository;
  let neighborCacheRepository: RedisNeighborCacheRepository;
  let kafkaEventPublisher: KafkaEventPublisher;
  let followFarmDetectionService: FollowFarmDetectionService;
  let celebrityProtectionService: CelebrityProtectionService;

  beforeEach(() => {
    // Initialize repositories
    edgeRepository = new PostgreSQLEdgeRepository(mockDbPool as any);
    followRequestRepository = new PostgreSQLFollowRequestRepository(mockDbPool as any);
    counterRepository = new PostgreSQLCounterRepository(mockDbPool as any);
    edgeAuditRepository = new PostgreSQLEdgeAuditRepository(mockDbPool as any);
    
    // Initialize services
    followFarmDetectionService = new FollowFarmDetectionService(
      edgeRepository,
      followRequestRepository
    );
    
    celebrityProtectionService = new CelebrityProtectionService(
      counterRepository
    );
    
    // Initialize optional components
    neighborCacheRepository = new RedisNeighborCacheRepository(mockRedisClient as any);
    kafkaEventPublisher = new KafkaEventPublisher(mockKafka as any, 'social-graph-events');
    
    // Initialize main service
    socialGraphService = new SocialGraphServiceImpl(
      edgeRepository,
      followRequestRepository,
      counterRepository,
      edgeAuditRepository,
      followFarmDetectionService,
      celebrityProtectionService,
      neighborCacheRepository,
      kafkaEventPublisher
    );
    
    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('Complete workflow', () => {
    it('should handle a complete user interaction workflow', async () => {
      const userId1 = 'user1';
      const userId2 = 'user2';
      
      // Mock database responses
      const now = new Date();
      
      // Mock edge creation
      mockDbPool.query.mockResolvedValueOnce({
        rows: [{
          id: 'edge1',
          from_user_id: userId1,
          to_user_id: userId2,
          type: 'follow',
          metadata: {},
          created_at: now,
          updated_at: now
        }]
      });
      
      // Mock counter increment for following
      mockDbPool.query.mockResolvedValueOnce({
        rows: [{
          user_id: userId1,
          followers_count: 0,
          following_count: 1,
          blocked_count: 0,
          updated_at: now
        }]
      });
      
      // Mock counter increment for followers
      mockDbPool.query.mockResolvedValueOnce({
        rows: [{
          user_id: userId2,
          followers_count: 1,
          following_count: 0,
          blocked_count: 0,
          updated_at: now
        }]
      });
      
      // Mock audit log creation
      mockDbPool.query.mockResolvedValueOnce({
        rows: [{
          id: 'audit1',
          from_user_id: userId1,
          to_user_id: userId2,
          action: 'follow',
          metadata: {},
          created_at: now
        }]
      });
      
      // Mock Redis cache operations
      mockRedisClient.zAdd.mockResolvedValue(undefined);
      mockRedisClient.expire.mockResolvedValue(undefined);
      mockRedisClient.del.mockResolvedValue(undefined);
      
      // Mock Kafka event publishing
      mockKafka.producer.mockReturnValue({
        connect: jest.fn().mockResolvedValue(undefined),
        send: jest.fn().mockResolvedValue(undefined)
      });
      
      // Mock celebrity protection
      mockDbPool.query.mockResolvedValueOnce({
        rows: []
      });
      
      // Mock follow farm detection
      mockDbPool.query.mockResolvedValueOnce({
        rows: []
      });
      
      mockDbPool.query.mockResolvedValueOnce({
        rows: []
      });
      
      // Execute the workflow
      const edge = await socialGraphService.followUser(userId1, userId2);
      
      // Verify the results
      expect(edge).toBeDefined();
      expect(edge.fromUserId).toBe(userId1);
      expect(edge.toUserId).toBe(userId2);
      expect(edge.type).toBe('follow');
      
      // Verify database calls
      expect(mockDbPool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO edges'),
        expect.any(Array)
      );
      
      expect(mockDbPool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO counters'),
        expect.any(Array)
      );
      
      expect(mockDbPool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO edge_audit'),
        expect.any(Array)
      );
      
      // Verify Redis cache calls
      expect(mockRedisClient.zAdd).toHaveBeenCalled();
      expect(mockRedisClient.expire).toHaveBeenCalled();
      
      // Verify Kafka event publishing
      expect(mockKafka.producer).toHaveBeenCalled();
    });
  });
});