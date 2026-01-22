import { ProfileServiceImpl } from '../../src/application/services/ProfileServiceImpl';
import { Profile, KYCRequest, PayoutAccount, ReservedHandle } from '../../src/domain/models/Profile';
import { ProfileRepository } from '../../src/domain/repositories/ProfileRepository';

// Mock repository implementation
class MockProfileRepository implements ProfileRepository {
  private profiles: Profile[] = [];

  async create(profile: Omit<Profile, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>): Promise<Profile> {
    const newProfile: Profile = {
      id: `profile-${this.profiles.length + 1}`,
      userId: profile.userId,
      displayName: profile.displayName,
      handle: profile.handle,
      bio: profile.bio,
      avatarRef: profile.avatarRef || '',
      privacyFlags: profile.privacyFlags,
      metricsSnapshot: profile.metricsSnapshot,
      preferences: profile.preferences,
      version: profile.version,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.profiles.push(newProfile);
    return newProfile;
  }

  async findById(id: string): Promise<Profile | null> {
    return this.profiles.find(p => p.id === id) || null;
  }

  async findByUserId(userId: string): Promise<Profile | null> {
    return this.profiles.find(p => p.userId === userId) || null;
  }

  async findByHandle(handle: string): Promise<Profile | null> {
    return this.profiles.find(p => p.handle === handle) || null;
  }

  async searchProfiles(query: string, limit?: number): Promise<Profile[]> {
    return [];
  }

  async update(id: string, updates: Partial<Profile>): Promise<Profile> {
    const profile = this.profiles.find(p => p.id === id);
    if (!profile) throw new Error('Profile not found');
    
    Object.assign(profile, updates);
    profile.updatedAt = new Date();
    return profile;
  }

  async delete(id: string): Promise<void> {
    const index = this.profiles.findIndex(p => p.id === id);
    if (index !== -1) {
      this.profiles.splice(index, 1);
    }
  }

  async findAll(): Promise<Profile[]> {
    return this.profiles;
  }

  async createVersion(version: Omit<import('../../src/domain/models/Profile').ProfileVersion, 'id' | 'createdAt'>): Promise<import('../../src/domain/models/Profile').ProfileVersion> {
    return {
      id: 'version-1',
      profileId: version.profileId,
      deltaJson: version.deltaJson,
      version: version.version,
      createdAt: new Date()
    };
  }

  async getVersions(profileId: string): Promise<import('../../src/domain/models/Profile').ProfileVersion[]> {
    return [];
  }

  async createKYCRequest(request: Omit<KYCRequest, 'id' | 'createdAt' | 'updatedAt'>): Promise<KYCRequest> {
    return {} as KYCRequest;
  }

  async findKYCRequestById(id: string): Promise<KYCRequest | null> {
    return null;
  }

  async findKYCRequestsByUserId(userId: string): Promise<KYCRequest[]> {
    return [];
  }

  async updateKYCRequest(id: string, updates: Partial<KYCRequest>): Promise<KYCRequest> {
    return {} as KYCRequest;
  }

  async createPayoutAccount(account: Omit<PayoutAccount, 'id' | 'createdAt' | 'updatedAt'>): Promise<PayoutAccount> {
    return {} as PayoutAccount;
  }

  async findPayoutAccountById(id: string): Promise<PayoutAccount | null> {
    return null;
  }

  async findPayoutAccountsByUserId(userId: string): Promise<PayoutAccount[]> {
    return [];
  }

  async updatePayoutAccount(id: string, updates: Partial<PayoutAccount>): Promise<PayoutAccount> {
    return {} as PayoutAccount;
  }

  async deletePayoutAccount(id: string): Promise<void> {
    return;
  }

  async createReservedHandle(handle: Omit<ReservedHandle, 'id' | 'createdAt'>): Promise<ReservedHandle> {
    return {} as ReservedHandle;
  }

  async findReservedHandle(handle: string): Promise<ReservedHandle | null> {
    return null;
  }

  async isHandleReserved(handle: string): Promise<boolean> {
    return false;
  }

  async releaseReservedHandle(handle: string): Promise<void> {
    return;
  }

  // Social operations (not needed for this test)
  async followUser(followerId: string, followingId: string): Promise<any> {
    return {};
  }

  async unfollowUser(followerId: string, followingId: string): Promise<void> {
    return;
  }

  async getFollowers(userId: string, limit?: number): Promise<any[]> {
    return [];
  }

  async getFollowing(userId: string, limit?: number): Promise<any[]> {
    return [];
  }

  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    return false;
  }

