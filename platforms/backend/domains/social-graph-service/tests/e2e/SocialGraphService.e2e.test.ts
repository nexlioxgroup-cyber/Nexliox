import { SocialGraphServiceImpl } from '../../src/application/services/SocialGraphServiceImpl';
import { PostgreSQLEdgeRepository } from '../../src/infrastructure/repositories/PostgreSQLEdgeRepository';
import { PostgreSQLFollowRequestRepository } from '../../src/infrastructure/repositories/PostgreSQLFollowRequestRepository';
import { PostgreSQLCounterRepository } from '../../src/infrastructure/repositories/PostgreSQLCounterRepository';
import { PostgreSQLEdgeAuditRepository } from '../../src/infrastructure/repositories/PostgreSQLEdgeAuditRepository';
import { Pool } from 'pg';

// Mock database pool
const mockQuery = jest.fn();
const mockDbPool = {
  query: mockQuery
} as unknown as Pool;

describe('SocialGraphService End-to-End', () => {
  let socialGraphService: SocialGraphServiceImpl;
  let edgeRepository: PostgreSQLEdgeRepository;
  let followRequestRepository: PostgreSQLFollowRequestRepository;
  let counterRepository: PostgreSQLCounterRepository;
  let edgeAuditRepository: PostgreSQLEdgeAuditRepository;

  beforeEach(() => {
    // Initialize repositories
    edgeRepository = new PostgreSQLEdgeRepository(mockDbPool);
    followRequestRepository = new PostgreSQLFollowRequestRepository(mockDbPool);
    counterRepository = new PostgreSQLCounterRepository(mockDbPool);
    edgeAuditRepository = new PostgreSQLEdgeAuditRepository(mockDbPool);

    // Mock services
    const followFarmDetectionService = {
      detectFollowFarmActivity: jest.fn().mockResolvedValue({ isFollowFarmer: false, riskScore: 0 }),
      shouldThrottleUser: jest.fn().mockResolvedValue(false)
    };

    const celebrityProtectionService = {
      checkCelebrityProtection: jest.fn().mockResolvedValue({ isCelebrity: false, isThrottled: false, remainingRequests: Infinity }),
      requiresVerification: jest.fn().mockResolvedValue(false)
    };

    // Initialize service with all required parameters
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

    mockQuery.mockClear();
  });

  describe('Complete User Journey', () => {
    it('should handle a complete user journey with follow, block, and mute operations', async () => {
      const user1 = 'user1';
      const user2 = 'user2';

      // Mock database responses for the entire journey
      mockQuery.mockImplementation((queryText: string) => {
        if (queryText.includes('INSERT INTO edges')) {
          // Create edge response
          return Promise.resolve({
            rows: [{
              id: 'edge1',
              from_user_id: user1,
              to_user_id: user2,
              type: 'follow',
              metadata: {},
              created_at: new Date(),
              updated_at: new Date()
            }],
            rowCount: 1
          });
        } else if (queryText.includes('SELECT * FROM edges WHERE from_user_id = $1 AND to_user_id = $2')) {
          // Find edge by users response
          return Promise.resolve({
            rows: [{
              id: 'edge1',
              from_user_id: user1,
              to_user_id: user2,
              type: 'follow',
              metadata: {},
              created_at: new Date(),
              updated_at: new Date()
            }],
            rowCount: 1
          });
        } else if (queryText.includes('DELETE FROM edges WHERE id = $1')) {
          // Delete edge response
          return Promise.resolve({
            rowCount: 1
          });
        } else if (queryText.includes('INSERT INTO counters')) {
          // Create counter response
          return Promise.resolve({
            rows: [{
              user_id: user1,
              followers_count: 1,
              following_count: 1,
              blocked_count: 0,
              updated_at: new Date()
            }],
            rowCount: 1
          });
        } else if (queryText.includes('INSERT INTO edge_audit')) {
          // Create audit response
          return Promise.resolve({
            rows: [{
              id: 'audit1',
              from_user_id: user1,
              to_user_id: user2,
              action: 'follow',
              metadata: {},
              created_at: new Date()
            }],
            rowCount: 1
          });
        } else if (queryText.includes('SELECT * FROM counters WHERE user_id = $1')) {
          // Find counter by user ID response
          return Promise.resolve({
            rows: [{
              user_id: user1,
              followers_count: 1,
              following_count: 1,
              blocked_count: 0,
              updated_at: new Date()
            }],
            rowCount: 1
          });
        } else {
          // Default response
          return Promise.resolve({
            rows: [],
            rowCount: 0
          });
        }
      });

      // 1. User1 follows User2
      const followEdge = await socialGraphService.followUser(user1, user2);
      expect(followEdge.fromUserId).toBe(user1);
      expect(followEdge.toUserId).toBe(user2);
      expect(followEdge.type).toBe('follow');

      // 2. User1 checks if following User2
      const isFollowing = await socialGraphService.isFollowing(user1, user2);
      expect(isFollowing).toBe(true);

      // 3. User1 gets their following list
      const following = await socialGraphService.getFollowing(user1, 10, 0);
      expect(following).toHaveLength(1);
      expect(following[0].toUserId).toBe(user2);

      // 4. User2 gets their followers list
      const followers = await socialGraphService.getFollowers(user2, 10, 0);
      expect(followers).toHaveLength(1);
      expect(followers[0].fromUserId).toBe(user1);

      // 5. User1 unfollows User2
      await socialGraphService.unfollowUser(user1, user2);

      // 6. User1 checks if following User2 (should be false now)
      const isFollowingAfterUnfollow = await socialGraphService.isFollowing(user1, user2);
      expect(isFollowingAfterUnfollow).toBe(false);

      // 7. User1 blocks User2
      const blockEdge = await socialGraphService.blockUser(user1, user2);
      expect(blockEdge.fromUserId).toBe(user1);
      expect(blockEdge.toUserId).toBe(user2);
      expect(blockEdge.type).toBe('block');

      // 8. User1 checks if blocking User2
      const isBlocking = await socialGraphService.isBlocked(user1, user2);
      expect(isBlocking).toBe(true);

      // 9. User1 unblocks User2
      await socialGraphService.unblockUser(user1, user2);

      // 10. User1 checks if blocking User2 (should be false now)
      const isBlockingAfterUnblock = await socialGraphService.isBlocked(user1, user2);
      expect(isBlockingAfterUnblock).toBe(false);

      // 11. User1 mutes User2
      const muteEdge = await socialGraphService.muteUser(user1, user2);
      expect(muteEdge.fromUserId).toBe(user1);
      expect(muteEdge.toUserId).toBe(user2);
      expect(muteEdge.type).toBe('mute');

      // 12. User1 checks if muting User2
      const isMuting = await socialGraphService.isMuted(user1, user2);
      expect(isMuting).toBe(true);

      // 13. User1 unmutes User2
      await socialGraphService.unmuteUser(user1, user2);

      // 14. User1 checks if muting User2 (should be false now)
      const isMutingAfterUnmute = await socialGraphService.isMuted(user1, user2);
      expect(isMutingAfterUnmute).toBe(false);
    });
  });

  describe('Follow Request Journey', () => {
    it('should handle a complete follow request journey', async () => {
      const user1 = 'user1';
      const user2 = 'user2';
      const requestId = 'request1';

      // Mock database responses for follow request journey
      mockQuery.mockImplementation((queryText: string) => {
        if (queryText.includes('INSERT INTO follow_requests')) {
          // Create follow request response
          return Promise.resolve({
            rows: [{
              id: requestId,
              from_user_id: user1,
              to_user_id: user2,
              status: 'pending',
              expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
              created_at: new Date(),
              updated_at: new Date()
            }],
            rowCount: 1
          });
        } else if (queryText.includes('SELECT * FROM follow_requests WHERE id = $1')) {
          // Find follow request by ID response
          return Promise.resolve({
            rows: [{
              id: requestId,
              from_user_id: user1,
              to_user_id: user2,
              status: 'pending',
              expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
              created_at: new Date(),
              updated_at: new Date()
            }],
            rowCount: 1
          });
        } else if (queryText.includes('UPDATE follow_requests SET status = $1')) {
          // Update follow request status response
          return Promise.resolve({
            rows: [{
              id: requestId,
              from_user_id: user1,
              to_user_id: user2,
              status: 'accepted',
              expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
              created_at: new Date(),
              updated_at: new Date()
            }],
            rowCount: 1
          });
        } else if (queryText.includes('SELECT * FROM follow_requests WHERE to_user_id = $1 AND status = \'pending\'')) {
          // Find pending follow requests response
          return Promise.resolve({
            rows: [{
              id: requestId,
              from_user_id: user1,
              to_user_id: user2,
              status: 'pending',
              expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
              created_at: new Date(),
              updated_at: new Date()
            }],
            rowCount: 1
          });
        } else if (queryText.includes('INSERT INTO edges')) {
          // Create edge response
          return Promise.resolve({
            rows: [{
              id: 'edge1',
              from_user_id: user1,
              to_user_id: user2,
              type: 'follow',
              metadata: {},
              created_at: new Date(),
              updated_at: new Date()
            }],
            rowCount: 1
          });
        } else {
          // Default response
          return Promise.resolve({
            rows: [],
            rowCount: 0
          });
        }
      });

      // 1. User1 creates a follow request to User2
      const followRequest = await socialGraphService.createFollowRequest(user1, user2);
      expect(followRequest.fromUserId).toBe(user1);
      expect(followRequest.toUserId).toBe(user2);
      expect(followRequest.status).toBe('pending');

      // 2. User2 gets their follow requests
      const followRequests = await socialGraphService.getFollowRequests(user2, 10, 0);
      expect(followRequests).toHaveLength(1);
      expect(followRequests[0].fromUserId).toBe(user1);

      // 3. User2 accepts the follow request
      const followEdge = await socialGraphService.acceptFollowRequest(requestId);
      expect(followEdge.fromUserId).toBe(user1);
      expect(followEdge.toUserId).toBe(user2);
      expect(followEdge.type).toBe('follow');

      // 4. User1 checks if following User2 (should be true now)
      const isFollowing = await socialGraphService.isFollowing(user1, user2);
      expect(isFollowing).toBe(true);
    });
  });
});