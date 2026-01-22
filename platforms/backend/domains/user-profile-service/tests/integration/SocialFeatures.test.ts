import { Pool, QueryResult } from 'pg';
import { PostgreSQLProfileRepository } from '../../src/infrastructure/repositories/PostgreSQLProfileRepository';
import { ProfileServiceImpl } from '../../src/application/services/ProfileServiceImpl';
import { Profile, Following, Blocking } from '../../src/domain/models/Profile';

// Mock database pool for testing
const mockPool = {
  query: jest.fn(),
  connect: jest.fn(),
  release: jest.fn(),
} as any as Pool;

describe('Social Features Integration', () => {
  let profileRepository: PostgreSQLProfileRepository;
  let profileService: ProfileServiceImpl;

  beforeAll(() => {
    profileRepository = new PostgreSQLProfileRepository(mockPool);
    profileService = new ProfileServiceImpl(profileRepository);
  });
  
  beforeEach(() => {
    // Reset mock to ensure tests are isolated
    (mockPool.query as jest.Mock).mockReset();
  });

  describe('Follow/Unfollow Operations', () => {
    it('should follow and unfollow a user', async () => {
      const followerId = 'user-1';
      const followingId = 'user-2';

      // Mock all the database responses needed for the follow operation
      // Sequence of calls in followUser:
      // 1. isBlocked(followingId, followerId) - check if person being followed has blocked follower
      // 2. findByUserId(followerId) - get follower profile for rate limiting
      // 3. isFollowing(followerId, followingId) - check if already following (in repository)
      // 4. INSERT INTO followings - actual follow operation
      // 5. findByUserId(followerId) - get follower profile for updateFollowCounts
      // 6. findByUserId(followingId) - get following profile for updateFollowCounts
      // 7. update(followerProfile.id) - update follower's following count
      // 8. update(followingProfile.id) - update following's followers count
      // For unfollow:
      // 9. DELETE FROM followings - actual unfollow operation
      // 10. findByUserId(followerId) - get follower profile for updateFollowCounts
      // 11. findByUserId(followingId) - get following profile for updateFollowCounts
      // 12. update(followerProfile.id) - update follower's following count
      // 13. update(followingProfile.id) - update following's followers count
      
      (mockPool.query as jest.Mock)
        .mockResolvedValueOnce({
          rows: [],
          rowCount: 0,
          command: '',
          oid: 0,
          fields: []
        }) // 1. isBlocked check (user is not blocked)
        .mockResolvedValueOnce({
          rows: [{
            id: 'profile-1',
            user_id: followerId,
            display_name: 'Follower User',
            handle: 'follower',
            bio: 'Follower bio',
            avatar_ref: '',
            privacy_flags: {
              search_visibility: true,
              profile_visibility: 'public',
              contact_visibility: 'followers_only',
            },
            metrics_snapshot: {
              followers_count: 0,
              following_count: 0,
              posts_count: 0,
              reputation_score: 0,
            },
            preferences: {},
            version: 1,
            created_at: new Date(),
            updated_at: new Date(),
            deleted_at: null
          }],
          rowCount: 1,
          command: '',
          oid: 0,
          fields: []
        }) // 2. findByUserId(followerId)
        .mockResolvedValueOnce({
          rows: [],
          rowCount: 0,
          command: '',
          oid: 0,
          fields: []
        }) // 3. isFollowing check (not following yet)
        .mockResolvedValueOnce({
          rows: [{
            id: 'following-1',
            follower_id: followerId,
            following_id: followingId,
            created_at: new Date()
          }],
          rowCount: 1,
          command: '',
          oid: 0,
          fields: []
        }) // 4. INSERT INTO followings
        .mockResolvedValueOnce({
          rows: [{
            id: 'profile-1',
            user_id: followerId,
            display_name: 'Follower User',
            handle: 'follower',
            bio: 'Follower bio',
            avatar_ref: '',
            privacy_flags: {
              search_visibility: true,
              profile_visibility: 'public',
              contact_visibility: 'followers_only',
            },
            metrics_snapshot: {
              followers_count: 0,
              following_count: 0,
              posts_count: 0,
              reputation_score: 0,
            },
            preferences: {},
            version: 1,
            created_at: new Date(),
            updated_at: new Date(),
            deleted_at: null
          }],
          rowCount: 1,
          command: '',
          oid: 0,
          fields: []
        }) // 5. findByUserId(followerId) for updateFollowCounts
        .mockResolvedValueOnce({
          rows: [{
            id: 'profile-2',
            user_id: followingId,
            display_name: 'Following User',
            handle: 'following',
            bio: 'Following bio',
            avatar_ref: '',
            privacy_flags: {
              search_visibility: true,
              profile_visibility: 'public',
              contact_visibility: 'followers_only',
            },
            metrics_snapshot: {
              followers_count: 0,
              following_count: 0,
              posts_count: 0,
              reputation_score: 0,
            },
            preferences: {},
            version: 1,
            created_at: new Date(),
            updated_at: new Date(),
            deleted_at: null
          }],
          rowCount: 1,
          command: '',
          oid: 0,
          fields: []
        }) // 6. findByUserId(followingId) for updateFollowCounts
        .mockResolvedValueOnce({
          rows: [{
            id: 'profile-1',
            user_id: followerId,
            display_name: 'Follower User',
            handle: 'follower',
            bio: 'Follower bio',
            avatar_ref: '',
            privacy_flags: {
              search_visibility: true,
              profile_visibility: 'public',
              contact_visibility: 'followers_only',
            },
            metrics_snapshot: {
              followers_count: 0,
              following_count: 1,
              posts_count: 0,
              reputation_score: 0,
            },
            preferences: {},
            version: 1,
            created_at: new Date(),
            updated_at: new Date(),
            deleted_at: null
          }],
          rowCount: 1,
          command: '',
          oid: 0,
          fields: []
        }) // 7. update(followerProfile.id)
        .mockResolvedValueOnce({
          rows: [{
            id: 'profile-2',
            user_id: followingId,
            display_name: 'Following User',
            handle: 'following',
            bio: 'Following bio',
            avatar_ref: '',
            privacy_flags: {
              search_visibility: true,
              profile_visibility: 'public',
              contact_visibility: 'followers_only',
            },
            metrics_snapshot: {
              followers_count: 1,
              following_count: 0,
              posts_count: 0,
              reputation_score: 0,
            },
            preferences: {},
            version: 1,
            created_at: new Date(),
            updated_at: new Date(),
            deleted_at: null
          }],
          rowCount: 1,
          command: '',
          oid: 0,
          fields: []
        }) // 8. update(followingProfile.id)
        .mockResolvedValueOnce({
          rows: [],
          rowCount: 0,
          command: '',
          oid: 0,
          fields: []
        }) // 9. DELETE FROM followings
        .mockResolvedValueOnce({
          rows: [{
            id: 'profile-1',
            user_id: followerId,
            display_name: 'Follower User',
            handle: 'follower',
            bio: 'Follower bio',
            avatar_ref: '',
            privacy_flags: {
              search_visibility: true,
              profile_visibility: 'public',
              contact_visibility: 'followers_only',
            },
            metrics_snapshot: {
              followers_count: 0,
              following_count: 1,
              posts_count: 0,
              reputation_score: 0,
            },
            preferences: {},
            version: 1,
            created_at: new Date(),
            updated_at: new Date(),
            deleted_at: null
          }],
          rowCount: 1,
          command: '',
          oid: 0,
          fields: []
        }) // 10. findByUserId(followerId) for updateFollowCounts
        .mockResolvedValueOnce({
          rows: [{
            id: 'profile-2',
            user_id: followingId,
            display_name: 'Following User',
            handle: 'following',
            bio: 'Following bio',
            avatar_ref: '',
            privacy_flags: {
              search_visibility: true,
              profile_visibility: 'public',
              contact_visibility: 'followers_only',
            },
            metrics_snapshot: {
              followers_count: 1,
              following_count: 0,
              posts_count: 0,
              reputation_score: 0,
            },
            preferences: {},
            version: 1,
            created_at: new Date(),
            updated_at: new Date(),
            deleted_at: null
          }],
          rowCount: 1,
          command: '',
          oid: 0,
          fields: []
        }) // 11. findByUserId(followingId) for updateFollowCounts
        .mockResolvedValueOnce({
          rows: [{
            id: 'profile-1',
            user_id: followerId,
            display_name: 'Follower User',
            handle: 'follower',
            bio: 'Follower bio',
            avatar_ref: '',
            privacy_flags: {
              search_visibility: true,
              profile_visibility: 'public',
              contact_visibility: 'followers_only',
            },
            metrics_snapshot: {
              followers_count: 0,
              following_count: 0,
              posts_count: 0,
              reputation_score: 0,
            },
            preferences: {},
            version: 1,
            created_at: new Date(),
            updated_at: new Date(),
            deleted_at: null
          }],
          rowCount: 1,
          command: '',
          oid: 0,
          fields: []
        }) // 12. update(followerProfile.id)
        .mockResolvedValueOnce({
          rows: [{
            id: 'profile-2',
            user_id: followingId,
            display_name: 'Following User',
            handle: 'following',
            bio: 'Following bio',
            avatar_ref: '',
            privacy_flags: {
              search_visibility: true,
              profile_visibility: 'public',
              contact_visibility: 'followers_only',
            },
            metrics_snapshot: {
              followers_count: 0,
              following_count: 0,
              posts_count: 0,
              reputation_score: 0,
            },
            preferences: {},
            version: 1,
            created_at: new Date(),
            updated_at: new Date(),
            deleted_at: null
          }],
          rowCount: 1,
          command: '',
          oid: 0,
          fields: []
        }); // 13. update(followingProfile.id)

      // Test following - this should not throw an error
      const following = await profileService.followUser(followerId, followingId);
      expect(following).toBeDefined();
      expect(following.followerId).toBe(followerId);
      expect(following.followingId).toBe(followingId);

      // Test unfollowing
      await profileService.unfollowUser(followerId, followingId);
    });

    it('should prevent following yourself', async () => {
      const userId = 'user-1';

      await expect(profileService.followUser(userId, userId))
        .rejects
        .toThrow('Cannot follow yourself');
    });

    it('should prevent duplicate follows', async () => {
      const followerId = 'user-1';
      const followingId = 'user-2';

      // Mock all the database responses needed for the follow operations
      // For the first follow:
      // 1. isBlocked(followingId, followerId) - check if person being followed has blocked follower
      // 2. findByUserId(followerId) - get follower profile for rate limiting
      // 3. isFollowing(followerId, followingId) - check if already following (should return false)
      // 4. INSERT INTO followings - actual follow operation
      // 5. findByUserId(followerId) - get follower profile for updateFollowCounts
      // 6. findByUserId(followingId) - get following profile for updateFollowCounts
      // 7. update(followerProfile.id) - update follower's following count
      // 8. update(followingProfile.id) - update following's followers count
      // For the second follow (which should fail):
      // 9. isBlocked(followingId, followerId) - check if person being followed has blocked follower
      // 10. findByUserId(followerId) - get follower profile for rate limiting
      // 11. isFollowing(followerId, followingId) - check if already following (should return true)
      (mockPool.query as jest.Mock)
        .mockResolvedValueOnce({
          rows: [],
          rowCount: 0,
          command: '',
          oid: 0,
          fields: []
        }) // 1. isBlocked check (first follow - not blocked)
        .mockResolvedValueOnce({
          rows: [{
            id: 'profile-1',
            user_id: followerId,
            display_name: 'Follower User',
            handle: 'follower',
            bio: 'Follower bio',
            avatar_ref: '',
            privacy_flags: {
              search_visibility: true,
              profile_visibility: 'public',
              contact_visibility: 'followers_only',
            },
            metrics_snapshot: {
              followers_count: 0,
              following_count: 0,
              posts_count: 0,
              reputation_score: 0,
            },
            preferences: {},
            version: 1,
            created_at: new Date(),
            updated_at: new Date(),
            deleted_at: null
          }],
          rowCount: 1,
          command: '',
          oid: 0,
          fields: []
        }) // 2. findByUserId(followerId)
        .mockResolvedValueOnce({
          rows: [],
          rowCount: 0,
          command: '',
          oid: 0,
          fields: []
        }) // 3. isFollowing check (first follow - not following)
        .mockResolvedValueOnce({
          rows: [{
            id: 'following-1',
            follower_id: followerId,
            following_id: followingId,
            created_at: new Date()
          }],
          rowCount: 1,
          command: '',
          oid: 0,
          fields: []
        }) // 4. INSERT INTO followings
        .mockResolvedValueOnce({
          rows: [{
            id: 'profile-1',
            user_id: followerId,
            display_name: 'Follower User',
            handle: 'follower',
            bio: 'Follower bio',
            avatar_ref: '',
            privacy_flags: {
              search_visibility: true,
              profile_visibility: 'public',
              contact_visibility: 'followers_only',
            },
            metrics_snapshot: {
              followers_count: 0,
              following_count: 0,
              posts_count: 0,
              reputation_score: 0,
            },
            preferences: {},
            version: 1,
            created_at: new Date(),
            updated_at: new Date(),
            deleted_at: null
          }],
          rowCount: 1,
          command: '',
          oid: 0,
          fields: []
        }) // 5. findByUserId(followerId) for updateFollowCounts
        .mockResolvedValueOnce({
          rows: [{
            id: 'profile-2',
            user_id: followingId,
            display_name: 'Following User',
            handle: 'following',
            bio: 'Following bio',
            avatar_ref: '',
            privacy_flags: {
              search_visibility: true,
              profile_visibility: 'public',
              contact_visibility: 'followers_only',
            },
            metrics_snapshot: {
              followers_count: 0,
              following_count: 0,
              posts_count: 0,
              reputation_score: 0,
            },
            preferences: {},
            version: 1,
            created_at: new Date(),
            updated_at: new Date(),
            deleted_at: null
          }],
          rowCount: 1,
          command: '',
          oid: 0,
          fields: []
        }) // 6. findByUserId(followingId) for updateFollowCounts
        .mockResolvedValueOnce({
          rows: [{
            id: 'profile-1',
            user_id: followerId,
            display_name: 'Follower User',
            handle: 'follower',
            bio: 'Follower bio',
            avatar_ref: '',
            privacy_flags: {
              search_visibility: true,
              profile_visibility: 'public',
              contact_visibility: 'followers_only',
            },
            metrics_snapshot: {
              followers_count: 0,
              following_count: 1,
              posts_count: 0,
              reputation_score: 0,
            },
            preferences: {},
            version: 1,
            created_at: new Date(),
            updated_at: new Date(),
            deleted_at: null
          }],
          rowCount: 1,
          command: '',
          oid: 0,
          fields: []
        }) // 7. update(followerProfile.id)
        .mockResolvedValueOnce({
          rows: [{
            id: 'profile-2',
            user_id: followingId,
            display_name: 'Following User',
            handle: 'following',
            bio: 'Following bio',
            avatar_ref: '',
            privacy_flags: {
              search_visibility: true,
              profile_visibility: 'public',
              contact_visibility: 'followers_only',
            },
            metrics_snapshot: {
              followers_count: 1,
              following_count: 0,
              posts_count: 0,
              reputation_score: 0,
            },
            preferences: {},
            version: 1,
            created_at: new Date(),
            updated_at: new Date(),
            deleted_at: null
          }],
          rowCount: 1,
          command: '',
          oid: 0,
          fields: []
        }) // 8. update(followingProfile.id)
        .mockResolvedValueOnce({
          rows: [],
          rowCount: 0,
          command: '',
          oid: 0,
          fields: []
        }) // 9. isBlocked check (second follow - not blocked)
        .mockResolvedValueOnce({
          rows: [{
            id: 'profile-1',
            user_id: followerId,
            display_name: 'Follower User',
            handle: 'follower',
            bio: 'Follower bio',
            avatar_ref: '',
            privacy_flags: {
              search_visibility: true,
              profile_visibility: 'public',
              contact_visibility: 'followers_only',
            },
            metrics_snapshot: {
              followers_count: 0,
              following_count: 1,
              posts_count: 0,
              reputation_score: 0,
            },
            preferences: {},
            version: 1,
            created_at: new Date(),
            updated_at: new Date(),
            deleted_at: null
          }],
          rowCount: 1,
          command: '',
          oid: 0,
          fields: []
        }) // 10. findByUserId(followerId)
        .mockResolvedValueOnce({
          rows: [{ id: 1 }],
          rowCount: 1,
          command: '',
          oid: 0,
          fields: []
        }); // 11. isFollowing check (second follow - already following)

      // First follow should succeed
      await profileService.followUser(followerId, followingId);

      // Second follow should fail
      await expect(profileService.followUser(followerId, followingId))
        .rejects
        .toThrow('Already following this user');
    });
  });

  describe('Block/Unblock Operations', () => {
    it('should block and unblock a user', async () => {
      const blockerId = 'user-1';
      const blockedId = 'user-2';

      // Mock all the database responses needed for the block/unblock operations
      // For blockUser:
      // 1. isBlocked(blockerId, blockedId) - check if already blocking (should return false)
      // 2. INSERT INTO blockings - actual block operation
      // 3. isFollowing(blockerId, blockedId) - check if blocker is following blocked
      // 4. isFollowing(blockedId, blockerId) - check if blocked is following blocker
      // For unblockUser:
      // 5. DELETE FROM blockings - actual unblock operation
      (mockPool.query as jest.Mock)
        .mockResolvedValueOnce({
          rows: [],
          rowCount: 0,
          command: '',
          oid: 0,
          fields: []
        }) // 1. isBlocked check (not blocked)
        .mockResolvedValueOnce({
          rows: [{
            id: 'blocking-1',
            blocker_id: blockerId,
            blocked_id: blockedId,
            created_at: new Date()
          }],
          rowCount: 1,
          command: '',
          oid: 0,
          fields: []
        }) // 2. INSERT INTO blockings
        .mockResolvedValueOnce({
          rows: [],
          rowCount: 0,
          command: '',
          oid: 0,
          fields: []
        }) // 3. isFollowing(blockerId, blockedId) - not following
        .mockResolvedValueOnce({
          rows: [],
          rowCount: 0,
          command: '',
          oid: 0,
          fields: []
        }) // 4. isFollowing(blockedId, blockerId) - not following
        .mockResolvedValueOnce({
          rows: [],
          rowCount: 0,
          command: '',
          oid: 0,
          fields: []
        }); // 5. DELETE FROM blockings

      // Test blocking
      const blocking = await profileService.blockUser(blockerId, blockedId);
      expect(blocking).toBeDefined();
      expect(blocking.blockerId).toBe(blockerId);
      expect(blocking.blockedId).toBe(blockedId);

      // Test unblocking
      await profileService.unblockUser(blockerId, blockedId);
    });

    it('should prevent blocking yourself', async () => {
      const userId = 'user-1';

      await expect(profileService.blockUser(userId, userId))
        .rejects
        .toThrow('Cannot block yourself');
    });

    it('should prevent duplicate blocks', async () => {
      const blockerId = 'user-1';
      const blockedId = 'user-2';

      // Mock all the database responses needed for the block operations
      // For the first block:
      // 1. isBlocked(blockerId, blockedId) - check if already blocking (should return false)
      // 2. INSERT INTO blockings - actual block operation
      // 3. isFollowing(blockerId, blockedId) - check if blocker is following blocked
      // 4. isFollowing(blockedId, blockerId) - check if blocked is following blocker
      // For the second block (which should fail):
      // 5. isBlocked(blockerId, blockedId) - check if already blocking (should return true)
      (mockPool.query as jest.Mock)
        .mockResolvedValueOnce({
          rows: [],
          rowCount: 0,
          command: '',
          oid: 0,
          fields: []
        }) // 1. isBlocked check (first block - not blocked)
        .mockResolvedValueOnce({
          rows: [{
            id: 'blocking-1',
            blocker_id: blockerId,
            blocked_id: blockedId,
            created_at: new Date()
          }],
          rowCount: 1,
          command: '',
          oid: 0,
          fields: []
        }) // 2. INSERT INTO blockings
        .mockResolvedValueOnce({
          rows: [],
          rowCount: 0,
          command: '',
          oid: 0,
          fields: []
        }) // 3. isFollowing(blockerId, blockedId) - not following
        .mockResolvedValueOnce({
          rows: [],
          rowCount: 0,
          command: '',
          oid: 0,
          fields: []
        }) // 4. isFollowing(blockedId, blockerId) - not following
        .mockResolvedValueOnce({
          rows: [{ id: 1 }],
          rowCount: 1,
          command: '',
          oid: 0,
          fields: []
        }); // 5. isBlocked check (second block - already blocked)

      // First block should succeed
      await profileService.blockUser(blockerId, blockedId);

      // Second block should fail
      await expect(profileService.blockUser(blockerId, blockedId))
        .rejects
        .toThrow('Already blocking this user');
    });
  });

  describe('Follow/Block Interactions', () => {
    it('should automatically unfollow when blocking a followed user', async () => {
      const userId = 'user-1';
      const targetUserId = 'user-2';

      // Mock all the database responses needed for the follow/block operations
      // For followUser:
      // 1. isBlocked(targetUserId, userId) - check if person being followed has blocked follower
      // 2. findByUserId(userId) - get follower profile for rate limiting
      // 3. isFollowing(userId, targetUserId) - check if already following (should return false)
      // 4. INSERT INTO followings - actual follow operation
      // 5. findByUserId(userId) - get follower profile for updateFollowCounts
      // 6. findByUserId(targetUserId) - get following profile for updateFollowCounts
      // 7. update(userId profile) - update follower's following count
      // 8. update(targetUserId profile) - update following's followers count
      // For blockUser:
      // 9. isBlocked(userId, targetUserId) - check if already blocking (should return false)
      // 10. INSERT INTO blockings - actual block operation
      // 11. isFollowing(userId, targetUserId) - check if blocker is following blocked (should return true)
      // 12. DELETE FROM followings - automatic unfollow
      // 13. isFollowing(blockedId, blockerId) - check if blocked is following blocker
      // 14. findByUserId(userId) - get follower profile for updateFollowCounts
      // 15. findByUserId(targetUserId) - get following profile for updateFollowCounts
      // 16. update(userId profile) - update follower's following count
      // 17. update(targetUserId profile) - update following's followers count
      (mockPool.query as jest.Mock)
        .mockResolvedValueOnce({
          rows: [],
          rowCount: 0,
          command: '',
          oid: 0,
          fields: []
        }) // 1. isBlocked check (follow - not blocked)
        .mockResolvedValueOnce({
          rows: [{
            id: 'profile-1',
            user_id: userId,
            display_name: 'User',
            handle: 'user',
            bio: 'User bio',
            avatar_ref: '',
            privacy_flags: {
              search_visibility: true,
              profile_visibility: 'public',
              contact_visibility: 'followers_only',
            },
            metrics_snapshot: {
              followers_count: 0,
              following_count: 0,
              posts_count: 0,
              reputation_score: 0,
            },
            preferences: {},
            version: 1,
            created_at: new Date(),
            updated_at: new Date(),
            deleted_at: null
          }],
          rowCount: 1,
          command: '',
          oid: 0,
          fields: []
        }) // 2. findByUserId(userId)
        .mockResolvedValueOnce({
          rows: [],
          rowCount: 0,
          command: '',
          oid: 0,
          fields: []
        }) // 3. isFollowing check (follow - not following)
        .mockResolvedValueOnce({
          rows: [{
            id: 'following-1',
            follower_id: userId,
            following_id: targetUserId,
            created_at: new Date()
          }],
          rowCount: 1,
          command: '',
          oid: 0,
          fields: []
        }) // 4. INSERT INTO followings
        .mockResolvedValueOnce({
          rows: [{
            id: 'profile-1',
            user_id: userId,
            display_name: 'User',
            handle: 'user',
            bio: 'User bio',
            avatar_ref: '',
            privacy_flags: {
              search_visibility: true,
              profile_visibility: 'public',
              contact_visibility: 'followers_only',
            },
            metrics_snapshot: {
              followers_count: 0,
              following_count: 0,
              posts_count: 0,
              reputation_score: 0,
            },
            preferences: {},
            version: 1,
            created_at: new Date(),
            updated_at: new Date(),
            deleted_at: null
          }],
          rowCount: 1,
          command: '',
          oid: 0,
          fields: []
        }) // 5. findByUserId(userId) for updateFollowCounts
        .mockResolvedValueOnce({
          rows: [{
            id: 'profile-2',
            user_id: targetUserId,
            display_name: 'Target User',
            handle: 'target',
            bio: 'Target bio',
            avatar_ref: '',
            privacy_flags: {
              search_visibility: true,
              profile_visibility: 'public',
              contact_visibility: 'followers_only',
            },
            metrics_snapshot: {
              followers_count: 0,
              following_count: 0,
              posts_count: 0,
              reputation_score: 0,
            },
            preferences: {},
            version: 1,
            created_at: new Date(),
            updated_at: new Date(),
            deleted_at: null
          }],
          rowCount: 1,
          command: '',
          oid: 0,
          fields: []
        }) // 6. findByUserId(targetUserId) for updateFollowCounts
        .mockResolvedValueOnce({
          rows: [{
            id: 'profile-1',
            user_id: userId,
            display_name: 'User',
            handle: 'user',
            bio: 'User bio',
            avatar_ref: '',
            privacy_flags: {
              search_visibility: true,
              profile_visibility: 'public',
              contact_visibility: 'followers_only',
            },
            metrics_snapshot: {
              followers_count: 0,
              following_count: 1,
              posts_count: 0,
              reputation_score: 0,
            },
            preferences: {},
            version: 1,
            created_at: new Date(),
            updated_at: new Date(),
            deleted_at: null
          }],
          rowCount: 1,
          command: '',
          oid: 0,
          fields: []
        }) // 7. update(userId profile)
        .mockResolvedValueOnce({
          rows: [{
            id: 'profile-2',
            user_id: targetUserId,
            display_name: 'Target User',
            handle: 'target',
            bio: 'Target bio',
            avatar_ref: '',
            privacy_flags: {
              search_visibility: true,
              profile_visibility: 'public',
              contact_visibility: 'followers_only',
            },
            metrics_snapshot: {
              followers_count: 1,
              following_count: 0,
              posts_count: 0,
              reputation_score: 0,
            },
            preferences: {},
            version: 1,
            created_at: new Date(),
            updated_at: new Date(),
            deleted_at: null
          }],
          rowCount: 1,
          command: '',
          oid: 0,
          fields: []
        }) // 8. update(targetUserId profile)
        .mockResolvedValueOnce({
          rows: [],
          rowCount: 0,
          command: '',
          oid: 0,
          fields: []
        }) // 9. isBlocked check (block - not blocked)
        .mockResolvedValueOnce({
          rows: [{
            id: 'blocking-1',
            blocker_id: userId,
            blocked_id: targetUserId,
            created_at: new Date()
          }],
          rowCount: 1,
          command: '',
          oid: 0,
          fields: []
        }) // 10. INSERT INTO blockings
        .mockResolvedValueOnce({
          rows: [{ id: 1 }],
          rowCount: 1,
          command: '',
          oid: 0,
          fields: []
        }) // 11. isFollowing check (block - is following)
        .mockResolvedValueOnce({
          rows: [],
          rowCount: 0,
          command: '',
          oid: 0,
          fields: []
        }) // 12. DELETE FROM followings (automatic unfollow)
        .mockResolvedValueOnce({
          rows: [],
          rowCount: 0,
          command: '',
          oid: 0,
          fields: []
        }) // 13. isFollowing(blockedId, blockerId) - not following
        .mockResolvedValueOnce({
          rows: [{
            id: 'profile-1',
            user_id: userId,
            display_name: 'User',
            handle: 'user',
            bio: 'User bio',
            avatar_ref: '',
            privacy_flags: {
              search_visibility: true,
              profile_visibility: 'public',
              contact_visibility: 'followers_only',
            },
            metrics_snapshot: {
              followers_count: 0,
              following_count: 1,
              posts_count: 0,
              reputation_score: 0,
            },
            preferences: {},
            version: 1,
            created_at: new Date(),
            updated_at: new Date(),
            deleted_at: null
          }],
          rowCount: 1,
          command: '',
          oid: 0,
          fields: []
        }) // 14. findByUserId(userId) for updateFollowCounts
        .mockResolvedValueOnce({
          rows: [{
            id: 'profile-2',
            user_id: targetUserId,
            display_name: 'Target User',
            handle: 'target',
            bio: 'Target bio',
            avatar_ref: '',
            privacy_flags: {
              search_visibility: true,
              profile_visibility: 'public',
              contact_visibility: 'followers_only',
            },
            metrics_snapshot: {
              followers_count: 1,
              following_count: 0,
              posts_count: 0,
              reputation_score: 0,
            },
            preferences: {},
            version: 1,
            created_at: new Date(),
            updated_at: new Date(),
            deleted_at: null
          }],
          rowCount: 1,
          command: '',
          oid: 0,
          fields: []
        }) // 15. findByUserId(targetUserId) for updateFollowCounts
        .mockResolvedValueOnce({
          rows: [{
            id: 'profile-1',
            user_id: userId,
            display_name: 'User',
            handle: 'user',
            bio: 'User bio',
            avatar_ref: '',
            privacy_flags: {
              search_visibility: true,
              profile_visibility: 'public',
              contact_visibility: 'followers_only',
            },
            metrics_snapshot: {
              followers_count: 0,
              following_count: 0,
              posts_count: 0,
              reputation_score: 0,
            },
            preferences: {},
            version: 1,
            created_at: new Date(),
            updated_at: new Date(),
            deleted_at: null
          }],
          rowCount: 1,
          command: '',
          oid: 0,
          fields: []
        }) // 16. update(userId profile)
        .mockResolvedValueOnce({
          rows: [{
            id: 'profile-2',
            user_id: targetUserId,
            display_name: 'Target User',
            handle: 'target',
            bio: 'Target bio',
            avatar_ref: '',
            privacy_flags: {
              search_visibility: true,
              profile_visibility: 'public',
              contact_visibility: 'followers_only',
            },
            metrics_snapshot: {
              followers_count: 0,
              following_count: 0,
              posts_count: 0,
              reputation_score: 0,
            },
            preferences: {},
            version: 1,
            created_at: new Date(),
            updated_at: new Date(),
            deleted_at: null
          }],
          rowCount: 1,
          command: '',
          oid: 0,
          fields: []
        }); // 17. update(targetUserId profile)

      // First follow the user
      await profileService.followUser(userId, targetUserId);

      // Then block the same user (should automatically unfollow)
      const blocking = await profileService.blockUser(userId, targetUserId);
      expect(blocking).toBeDefined();
    });

    it('should prevent following a user who has blocked you', async () => {
      const followerId = 'user-1';
      const followingId = 'user-2';

      // Mock the database responses for block check
      // The service checks if the person being followed has blocked the follower
      // So we need to mock the isBlocked check to return that the user IS blocked
      (mockPool.query as jest.Mock)
        .mockResolvedValueOnce({
          rows: [{ id: 1 }],
          rowCount: 1,
          command: '',
          oid: 0,
          fields: []
        }); // block check (user IS blocked)

      await expect(profileService.followUser(followerId, followingId))
        .rejects
        .toThrow('You are blocked by this user');
    });
  });

  describe('List Operations', () => {
    it('should get followers list', async () => {
      const userId = 'user-1';

      // Mock the database responses for getFollowers
      const mockQueryResult: QueryResult = {
        rows: [
          {
            id: 'following-1',
            follower_id: 'user-2',
            following_id: userId,
            created_at: new Date()
          },
          {
            id: 'following-2',
            follower_id: 'user-3',
            following_id: userId,
            created_at: new Date()
          }
        ],
        rowCount: 2,
        command: '',
        oid: 0,
        fields: []
      };

      (mockPool.query as jest.Mock)
        .mockResolvedValueOnce(mockQueryResult); // getFollowers

      const followers = await profileService.getFollowers(userId);
      expect(followers).toHaveLength(2);
      expect(followers[0].followingId).toBe(userId);
    });

    it('should get following list', async () => {
      const userId = 'user-1';

      // Mock the database responses for getFollowing
      const mockQueryResult: QueryResult = {
        rows: [
          {
            id: 'following-1',
            follower_id: userId,
            following_id: 'user-2',
            created_at: new Date()
          },
          {
            id: 'following-2',
            follower_id: userId,
            following_id: 'user-3',
            created_at: new Date()
          }
        ],
        rowCount: 2,
        command: '',
        oid: 0,
        fields: []
      };

      (mockPool.query as jest.Mock)
        .mockResolvedValueOnce(mockQueryResult); // getFollowing

      const following = await profileService.getFollowing(userId);
      expect(following).toHaveLength(2);
      expect(following[0].followerId).toBe(userId);
    });

    it('should get blocked users list', async () => {
      const userId = 'user-1';

      // Mock the database responses for getBlockedUsers
      const mockQueryResult: QueryResult = {
        rows: [
          {
            id: 'blocking-1',
            blocker_id: userId,
            blocked_id: 'user-2',
            created_at: new Date()
          },
          {
            id: 'blocking-2',
            blocker_id: userId,
            blocked_id: 'user-3',
            created_at: new Date()
          }
        ],
        rowCount: 2,
        command: '',
        oid: 0,
        fields: []
      };

      (mockPool.query as jest.Mock)
        .mockResolvedValueOnce(mockQueryResult); // getBlockedUsers

      const blockedUsers = await profileService.getBlockedUsers(userId);
      expect(blockedUsers).toHaveLength(2);
      expect(blockedUsers[0].blockerId).toBe(userId);
    });
  });
});
