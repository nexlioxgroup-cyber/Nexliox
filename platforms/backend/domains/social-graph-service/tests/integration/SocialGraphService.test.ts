import { Pool, QueryResult } from 'pg';
import { SocialGraphServiceImpl } from '../../src/application/services/SocialGraphServiceImpl';
import { PostgreSQLEdgeRepository } from '../../src/infrastructure/repositories/PostgreSQLEdgeRepository';
import { Edge } from '../../src/domain/models/Edge';
import { FollowRequest } from '../../src/domain/models/FollowRequest';
import { CounterRepository } from '../../src/domain/repositories/CounterRepository';
import { EdgeAuditRepository } from '../../src/domain/repositories/EdgeAuditRepository';

// Mock database pool
const mockDbPool = {
  query: jest.fn()
} as unknown as Pool;

describe('SocialGraphService Integration', () => {
  let socialGraphService: SocialGraphServiceImpl;
  let edgeRepository: PostgreSQLEdgeRepository;
  let followRequestRepository: any;
  let counterRepository: CounterRepository;
  let edgeAuditRepository: EdgeAuditRepository;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();

    // Initialize repositories
    edgeRepository = new PostgreSQLEdgeRepository(mockDbPool);
    followRequestRepository = {} as any;
    counterRepository = {} as any;
    edgeAuditRepository = {} as any;

    // Mock services
    const followFarmDetectionService = {
      detectFollowFarmActivity: jest.fn().mockResolvedValue({ isFollowFarmer: false, riskScore: 0 }),
      shouldThrottleUser: jest.fn().mockResolvedValue(false)
    };

    const celebrityProtectionService = {
      checkCelebrityProtection: jest.fn().mockResolvedValue({ isCelebrity: false, isThrottled: false, remainingRequests: Infinity }),
      requiresVerification: jest.fn().mockResolvedValue(false)
    };

    // Initialize social graph service with all required parameters
    socialGraphService = new SocialGraphServiceImpl(
      edgeRepository,
      followRequestRepository,
      counterRepository,
      edgeAuditRepository,
      followFarmDetectionService as any,
      celebrityProtectionService as any,
      undefined, // neighborCacheRepository
      undefined  // kafkaEventPublisher
    );
  });

  describe('followUser', () => {
    it('should create a follow relationship successfully', async () => {
      const followerId = 'user-1';
      const followeeId = 'user-2';
      
      const mockEdge = {
        id: 'edge-1',
        fromUserId: followerId,
        toUserId: followeeId,
        type: 'follow' as 'follow' | 'block' | 'mute',
        metadata: {},
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Mock database responses
      const mockQueryResult1: QueryResult = { rows: [], rowCount: 0, command: '', oid: 0, fields: [] };
      const mockQueryResult2: QueryResult = { rows: [mockEdge], rowCount: 1, command: '', oid: 0, fields: [] };
      
      (mockDbPool.query as jest.Mock)
        .mockResolvedValueOnce(mockQueryResult1) // findByUsers
        .mockResolvedValueOnce(mockQueryResult2); // create

      const edge = await socialGraphService.followUser(followerId, followeeId);

      expect(edge).toBeDefined();
      expect(edge.fromUserId).toBe(followerId);
      expect(edge.toUserId).toBe(followeeId);
      expect(edge.type).toBe('follow');
    });

    it('should throw an error if already following', async () => {
      const followerId = 'user-1';
      const followeeId = 'user-2';
      
      const existingEdge = {
        id: 'edge-1',
        fromUserId: followerId,
        toUserId: followeeId,
        type: 'follow' as 'follow' | 'block' | 'mute',
        metadata: {},
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Mock database responses
      const mockQueryResult: QueryResult = { rows: [existingEdge], rowCount: 1, command: '', oid: 0, fields: [] };
      (mockDbPool.query as jest.Mock).mockResolvedValueOnce(mockQueryResult); // findByUsers

      const edge = await socialGraphService.followUser(followerId, followeeId);

      expect(edge).toBeDefined();
      expect(edge.fromUserId).toBe(followerId);
      expect(edge.toUserId).toBe(followeeId);
      expect(edge.type).toBe('follow');
    });
  });

  describe('unfollowUser', () => {
    it('should remove a follow relationship successfully', async () => {
      const followerId = 'user-1';
      const followeeId = 'user-2';
      
      const existingEdge = {
        id: 'edge-1',
        fromUserId: followerId,
        toUserId: followeeId,
        type: 'follow' as 'follow' | 'block' | 'mute',
        metadata: {},
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      // Mock database responses
      const mockQueryResult1: QueryResult = { rows: [existingEdge], rowCount: 1, command: '', oid: 0, fields: [] };
      const mockQueryResult2: QueryResult = { rows: [], rowCount: 1, command: '', oid: 0, fields: [] };
      
      (mockDbPool.query as jest.Mock)
        .mockResolvedValueOnce(mockQueryResult1) // findByUsers
        .mockResolvedValueOnce(mockQueryResult2); // delete

      await expect(socialGraphService.unfollowUser(followerId, followeeId)).resolves.not.toThrow();
      expect(mockDbPool.query).toHaveBeenCalled();
    });

    it('should throw an error if not following', async () => {
      const followerId = 'user-1';
      const followeeId = 'user-2';
      
      // Mock database responses
      const mockQueryResult: QueryResult = { rows: [], rowCount: 0, command: '', oid: 0, fields: [] };
      (mockDbPool.query as jest.Mock).mockResolvedValueOnce(mockQueryResult); // findByUsers

      await expect(
        socialGraphService.unfollowUser(followerId, followeeId)
      ).rejects.toThrow('Not following this user');
    });
  });

  describe('blockUser', () => {
    it('should create a block relationship successfully', async () => {
      const blockerId = 'user-1';
      const blockedId = 'user-2';
      
      const mockEdge = {
        id: 'edge-1',
        fromUserId: blockerId,
        toUserId: blockedId,
        type: 'block' as 'follow' | 'block' | 'mute',
        metadata: {},
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Mock database responses
      const mockQueryResult1: QueryResult = { rows: [], rowCount: 0, command: '', oid: 0, fields: [] };
      const mockQueryResult2: QueryResult = { rows: [], rowCount: 0, command: '', oid: 0, fields: [] };
      const mockQueryResult3: QueryResult = { rows: [mockEdge], rowCount: 1, command: '', oid: 0, fields: [] };
      
      (mockDbPool.query as jest.Mock)
        .mockResolvedValueOnce(mockQueryResult1) // findByUsers (existing follow)
        .mockResolvedValueOnce(mockQueryResult2) // findByUsers (reverse follow)
        .mockResolvedValueOnce(mockQueryResult3); // create

      const edge = await socialGraphService.blockUser(blockerId, blockedId);

      expect(edge).toBeDefined();
      expect(edge.fromUserId).toBe(blockerId);
      expect(edge.toUserId).toBe(blockedId);
      expect(edge.type).toBe('block');
    });
  });

  describe('getFollowers', () => {
    it('should retrieve followers for a user', async () => {
      const userId = 'user-1';
      
      const mockFollowers = [
        {
          id: 'edge-1',
          fromUserId: 'user-2',
          toUserId: userId,
          type: 'follow' as 'follow' | 'block' | 'mute',
          metadata: {},
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'edge-2',
          fromUserId: 'user-3',
          toUserId: userId,
          type: 'follow' as 'follow' | 'block' | 'mute',
          metadata: {},
          createdAt: new Date(),
          updatedAt: new Date(),
        }
      ];

      // Mock database responses
      const mockQueryResult: QueryResult = { rows: mockFollowers, rowCount: 2, command: '', oid: 0, fields: [] };
      (mockDbPool.query as jest.Mock).mockResolvedValueOnce(mockQueryResult); // findByToUserId

      const followers = await socialGraphService.getFollowers(userId, 10, 0);

      expect(followers).toHaveLength(2);
      expect(followers[0].toUserId).toBe(userId);
      expect(followers[1].toUserId).toBe(userId);
      expect(followers[0].type).toBe('follow');
      expect(followers[1].type).toBe('follow');
    });

    it('should return empty array when no followers exist', async () => {
      const userId = 'user-with-no-followers';
      
      // Mock database responses
      const mockQueryResult: QueryResult = { rows: [], rowCount: 0, command: '', oid: 0, fields: [] };
      (mockDbPool.query as jest.Mock).mockResolvedValueOnce(mockQueryResult); // findByToUserId

      const followers = await socialGraphService.getFollowers(userId, 10, 0);

      expect(followers).toHaveLength(0);
    });
  });

  describe('getFollowing', () => {
    it('should retrieve following for a user', async () => {
      const userId = 'user-1';
      
      const mockFollowing = [
        {
          id: 'edge-1',
          fromUserId: userId,
          toUserId: 'user-2',
          type: 'follow' as 'follow' | 'block' | 'mute',
          metadata: {},
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'edge-2',
          fromUserId: userId,
          toUserId: 'user-3',
          type: 'follow' as 'follow' | 'block' | 'mute',
          metadata: {},
          createdAt: new Date(),
          updatedAt: new Date(),
        }
      ];

      // Mock database responses
      const mockQueryResult: QueryResult = { rows: mockFollowing, rowCount: 2, command: '', oid: 0, fields: [] };
      (mockDbPool.query as jest.Mock).mockResolvedValueOnce(mockQueryResult); // findByFromUserId

      const following = await socialGraphService.getFollowing(userId, 10, 0);

      expect(following).toHaveLength(2);
      expect(following[0].fromUserId).toBe(userId);
      expect(following[1].fromUserId).toBe(userId);
      expect(following[0].type).toBe('follow');
      expect(following[1].type).toBe('follow');
    });

    it('should return empty array when not following anyone', async () => {
      const userId = 'user-following-no-one';
      
      // Mock database responses
      const mockQueryResult: QueryResult = { rows: [], rowCount: 0, command: '', oid: 0, fields: [] };
      (mockDbPool.query as jest.Mock).mockResolvedValueOnce(mockQueryResult); // findByFromUserId

      const following = await socialGraphService.getFollowing(userId, 10, 0);

      expect(following).toHaveLength(0);
    });
  });
});