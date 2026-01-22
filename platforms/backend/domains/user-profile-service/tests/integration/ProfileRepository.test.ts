import { ProfileRepository } from '../../src/domain/repositories/ProfileRepository';
import { PostgreSQLProfileRepository } from '../../src/infrastructure/repositories/PostgreSQLProfileRepository';
import { Profile, KYCRequest, PayoutAccount } from '../../src/domain/models/Profile';

// Mock database client
const mockQuery = jest.fn();
const mockDbClient = {
  query: mockQuery,
  connect: jest.fn(),
  release: jest.fn(),
};

const mockDbPool = {
  query: mockQuery,
} as any;

jest.mock('pg', () => {
  return {
    Pool: jest.fn().mockImplementation(() => {
      return {
        connect: () => Promise.resolve(mockDbClient),
        query: mockQuery,
      };
    }),
  };
});

describe('ProfileRepository', () => {
  let profileRepository: ProfileRepository;

  beforeEach(() => {
    profileRepository = new PostgreSQLProfileRepository(mockDbPool);
    mockQuery.mockClear();
  });

  describe('create', () => {
    it('should create a profile in the database', async () => {
      const profileData = {
        userId: 'user-1',
        displayName: 'John Doe',
        handle: 'johndoe',
        bio: 'Software engineer',
        avatarRef: 'avatar-ref-123',
        privacyFlags: {
          searchVisibility: true,
          profileVisibility: 'public' as any,
          contactVisibility: 'followers_only' as any,
        },
        metricsSnapshot: {
          followersCount: 0,
          followingCount: 0,
          postsCount: 0,
          reputationScore: 0,
        },
        version: 1,
      };

      mockQuery.mockResolvedValue({
        rows: [{
          id: 'profile-1',
          user_id: 'user-1',
          display_name: 'John Doe',
          handle: 'johndoe',
          bio: 'Software engineer',
          avatar_ref: 'avatar-ref-123',
          privacy_flags: profileData.privacyFlags,
          metrics_snapshot: profileData.metricsSnapshot,
          version: 1,
          created_at: new Date(),
          updated_at: new Date(),
        }],
      });

      const profile = await profileRepository.create(profileData as any);

      expect(profile).toBeDefined();
      expect(profile.userId).toBe('user-1');
      expect(profile.handle).toBe('johndoe');
      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('findById', () => {
    it('should retrieve a profile by ID', async () => {
      const profileId = 'profile-1';
      
      mockQuery.mockResolvedValue({
        rows: [{
          id: profileId,
          user_id: 'user-1',
          display_name: 'John Doe',
          handle: 'johndoe',
          bio: 'Software engineer',
          avatar_ref: 'avatar-ref-123',
          privacy_flags: {
            searchVisibility: true,
            profileVisibility: 'public' as any,
            contactVisibility: 'followers_only' as any,
          },
          metrics_snapshot: {
            followersCount: 10,
            followingCount: 5,
            postsCount: 3,
            reputationScore: 95,
          },
          version: 1,
          created_at: new Date(),
          updated_at: new Date(),
        }],
      });

      const profile = await profileRepository.findById(profileId);

      expect(profile).toBeDefined();
      expect(profile?.id).toBe(profileId);
      expect(profile?.userId).toBe('user-1');
      expect(mockQuery).toHaveBeenCalled();
    });

    it('should return null when profile is not found', async () => {
      const profileId = 'non-existent-profile';
      
      mockQuery.mockResolvedValue({
        rows: [],
      });

      const profile = await profileRepository.findById(profileId);

      expect(profile).toBeNull();
      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('findByUserId', () => {
    it('should retrieve a profile by user ID', async () => {
      const userId = 'user-1';
      
      mockQuery.mockResolvedValue({
        rows: [{
          id: 'profile-1',
          user_id: userId,
          display_name: 'John Doe',
          handle: 'johndoe',
          bio: 'Software engineer',
          avatar_ref: 'avatar-ref-123',
          privacy_flags: {
            searchVisibility: true,
            profileVisibility: 'public' as any,
            contactVisibility: 'followers_only' as any,
          },
          metrics_snapshot: {
            followersCount: 10,
            followingCount: 5,
            postsCount: 3,
            reputationScore: 95,
          },
          version: 1,
          created_at: new Date(),
          updated_at: new Date(),
        }],
      });

      const profile = await profileRepository.findByUserId(userId);

      expect(profile).toBeDefined();
      expect(profile?.userId).toBe(userId);
      expect(profile?.handle).toBe('johndoe');
      expect(mockQuery).toHaveBeenCalled();
    });

    it('should return null when profile is not found by user ID', async () => {
      const userId = 'non-existent-user';
      
      mockQuery.mockResolvedValue({
        rows: [],
      });

      const profile = await profileRepository.findByUserId(userId);

      expect(profile).toBeNull();
      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('findByHandle', () => {
    it('should retrieve a profile by handle', async () => {
      const handle = 'johndoe';
      
      mockQuery.mockResolvedValue({
        rows: [{
          id: 'profile-1',
          user_id: 'user-1',
          display_name: 'John Doe',
          handle: handle,
          bio: 'Software engineer',
          avatar_ref: 'avatar-ref-123',
          privacy_flags: {
            searchVisibility: true,
            profileVisibility: 'public' as any,
            contactVisibility: 'followers_only' as any,
          },
          metrics_snapshot: {
            followersCount: 10,
            followingCount: 5,
            postsCount: 3,
            reputationScore: 95,
          },
          version: 1,
          created_at: new Date(),
          updated_at: new Date(),
        }],
      });

      const profile = await profileRepository.findByHandle(handle);

      expect(profile).toBeDefined();
      expect(profile?.handle).toBe(handle);
      expect(profile?.userId).toBe('user-1');
      expect(mockQuery).toHaveBeenCalled();
    });

    it('should return null when profile is not found by handle', async () => {
      const handle = 'non-existent-handle';
      
      mockQuery.mockResolvedValue({
        rows: [],
      });

      const profile = await profileRepository.findByHandle(handle);

      expect(profile).toBeNull();
      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('update', () => {
    it('should update a profile', async () => {
      const profileId = 'profile-1';
      const updates = {
        displayName: 'Jane Doe',
        bio: 'Senior software engineer',
      };
      
      mockQuery.mockResolvedValue({
        rows: [{
          id: profileId,
          user_id: 'user-1',
          display_name: 'Jane Doe',
          handle: 'johndoe',
          bio: 'Senior software engineer',
          avatar_ref: 'avatar-ref-123',
          privacy_flags: {
            searchVisibility: true,
            profileVisibility: 'public' as any,
            contactVisibility: 'followers_only' as any,
          },
          metrics_snapshot: {
            followersCount: 10,
            followingCount: 5,
            postsCount: 3,
            reputationScore: 95,
          },
          version: 2,
          created_at: new Date(),
          updated_at: new Date(),
        }],
      });

      const profile = await profileRepository.update(profileId, updates);

      expect(profile).toBeDefined();
      expect(profile.id).toBe(profileId);
      expect(profile.displayName).toBe('Jane Doe');
      expect(profile.bio).toBe('Senior software engineer');
      expect(profile.version).toBe(2);
      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('delete', () => {
    it('should soft delete a profile', async () => {
      const profileId = 'profile-1';
      
      mockQuery.mockResolvedValue({
        rowCount: 1,
      });

      await profileRepository.delete(profileId);

      expect(mockQuery).toHaveBeenCalled();
    });
  });
});