  async blockUser(blockerId: string, blockedId: string): Promise<any> {
    return {};
  }

  async unblockUser(blockerId: string, blockedId: string): Promise<void> {
    return;
  }

  async getBlockedUsers(blockerId: string): Promise<any[]> {
    return [];
  }

  async isBlocked(blockerId: string, blockedId: string): Promise<boolean> {
    return false;
  }

  // Profile completeness operations (not needed for this test)
  async calculateProfileCompleteness(profileId: string): Promise<any> {
    return {};
  }

  async getProfileCompleteness(profileId: string): Promise<any | null> {
    return null;
  }
}

describe('Preferences', () => {
  let profileService: ProfileServiceImpl;
  let mockRepository: MockProfileRepository;

  beforeEach(() => {
    mockRepository = new MockProfileRepository();
    profileService = new ProfileServiceImpl(mockRepository);
  });

  describe('updatePreferences', () => {
    it('should update user preferences successfully', async () => {
      // Create a profile first
      const profile = await profileService.createProfile(
        'user-1',
        'johndoe',
        'John Doe',
        'Software engineer'
      );

      // Update preferences
      const updatedProfile = await profileService.updatePreferences(profile.userId, {
        language: 'es',
        timezone: 'Europe/Madrid',
        notificationSettings: {
          email: false,
          push: true,
          sms: true
        },
        theme: 'dark'
      });

      expect(updatedProfile).toBeDefined();
      expect(updatedProfile.preferences).toBeDefined();
      expect(updatedProfile.preferences?.language).toBe('es');
      expect(updatedProfile.preferences?.timezone).toBe('Europe/Madrid');
      expect(updatedProfile.preferences?.notificationSettings?.email).toBe(false);
      expect(updatedProfile.preferences?.notificationSettings?.push).toBe(true);
      expect(updatedProfile.preferences?.notificationSettings?.sms).toBe(true);
      expect(updatedProfile.preferences?.theme).toBe('dark');
    });

    it('should partially update user preferences', async () => {
      // Create a profile with initial preferences
      const profile = await profileService.createProfile(
        'user-1',
        'johndoe',
        'John Doe',
        'Software engineer'
      );

      // Add initial preferences
      await profileService.updateProfile(profile.id, {
        preferences: {
          language: 'en',
          timezone: 'UTC',
          notificationSettings: {
            email: true,
            push: false,
            sms: false
          },
          theme: 'light'
        }
      });

      // Partially update preferences
      const updatedProfile = await profileService.updatePreferences(profile.userId, {
        language: 'fr',
        theme: 'dark'
      });

      expect(updatedProfile).toBeDefined();
      expect(updatedProfile.preferences).toBeDefined();
      expect(updatedProfile.preferences?.language).toBe('fr');
      expect(updatedProfile.preferences?.timezone).toBe('UTC'); // Should remain unchanged
      expect(updatedProfile.preferences?.notificationSettings?.email).toBe(true); // Should remain unchanged
      expect(updatedProfile.preferences?.theme).toBe('dark');
    });

    it('should throw error when profile not found', async () => {
      await expect(profileService.updatePreferences('non-existent-user', {
        language: 'es'
      })).rejects.toThrow('Profile not found');
    });
  });
});