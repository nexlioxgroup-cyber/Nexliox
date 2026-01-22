import { Pool, QueryResult } from 'pg';
import { ProfileServiceImpl } from '../../src/application/services/ProfileServiceImpl';
import { PostgreSQLProfileRepository } from '../../src/infrastructure/repositories/PostgreSQLProfileRepository';
import { Profile } from '../../src/domain/models/Profile';
import { ProfileVisibility } from '../../src/domain/models/PrivacyFlag';

// Mock database pool
const mockDbPool = {
  query: jest.fn()
} as unknown as Pool;

describe('ProfileService Integration', () => {
  let profileService: ProfileServiceImpl;
  let profileRepository: PostgreSQLProfileRepository;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();

    // Initialize repositories
    profileRepository = new PostgreSQLProfileRepository(mockDbPool);

    // Initialize profile service
    profileService = new ProfileServiceImpl(profileRepository);
    
    // Mock the resilience service to bypass it by directly mocking repository methods
    jest.spyOn(profileRepository, 'findByUserId').mockImplementation(async () => null);
    jest.spyOn(profileRepository, 'findByHandle').mockImplementation(async () => null);
    jest.spyOn(profileRepository, 'isHandleReserved').mockImplementation(async () => false);
    jest.spyOn(profileRepository, 'create').mockImplementation(async (profile) => ({
      id: 'profile-1',
      ...profile,
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: undefined
    } as Profile));
    jest.spyOn(profileRepository, 'findById').mockImplementation(async () => ({
      id: 'profile-1',
      userId: 'user-1',
      handle: 'johndoe',
      displayName: 'John Doe',
      bio: 'Software engineer',
      avatarRef: '',
      privacyFlags: {
        searchVisibility: true,
        profileVisibility: ProfileVisibility.PUBLIC,
        contactVisibility: ProfileVisibility.FOLLOWERS_ONLY
      },
      metricsSnapshot: {
        followersCount: 0,
        followingCount: 0,
        postsCount: 0,
        reputationScore: 0
      },
      preferences: {},
      version: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: undefined
    }));
    jest.spyOn(profileRepository, 'update').mockImplementation(async () => ({
      id: 'profile-1',
      userId: 'user-1',
      handle: 'johndoe',
      displayName: 'Jane Doe',
      bio: 'Senior software engineer',
      avatarRef: '',
      privacyFlags: {
        searchVisibility: true,
        profileVisibility: ProfileVisibility.PUBLIC,
        contactVisibility: ProfileVisibility.FOLLOWERS_ONLY
      },
      metricsSnapshot: {
        followersCount: 10,
        followingCount: 5,
        postsCount: 3,
        reputationScore: 95
      },
      preferences: {},
      version: 2,
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: undefined
    }));
    jest.spyOn(profileRepository, 'delete').mockImplementation(async () => undefined);
    jest.spyOn(profileRepository, 'createVersion').mockImplementation(async () => ({
      id: 'version-1',
      profileId: 'profile-1',
      deltaJson: {"displayName":{"from":"John Doe","to":"Jane Doe"},"bio":{"from":"Software engineer","to":"Senior software engineer"}},
      version: 2,
      createdAt: new Date()
    }));
  });

  describe('createProfile', () => {
    it('should create a profile successfully', async () => {
      const userId = 'user-1';
      const handle = 'johndoe';
      const displayName = 'John Doe';
      const bio = 'Software engineer';
      
      // Set up mocks for the specific test case
      (profileRepository.findByUserId as jest.Mock).mockResolvedValueOnce(null);
      (profileRepository.findByHandle as jest.Mock).mockResolvedValueOnce(null);
      (profileRepository.isHandleReserved as jest.Mock).mockResolvedValueOnce(false);

      const profile = await profileService.createProfile(userId, handle, displayName, bio);

      expect(profile).toBeDefined();
      expect(profile.userId).toBe(userId);
      expect(profile.handle).toBe(handle);
      expect(profile.displayName).toBe(displayName);
      expect(profile.bio).toBe(bio);
    });

    it('should throw an error if handle is already taken', async () => {
      const userId = 'user-1';
      const handle = 'johndoe';
      const displayName = 'John Doe';
      const bio = 'Software engineer';
      
      // Set up mocks for the specific test case
      (profileRepository.findByHandle as jest.Mock).mockResolvedValueOnce({
        id: 'existing-profile-1',
        userId: 'existing-user-1',
        handle: handle,
        displayName: 'Existing User',
        bio: 'Existing user bio',
        avatarRef: '',
        privacyFlags: {
          searchVisibility: true,
          profileVisibility: ProfileVisibility.PUBLIC,
          contactVisibility: ProfileVisibility.FOLLOWERS_ONLY
        },
        metricsSnapshot: {
          followersCount: 0,
          followingCount: 0,
          postsCount: 0,
          reputationScore: 0
        },
        preferences: {},
        version: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: undefined
      });

      await expect(
        profileService.createProfile(userId, handle, displayName, bio)
      ).rejects.toThrow('Handle is already taken');
    });
  });

  describe('updateProfile', () => {
    it('should update a profile successfully', async () => {
      const profileId = 'profile-1';
      const updates = {
        displayName: 'Jane Doe',
        bio: 'Senior software engineer'
      };
      
      // Set up mocks for the specific test case
      (profileRepository.findById as jest.Mock).mockResolvedValueOnce({
        id: profileId,
        userId: 'user-1',
        handle: 'johndoe',
        displayName: 'John Doe',
        bio: 'Software engineer',
        avatarRef: '',
        privacyFlags: {
          searchVisibility: true,
          profileVisibility: ProfileVisibility.PUBLIC,
          contactVisibility: ProfileVisibility.FOLLOWERS_ONLY
        },
        metricsSnapshot: {
          followersCount: 10,
          followingCount: 5,
          postsCount: 3,
          reputationScore: 95
        },
        preferences: {},
        version: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: undefined
      });

      const profile = await profileService.updateProfile(profileId, updates);

      expect(profile).toBeDefined();
      expect(profile.id).toBe(profileId);
      expect(profile.displayName).toBe('Jane Doe');
      expect(profile.bio).toBe('Senior software engineer');
      expect(profile.version).toBe(2);
    });

    it('should throw an error if profile is not found', async () => {
      const profileId = 'non-existent-profile';
      const updates = {
        displayName: 'Jane Doe'
      };

      // Set up mocks for the specific test case
      (profileRepository.findById as jest.Mock).mockResolvedValueOnce(null);

      await expect(
        profileService.updateProfile(profileId, updates)
      ).rejects.toThrow('Profile not found');
    });
  });

  describe('deleteProfile', () => {
    it('should soft delete a profile successfully', async () => {
      const profileId = 'profile-1';
      
      // Set up mocks for the specific test case
      (profileRepository.delete as jest.Mock).mockResolvedValueOnce(undefined);

      await expect(profileService.deleteProfile(profileId)).resolves.not.toThrow();
    });
  });

  describe('getProfileByHandle', () => {
    it('should retrieve a profile by handle', async () => {
      const handle = 'johndoe';
      
      // Set up mocks for the specific test case
      (profileRepository.findByHandle as jest.Mock).mockResolvedValueOnce({
        id: 'profile-1',
        userId: 'user-1',
        handle: handle,
        displayName: 'John Doe',
        bio: 'Software engineer',
        avatarRef: '',
        privacyFlags: {
          searchVisibility: true,
          profileVisibility: ProfileVisibility.PUBLIC,
          contactVisibility: ProfileVisibility.FOLLOWERS_ONLY
        },
        metricsSnapshot: {
          followersCount: 10,
          followingCount: 5,
          postsCount: 3,
          reputationScore: 95
        },
        preferences: {},
        version: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: undefined
      });

      const profile = await profileService.getProfileByHandle(handle);

      expect(profile).toBeDefined();
      expect(profile?.handle).toBe(handle);
      expect(profile?.userId).toBe('user-1');
    });

    it('should return null when profile is not found by handle', async () => {
      const handle = 'non-existent-handle';
      
      // Set up mocks for the specific test case
      (profileRepository.findByHandle as jest.Mock).mockResolvedValueOnce(null);

      const profile = await profileService.getProfileByHandle(handle);

      expect(profile).toBeNull();
    });
  });
});