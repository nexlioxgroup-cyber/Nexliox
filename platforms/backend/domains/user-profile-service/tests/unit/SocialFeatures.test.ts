import { ProfileServiceImpl } from '../../src/application/services/ProfileServiceImpl';
import { Profile, KYCRequest, PayoutAccount, ReservedHandle, Following, Blocking, ProfileCompleteness } from '../../src/domain/models/Profile';
import { ProfileRepository } from '../../src/domain/repositories/ProfileRepository';

// Mock repository implementation
class MockProfileRepository implements ProfileRepository {
  private profiles: Profile[] = [];
  private kycRequests: KYCRequest[] = [];
  private payoutAccounts: PayoutAccount[] = [];
  private reservedHandles: Set<string> = new Set();
  private followings: Following[] = [];
  private blockings: Blocking[] = [];
  private profileCompleteness: ProfileCompleteness[] = [];

  async create(profile: Omit<Profile, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>): Promise<Profile> {
    const newProfile: Profile = {
      id: 'profile-1',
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
    const newRequest: KYCRequest = {
      id: 'kyc-1',
      userId: request.userId,
      providerId: request.providerId,
      kycLevel: request.kycLevel,
      status: request.status,
      resultMeta: request.resultMeta,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.kycRequests.push(newRequest);
    return newRequest;
  }

  async findKYCRequestById(id: string): Promise<KYCRequest | null> {
    return this.kycRequests.find(r => r.id === id) || null;
  }

  async findKYCRequestsByUserId(userId: string): Promise<KYCRequest[]> {
    return this.kycRequests.filter(r => r.userId === userId);
  }

  async updateKYCRequest(id: string, updates: Partial<KYCRequest>): Promise<KYCRequest> {
    const request = this.kycRequests.find(r => r.id === id);
    if (!request) throw new Error('KYC request not found');
    
    Object.assign(request, updates);
    request.updatedAt = new Date();
    return request;
  }

  async createPayoutAccount(account: Omit<PayoutAccount, 'id' | 'createdAt' | 'updatedAt'>): Promise<PayoutAccount> {
    const newAccount: PayoutAccount = {
      id: 'payout-1',
      userId: account.userId,
      encryptedAccountDataRef: account.encryptedAccountDataRef,
      accountType: account.accountType,
      status: account.status,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.payoutAccounts.push(newAccount);
    return newAccount;
  }

  async findPayoutAccountById(id: string): Promise<PayoutAccount | null> {
    return this.payoutAccounts.find(a => a.id === id) || null;
  }

  async findPayoutAccountsByUserId(userId: string): Promise<PayoutAccount[]> {
    return this.payoutAccounts.filter(a => a.userId === userId);
  }

  async updatePayoutAccount(id: string, updates: Partial<PayoutAccount>): Promise<PayoutAccount> {
    const account = this.payoutAccounts.find(a => a.id === id);
    if (!account) throw new Error('Payout account not found');
    
    Object.assign(account, updates);
    account.updatedAt = new Date();
    return account;
  }

  async deletePayoutAccount(id: string): Promise<void> {
    const index = this.payoutAccounts.findIndex(a => a.id === id);
    if (index !== -1) {
      this.payoutAccounts.splice(index, 1);
    }
  }

  async createReservedHandle(handle: Omit<ReservedHandle, 'id' | 'createdAt'>): Promise<ReservedHandle> {
    this.reservedHandles.add(handle.handle);
    return {
      id: 'reserved-1',
      handle: handle.handle,
      reservedByAdmin: handle.reservedByAdmin,
      reservedUntil: handle.reservedUntil,
      createdAt: new Date()
    };
  }

  async findReservedHandle(handle: string): Promise<ReservedHandle | null> {
    if (this.reservedHandles.has(handle)) {
      return {
        id: 'reserved-1',
        handle: handle,
        reservedByAdmin: false,
        createdAt: new Date()
      };
    }
    return null;
  }

  async isHandleReserved(handle: string): Promise<boolean> {
    return this.reservedHandles.has(handle);
  }

  async releaseReservedHandle(handle: string): Promise<void> {
    this.reservedHandles.delete(handle);
  }

  // Social operations
  async followUser(followerId: string, followingId: string): Promise<Following> {
    // Check if already following
    const existing = this.followings.find(f => f.followerId === followerId && f.followingId === followingId);
    if (existing) {
      throw new Error('Already following this user');
    }
    
    const following: Following = {
      id: `following-${this.followings.length + 1}`,
      followerId,
      followingId,
      createdAt: new Date()
    };
    
    this.followings.push(following);
    return following;
  }

  async unfollowUser(followerId: string, followingId: string): Promise<void> {
    const index = this.followings.findIndex(f => f.followerId === followerId && f.followingId === followingId);
    if (index !== -1) {
      this.followings.splice(index, 1);
    }
  }

  async getFollowers(userId: string, limit?: number): Promise<Following[]> {
    return this.followings.filter(f => f.followingId === userId).slice(0, limit || 50);
  }

  async getFollowing(userId: string, limit?: number): Promise<Following[]> {
    return this.followings.filter(f => f.followerId === userId).slice(0, limit || 50);
  }

  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    return this.followings.some(f => f.followerId === followerId && f.followingId === followingId);
  }

  // Blocking operations
  async blockUser(blockerId: string, blockedId: string): Promise<Blocking> {
    // Check if already blocking
    const existing = this.blockings.find(b => b.blockerId === blockerId && b.blockedId === blockedId);
    if (existing) {
      throw new Error('Already blocking this user');
    }
    
    const blocking: Blocking = {
      id: `blocking-${this.blockings.length + 1}`,
      blockerId,
      blockedId,
      createdAt: new Date()
    };
    
    this.blockings.push(blocking);
    return blocking;
  }

  async unblockUser(blockerId: string, blockedId: string): Promise<void> {
    const index = this.blockings.findIndex(b => b.blockerId === blockerId && b.blockedId === blockedId);
    if (index !== -1) {
      this.blockings.splice(index, 1);
    }
  }

  async getBlockedUsers(blockerId: string): Promise<Blocking[]> {
    return this.blockings.filter(b => b.blockerId === blockerId);
  }

  async isBlocked(blockerId: string, blockedId: string): Promise<boolean> {
    return this.blockings.some(b => b.blockerId === blockerId && b.blockedId === blockedId);
  }

  // Profile completeness operations
  async calculateProfileCompleteness(profileId: string): Promise<ProfileCompleteness> {
    const profile = this.profiles.find(p => p.id === profileId);
    if (!profile) {
      throw new Error('Profile not found');
    }

    const missingFields: string[] = [];
    let completenessScore = 100;

    // Check required fields
    if (!profile.displayName || profile.displayName.trim() === '') {
      missingFields.push('displayName');
      completenessScore -= 20;
    }

    if (!profile.handle || profile.handle.trim() === '') {
      missingFields.push('handle');
      completenessScore -= 20;
    }

    if (!profile.bio || profile.bio.trim() === '') {
      missingFields.push('bio');
      completenessScore -= 15;
    }

    if (!profile.avatarRef || profile.avatarRef.trim() === '') {
      missingFields.push('avatarRef');
      completenessScore -= 15;
    }

    // Check preferences
    if (!profile.preferences) {
      missingFields.push('preferences');
      completenessScore -= 10;
    }

    // Ensure score is between 0 and 100
    completenessScore = Math.max(0, Math.min(100, completenessScore));

    const profileCompleteness: ProfileCompleteness = {
      profileId,
      completenessScore,
      missingFields,
      lastCalculated: new Date()
    };

    // Save to mock storage
    const existingIndex = this.profileCompleteness.findIndex(pc => pc.profileId === profileId);
    if (existingIndex !== -1) {
      this.profileCompleteness[existingIndex] = profileCompleteness;
    } else {
      this.profileCompleteness.push(profileCompleteness);
    }

    return profileCompleteness;
  }

  async getProfileCompleteness(profileId: string): Promise<ProfileCompleteness | null> {
    const completeness = this.profileCompleteness.find(pc => pc.profileId === profileId);
    return completeness || null;
  }
}

describe('Social Features', () => {
  let profileService: ProfileServiceImpl;
  let mockRepository: MockProfileRepository;

  beforeEach(() => {
    mockRepository = new MockProfileRepository();
    profileService = new ProfileServiceImpl(mockRepository);
  });

  describe('followUser', () => {
    it('should follow a user successfully', async () => {
      const followerId = 'user-1';
      const followingId = 'user-2';
      
      const following = await profileService.followUser(followerId, followingId);
      
      expect(following).toBeDefined();
      expect(following.followerId).toBe(followerId);
      expect(following.followingId).toBe(followingId);
    });

    it('should throw error when trying to follow yourself', async () => {
      const userId = 'user-1';
      
      await expect(profileService.followUser(userId, userId))
        .rejects
        .toThrow('Cannot follow yourself');
    });

    it('should throw error when already following a user', async () => {
      const followerId = 'user-1';
      const followingId = 'user-2';
      
      // First follow
      await profileService.followUser(followerId, followingId);
      
      // Try to follow again
      await expect(profileService.followUser(followerId, followingId))
        .rejects
        .toThrow('Already following this user');
    });
  });

  describe('unfollowUser', () => {
    it('should unfollow a user successfully', async () => {
      const followerId = 'user-1';
      const followingId = 'user-2';
      
      // First follow
      await profileService.followUser(followerId, followingId);
      
      // Then unfollow
      await expect(profileService.unfollowUser(followerId, followingId))
        .resolves
        .toBeUndefined();
    });
  });

  describe('getFollowers', () => {
    it('should get followers of a user', async () => {
      const userId = 'user-1';
      const followerId1 = 'user-2';
      const followerId2 = 'user-3';
      
      // Create followers
      await profileService.followUser(followerId1, userId);
      await profileService.followUser(followerId2, userId);
      
      const followers = await profileService.getFollowers(userId);
      
      expect(followers).toHaveLength(2);
      expect(followers[0].followingId).toBe(userId);
      expect(followers[1].followingId).toBe(userId);
    });
  });

  describe('getFollowing', () => {
    it('should get users that a user is following', async () => {
      const userId = 'user-1';
      const followingId1 = 'user-2';
      const followingId2 = 'user-3';
      
      // Create following relationships
      await profileService.followUser(userId, followingId1);
      await profileService.followUser(userId, followingId2);
      
      const following = await profileService.getFollowing(userId);
      
      expect(following).toHaveLength(2);
      expect(following[0].followerId).toBe(userId);
      expect(following[1].followerId).toBe(userId);
    });
  });

  describe('isFollowing', () => {
    it('should return true when user is following another user', async () => {
      const followerId = 'user-1';
      const followingId = 'user-2';
      
      // Follow the user
      await profileService.followUser(followerId, followingId);
      
      const isFollowing = await profileService.isFollowing(followerId, followingId);
      
      expect(isFollowing).toBe(true);
    });

    it('should return false when user is not following another user', async () => {
      const followerId = 'user-1';
      const followingId = 'user-2';
      
      const isFollowing = await profileService.isFollowing(followerId, followingId);
      
      expect(isFollowing).toBe(false);
    });
  });

  describe('blockUser', () => {
    it('should block a user successfully', async () => {
      const blockerId = 'user-1';
      const blockedId = 'user-2';
      
      const blocking = await profileService.blockUser(blockerId, blockedId);
      
      expect(blocking).toBeDefined();
      expect(blocking.blockerId).toBe(blockerId);
      expect(blocking.blockedId).toBe(blockedId);
    });

    it('should throw error when trying to block yourself', async () => {
      const userId = 'user-1';
      
      await expect(profileService.blockUser(userId, userId))
        .rejects
        .toThrow('Cannot block yourself');
    });

    it('should throw error when already blocking a user', async () => {
      const blockerId = 'user-1';
      const blockedId = 'user-2';
      
      // First block
      await profileService.blockUser(blockerId, blockedId);
      
      // Try to block again
      await expect(profileService.blockUser(blockerId, blockedId))
        .rejects
        .toThrow('Already blocking this user');
    });
  });

  describe('unblockUser', () => {
    it('should unblock a user successfully', async () => {
      const blockerId = 'user-1';
      const blockedId = 'user-2';
      
      // First block
      await profileService.blockUser(blockerId, blockedId);
      
      // Then unblock
      await expect(profileService.unblockUser(blockerId, blockedId))
        .resolves
        .toBeUndefined();
    });
  });

  describe('getBlockedUsers', () => {
    it('should get users that a user has blocked', async () => {
      const blockerId = 'user-1';
      const blockedId1 = 'user-2';
      const blockedId2 = 'user-3';
      
      // Create blocking relationships
      await profileService.blockUser(blockerId, blockedId1);
      await profileService.blockUser(blockerId, blockedId2);
      
      const blockedUsers = await profileService.getBlockedUsers(blockerId);
      
      expect(blockedUsers).toHaveLength(2);
      expect(blockedUsers[0].blockerId).toBe(blockerId);
      expect(blockedUsers[1].blockerId).toBe(blockerId);
    });
  });

  describe('isBlocked', () => {
    it('should return true when user is blocked by another user', async () => {
      const blockerId = 'user-1';
      const blockedId = 'user-2';
      
      // Block the user
      await profileService.blockUser(blockerId, blockedId);
      
      const isBlocked = await profileService.isBlocked(blockerId, blockedId);
      
      expect(isBlocked).toBe(true);
    });

    it('should return false when user is not blocked by another user', async () => {
      const blockerId = 'user-1';
      const blockedId = 'user-2';
      
      const isBlocked = await profileService.isBlocked(blockerId, blockedId);
      
      expect(isBlocked).toBe(false);
    });
  });

  describe('Profile Completeness', () => {
    it('should calculate profile completeness correctly', async () => {
      // Create a complete profile
      const profile = await profileService.createProfile(
        'user-1',
        'johndoe',
        'John Doe',
        'Software engineer'
      );
      
      // Add avatar and preferences to make it more complete
      await profileService.updateProfile(profile.id, {
        avatarRef: 's3://bucket/avatar.jpg',
        preferences: {
          language: 'en',
          timezone: 'UTC',
          notificationSettings: {
            email: true,
            push: true,
            sms: false
          },
          theme: 'light'
        }
      });
      
      const completeness = await profileService.calculateProfileCompleteness(profile.id);
      
      expect(completeness).toBeDefined();
      expect(completeness.profileId).toBe(profile.id);
      expect(completeness.completenessScore).toBe(100);
      expect(completeness.missingFields).toHaveLength(0);
    });

    it('should calculate profile completeness with missing fields', async () => {
      // Create an incomplete profile
      const profile = await profileService.createProfile(
        'user-1',
        'johndoe',
        'John Doe',
        '' // Empty bio
      );
      
      const completeness = await profileService.calculateProfileCompleteness(profile.id);
      
      expect(completeness).toBeDefined();
      expect(completeness.profileId).toBe(profile.id);
      expect(completeness.completenessScore).toBeLessThan(100);
      expect(completeness.missingFields).toContain('bio');
      expect(completeness.missingFields).toContain('avatarRef');
      expect(completeness.missingFields).toContain('preferences');
    });

    it('should get stored profile completeness', async () => {
      // Create a profile
      const profile = await profileService.createProfile(
        'user-1',
        'johndoe',
        'John Doe',
        'Software engineer'
      );
      
      // Calculate completeness first
      await profileService.calculateProfileCompleteness(profile.id);
      
      // Then retrieve it
      const completeness = await profileService.getProfileCompleteness(profile.id);
      
      expect(completeness).toBeDefined();
      expect(completeness?.profileId).toBe(profile.id);
    });
  });
});