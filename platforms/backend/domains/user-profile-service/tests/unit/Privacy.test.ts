import { ProfileServiceImpl } from '../../src/application/services/ProfileServiceImpl';
import { Profile, KYCRequest, PayoutAccount, ReservedHandle } from '../../src/domain/models/Profile';
import { ProfileVisibility } from '../../src/domain/models/PrivacyFlag';
import { ProfileRepository } from '../../src/domain/repositories/ProfileRepository';

// Mock repository implementation
class MockProfileRepository implements ProfileRepository {
  private profiles: Profile[] = [];
  private followings: any[] = [];
  private blockings: any[] = [];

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
    return this.profiles.filter(p => 
      p.displayName.toLowerCase().includes(query.toLowerCase()) || 
      p.handle.toLowerCase().includes(query.toLowerCase())
    ).slice(0, limit || 50);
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

  // Social operations
  async followUser(followerId: string, followingId: string): Promise<any> {
    this.followings.push({ followerId, followingId });
    return { followerId, followingId };
  }

  async unfollowUser(followerId: string, followingId: string): Promise<void> {
    const index = this.followings.findIndex(f => f.followerId === followerId && f.followingId === followingId);
    if (index !== -1) {
      this.followings.splice(index, 1);
    }
  }

  async getFollowers(userId: string, limit?: number): Promise<any[]> {
    return this.followings.filter(f => f.followingId === userId);
  }

  async getFollowing(userId: string, limit?: number): Promise<any[]> {
    return this.followings.filter(f => f.followerId === userId);
  }

  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    return this.followings.some(f => f.followerId === followerId && f.followingId === followingId);
  }

  async blockUser(blockerId: string, blockedId: string): Promise<any> {
    this.blockings.push({ blockerId, blockedId });
    return { blockerId, blockedId };
  }

  async unblockUser(blockerId: string, blockedId: string): Promise<void> {
    const index = this.blockings.findIndex(b => b.blockerId === blockerId && b.blockedId === blockedId);
    if (index !== -1) {
      this.blockings.splice(index, 1);
    }
  }

  async getBlockedUsers(blockerId: string): Promise<any[]> {
    return this.blockings.filter(b => b.blockerId === blockerId);
  }

  async isBlocked(blockerId: string, blockedId: string): Promise<boolean> {
    return this.blockings.some(b => b.blockerId === blockerId && b.blockedId === blockedId);
  }

  // Profile completeness operations (not needed for this test)
  async calculateProfileCompleteness(profileId: string): Promise<any> {
    return {};
  }

  async getProfileCompleteness(profileId: string): Promise<any | null> {
    return null;
  }
}

