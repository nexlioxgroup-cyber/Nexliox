import { ProfileServiceImpl } from '../../src/application/services/ProfileServiceImpl';
import { Profile, KYCRequest, PayoutAccount, ReservedHandle } from '../../src/domain/models/Profile';
import { ProfileVisibility } from '../../src/domain/models/PrivacyFlag';
import { ProfileRepository } from '../../src/domain/repositories/ProfileRepository';

// Mock repository implementation
class MockProfileRepository implements ProfileRepository {
  private profiles: Profile[] = [
    {
      id: 'profile-1',
      userId: 'user-1',
      displayName: 'John User',
      handle: 'johndoe',
      bio: 'Software engineer',
      avatarRef: '',
      privacyFlags: {
        searchVisibility: true,
        profileVisibility: ProfileVisibility.PUBLIC,
        contactVisibility: ProfileVisibility.FOLLOWERS_ONLY
      },
      metricsSnapshot: {
        followersCount: 100,
        followingCount: 50,
        postsCount: 25,
        reputationScore: 95
      },
      version: 1,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: 'profile-2',
      userId: 'user-2',
      displayName: 'Jane User',
      handle: 'janesmith',
      bio: 'Product designer',
      avatarRef: '',
      privacyFlags: {
        searchVisibility: true,
        profileVisibility: ProfileVisibility.PUBLIC,
        contactVisibility: ProfileVisibility.FOLLOWERS_ONLY
      },
      metricsSnapshot: {
        followersCount: 75,
        followingCount: 30,
        postsCount: 15,
        reputationScore: 88
      },
      version: 1,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: 'profile-3',
      userId: 'user-3',
      displayName: 'Bob Johnson',
      handle: 'bobjohnson',
      bio: 'Marketing manager',
      avatarRef: '',
      privacyFlags: {
        searchVisibility: false, // This profile should not appear in search
        profileVisibility: ProfileVisibility.PUBLIC,
        contactVisibility: ProfileVisibility.FOLLOWERS_ONLY
      },
      metricsSnapshot: {
        followersCount: 50,
        followingCount: 40,
        postsCount: 10,
        reputationScore: 75
      },
      version: 1,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: 'profile-4',
      userId: 'user-4',
      displayName: 'User Smith',
      handle: 'bobsmith',
      bio: 'Data analyst',
      avatarRef: '',
      privacyFlags: {
        searchVisibility: true,
        profileVisibility: ProfileVisibility.PUBLIC,
        contactVisibility: ProfileVisibility.FOLLOWERS_ONLY
      },
      metricsSnapshot: {
        followersCount: 25,
        followingCount: 20,
        postsCount: 5,
        reputationScore: 65
      },
      version: 1,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];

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
    const results = this.profiles.filter(p => 
      (p.displayName.toLowerCase().includes(query.toLowerCase()) || 
       p.handle.toLowerCase().includes(query.toLowerCase())) &&
      p.privacyFlags.searchVisibility === true
    );
    
    // Sort results to ensure consistent ordering
    results.sort((a, b) => a.displayName.localeCompare(b.displayName));
    
    return limit ? results.slice(0, limit) : results;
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

describe('Search', () => {
  let profileService: ProfileServiceImpl;
  let mockRepository: MockProfileRepository;

  beforeEach(() => {
    mockRepository = new MockProfileRepository();
    profileService = new ProfileServiceImpl(mockRepository);
  });

  describe('searchProfiles', () => {
    it('should search profiles by display name', async () => {
      const results = await profileService.searchProfiles('bob');
      
      expect(results).toHaveLength(1);
      expect(results[0].displayName).toContain('User');
    });

    it('should search profiles by handle', async () => {
      const results = await profileService.searchProfiles('jane');
      
      expect(results).toHaveLength(1);
      expect(results[0].handle).toContain('jane');
    });

    it('should respect search visibility settings', async () => {
      const results = await profileService.searchProfiles('johnson');
      
      // Should not find the profile with searchVisibility: false
      expect(results).toHaveLength(0);
    });

    it('should limit search results', async () => {
      const results = await profileService.searchProfiles('user', 2);
      
      expect(results).toHaveLength(2);
    });

    it('should return empty array for no matches', async () => {
      const results = await profileService.searchProfiles('nonexistent');
      
      expect(results).toHaveLength(0);
    });

    it('should handle case insensitive search', async () => {
      const results = await profileService.searchProfiles('BOB');
      
      expect(results).toHaveLength(1);
    });
  });
});