describe('Privacy', () => {
  let profileService: ProfileServiceImpl;
  let mockRepository: MockProfileRepository;

  beforeEach(() => {
    mockRepository = new MockProfileRepository();
    profileService = new ProfileServiceImpl(mockRepository);
    
    // Mock the AuthService to always validate authentication
    (profileService as any).authService = {
      verifySensitiveOperationAuth: jest.fn().mockResolvedValue(true)
    };
  });

  describe('getProfileByIdWithPrivacy', () => {
    it('should return profile for owner', async () => {
      // Create a profile
      const profile = await profileService.createProfile(
        'user-1',
        'johndoe',
        'John Doe',
        'Software engineer'
      );
      
      // Get profile as owner
      const retrievedProfile = await profileService.getProfileByIdWithPrivacy(profile.id, 'user-1');
      
      expect(retrievedProfile).toBeDefined();
      expect(retrievedProfile?.id).toBe(profile.id);
    });

    it('should return profile for public visibility', async () => {
      // Create a profile with public visibility
      const profile = await profileService.createProfile(
        'user-1',
        'johndoe',
        'John Doe',
        'Software engineer'
      );
      
      // Update privacy to public
      await profileService.updateProfileWithAuth(profile.id, {
        privacyFlags: {
          searchVisibility: true,
          profileVisibility: ProfileVisibility.PUBLIC,
          contactVisibility: ProfileVisibility.FOLLOWERS_ONLY
        }
      }, 'mock-auth-token');
      
      // Get profile as another user
      const retrievedProfile = await profileService.getProfileByIdWithPrivacy(profile.id, 'user-2');
      
      expect(retrievedProfile).toBeDefined();
      expect(retrievedProfile?.id).toBe(profile.id);
    });

    it('should return null for private visibility', async () => {
      // Create a profile with private visibility
      const profile = await profileService.createProfile(
        'user-1',
        'johndoe',
        'John Doe',
        'Software engineer'
      );
      
      // Update privacy to private
      await profileService.updateProfileWithAuth(profile.id, {
        privacyFlags: {
          searchVisibility: true,
          profileVisibility: ProfileVisibility.PRIVATE,
          contactVisibility: ProfileVisibility.FOLLOWERS_ONLY
        }
      }, 'mock-auth-token');
      
      // Get profile as another user
      const retrievedProfile = await profileService.getProfileByIdWithPrivacy(profile.id, 'user-2');
      
      expect(retrievedProfile).toBeNull();
    });

    it('should return profile for followers-only visibility when following', async () => {
      // Create a profile with followers-only visibility
      const profileOwner = await profileService.createProfile(
        'user-1',
        'johndoe',
        'John Doe',
        'Software engineer'
      );
      
      // Update privacy to followers-only
      await profileService.updateProfileWithAuth(profileOwner.id, {
        privacyFlags: {
          searchVisibility: true,
          profileVisibility: ProfileVisibility.FOLLOWERS_ONLY,
          contactVisibility: ProfileVisibility.FOLLOWERS_ONLY
        }
      }, 'mock-auth-token');
      
      // Create a follower
      const follower = await profileService.createProfile(
        'user-2',
        'janedoe',
        'Jane Doe',
        'Designer'
      );
      
      // Follow the profile owner
      await profileService.followUser('user-2', 'user-1');
      
      // Get profile as follower
      const retrievedProfile = await profileService.getProfileByIdWithPrivacy(profileOwner.id, 'user-2');
      
      expect(retrievedProfile).toBeDefined();
      expect(retrievedProfile?.id).toBe(profileOwner.id);
    });

    it('should return null for followers-only visibility when not following', async () => {
      // Create a profile with followers-only visibility
      const profileOwner = await profileService.createProfile(
        'user-1',
        'johndoe',
        'John Doe',
        'Software engineer'
      );
      
      // Update privacy to followers-only
      await profileService.updateProfileWithAuth(profileOwner.id, {
        privacyFlags: {
          searchVisibility: true,
          profileVisibility: ProfileVisibility.FOLLOWERS_ONLY,
          contactVisibility: ProfileVisibility.FOLLOWERS_ONLY
        }
      }, 'mock-auth-token');
      
      // Create a non-follower
      const nonFollower = await profileService.createProfile(
        'user-2',
        'janedoe',
        'Jane Doe',
        'Designer'
      );
      
      // Get profile as non-follower
      const retrievedProfile = await profileService.getProfileByIdWithPrivacy(profileOwner.id, 'user-2');
      
      expect(retrievedProfile).toBeNull();
    });

    it('should return null when blocked by profile owner', async () => {
      // Create a profile
      const profileOwner = await profileService.createProfile(
        'user-1',
        'johndoe',
        'John Doe',
        'Software engineer'
      );
      
      // Update privacy to public
      await profileService.updateProfileWithAuth(profileOwner.id, {
        privacyFlags: {
          searchVisibility: true,
          profileVisibility: ProfileVisibility.PUBLIC,
          contactVisibility: ProfileVisibility.FOLLOWERS_ONLY
        }
      }, 'mock-auth-token');
      
      // Create a user who will be blocked
      const blockedUser = await profileService.createProfile(
        'user-2',
        'janedoe',
        'Jane Doe',
        'Designer'
      );
      
      // Block the user
      await profileService.blockUser('user-1', 'user-2');
      
      // Get profile as blocked user
      const retrievedProfile = await profileService.getProfileByIdWithPrivacy(profileOwner.id, 'user-2');
      
      expect(retrievedProfile).toBeNull();
    });

    it('should return null for non-existent profile', async () => {
      const retrievedProfile = await profileService.getProfileByIdWithPrivacy('non-existent-id', 'user-1');
      
      expect(retrievedProfile).toBeNull();
    });
  });
});