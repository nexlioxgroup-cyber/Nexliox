import { ProfileServiceImpl } from '../../src/application/services/ProfileServiceImpl';
import { Profile, ProfileVersion, KYCRequest, PayoutAccount, ReservedHandle, Following, Blocking, ProfileCompleteness } from '../../src/domain/models/Profile';
import { ProfileRepository } from '../../src/domain/repositories/ProfileRepository';
import { ProfileVisibility } from '../../src/domain/models/PrivacyFlag';
import { KYCLevel } from '../../src/domain/models/KYCRequest';
import { AuthService } from '../../src/application/services/AuthService';

// Mock AuthService implementation
class MockAuthService implements AuthService {
  async verifySensitiveOperationAuth(userId: string, authToken: string): Promise<boolean> {
    // For testing purposes, always return true
    return true;
  }
  
  async generateSensitiveOperationToken(userId: string): Promise<string> {
    return 'mock-auth-token';
  }
  
  async requestStepUpAuth(userId: string): Promise<string> {
    return 'mock-step-up-token';
  }
}

// Mock repository implementation for e2e test
class MockProfileRepository implements ProfileRepository {
  private profiles: Profile[] = [];
  private profileVersions: ProfileVersion[] = [];
  private kycRequests: KYCRequest[] = [];
  private payoutAccounts: PayoutAccount[] = [];
  private reservedHandles: ReservedHandle[] = [];
  private followings: Following[] = [];
  private blockings: Blocking[] = [];

  async create(profile: Omit<Profile, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>): Promise<Profile> {
    const newProfile: Profile = {
      id: `profile-${this.profiles.length + 1}`,
      userId: profile.userId,
      handle: profile.handle,
      displayName: profile.displayName,
      bio: profile.bio,
      avatarRef: profile.avatarRef,
      privacyFlags: profile.privacyFlags,
      metricsSnapshot: profile.metricsSnapshot,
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

  async update(id: string, updates: Partial<Profile>): Promise<Profile> {
    const profile = this.profiles.find(p => p.id === id);
    if (!profile) throw new Error('Profile not found');
    
    Object.assign(profile, updates);
    profile.updatedAt = new Date();
    // Don't increment version here since it's already set by the service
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

  async searchProfiles(query: string, limit?: number): Promise<Profile[]> {
    const filtered = this.profiles.filter(p => 
      p.displayName.toLowerCase().includes(query.toLowerCase()) ||
      p.handle.toLowerCase().includes(query.toLowerCase()) ||
      (p.bio && p.bio.toLowerCase().includes(query.toLowerCase()))
    );
    return limit ? filtered.slice(0, limit) : filtered;
  }

  async createVersion(version: Omit<ProfileVersion, 'id' | 'createdAt'>): Promise<ProfileVersion> {
    const newVersion: ProfileVersion = {
      id: `version-${this.profileVersions.length + 1}`,
      profileId: version.profileId,
      deltaJson: version.deltaJson,
      version: version.version,
      createdAt: new Date()
    };
    this.profileVersions.push(newVersion);
    return newVersion;
  }

  async getVersions(profileId: string): Promise<ProfileVersion[]> {
    return this.profileVersions.filter(v => v.profileId === profileId);
  }

  async createKYCRequest(request: Omit<KYCRequest, 'id' | 'createdAt' | 'updatedAt'>): Promise<KYCRequest> {
    const newRequest: KYCRequest = {
      id: `kyc-${this.kycRequests.length + 1}`,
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
      id: `payout-${this.payoutAccounts.length + 1}`,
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
    const newHandle: ReservedHandle = {
      id: `reserved-${this.reservedHandles.length + 1}`,
      handle: handle.handle,
      reservedByAdmin: handle.reservedByAdmin,
      reservedUntil: handle.reservedUntil,
      createdAt: new Date()
    };
    this.reservedHandles.push(newHandle);
    return newHandle;
  }

  async findReservedHandle(handle: string): Promise<ReservedHandle | null> {
    return this.reservedHandles.find(h => h.handle === handle) || null;
  }

  async isHandleReserved(handle: string): Promise<boolean> {
    const reservedHandle = this.reservedHandles.find(h => h.handle === handle);
    if (!reservedHandle) return false;
    
    // Check if reservation has expired
    if (reservedHandle.reservedUntil && reservedHandle.reservedUntil < new Date()) {
      return false;
    }
    
    return true;
  }

  async releaseReservedHandle(handle: string): Promise<void> {
    const index = this.reservedHandles.findIndex(h => h.handle === handle);
    if (index !== -1) {
      this.reservedHandles.splice(index, 1);
    }
  }

  async followUser(followerId: string, followingId: string): Promise<Following> {
    // Check if already following
    const existing = this.followings.find(f => 
      f.followerId === followerId && f.followingId === followingId
    );
    if (existing) {
      throw new Error('Already following this user');
    }
    
    // Check if trying to follow self
    if (followerId === followingId) {
      throw new Error('Cannot follow yourself');
    }
    
    const newFollowing: Following = {
      id: `following-${this.followings.length + 1}`,
      followerId,
      followingId,
      createdAt: new Date()
    };
    
    this.followings.push(newFollowing);
    return newFollowing;
  }

  async unfollowUser(followerId: string, followingId: string): Promise<void> {
    const index = this.followings.findIndex(f => 
      f.followerId === followerId && f.followingId === followingId
    );
    if (index !== -1) {
      this.followings.splice(index, 1);
    }
  }

  async getFollowers(userId: string, limit?: number): Promise<Following[]> {
    const followers = this.followings.filter(f => f.followingId === userId);
    return limit ? followers.slice(0, limit) : followers;
  }

  async getFollowing(userId: string, limit?: number): Promise<Following[]> {
    const following = this.followings.filter(f => f.followerId === userId);
    return limit ? following.slice(0, limit) : following;
  }

  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    return this.followings.some(f => 
      f.followerId === followerId && f.followingId === followingId
    );
  }

  async blockUser(blockerId: string, blockedId: string): Promise<Blocking> {
    // Check if already blocking
    const existing = this.blockings.find(b => 
      b.blockerId === blockerId && b.blockedId === blockedId
    );
    if (existing) {
      throw new Error('Already blocking this user');
    }
    
    // Check if trying to block self
    if (blockerId === blockedId) {
      throw new Error('Cannot block yourself');
    }
    
    const newBlocking: Blocking = {
      id: `blocking-${this.blockings.length + 1}`,
      blockerId,
      blockedId,
      createdAt: new Date()
    };
    
    this.blockings.push(newBlocking);
    return newBlocking;
  }

  async unblockUser(blockerId: string, blockedId: string): Promise<void> {
    const index = this.blockings.findIndex(b => 
      b.blockerId === blockerId && b.blockedId === blockedId
    );
    if (index !== -1) {
      this.blockings.splice(index, 1);
    }
  }

  async getBlockedUsers(blockerId: string): Promise<Blocking[]> {
    return this.blockings.filter(b => b.blockerId === blockerId);
  }

  async isBlocked(blockerId: string, blockedId: string): Promise<boolean> {
    return this.blockings.some(b => 
      b.blockerId === blockerId && b.blockedId === blockedId
    );
  }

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

    return {
      profileId,
      completenessScore,
      missingFields,
      lastCalculated: new Date()
    };
  }

  async getProfileCompleteness(profileId: string): Promise<ProfileCompleteness | null> {
    // In a real implementation, this would retrieve from a database
    // For this mock, we'll just calculate it on the fly
    try {
      return await this.calculateProfileCompleteness(profileId);
    } catch (error) {
      return null;
    }
  }
}

describe('User Profile Service End-to-End Flow', () => {
  let profileService: ProfileServiceImpl;
  let mockProfileRepository: MockProfileRepository;

  beforeEach(() => {
    mockProfileRepository = new MockProfileRepository();
    profileService = new ProfileServiceImpl(mockProfileRepository);
    
    // Mock the AuthService to always validate authentication
    (profileService as any).authService = {
      verifySensitiveOperationAuth: jest.fn().mockResolvedValue(true)
    };
  });

  describe('Profile Management Flow', () => {
    it('should complete the full profile management flow', async () => {
      const userId = 'user-123';

      // Step 1: Create a profile
      const profile = await profileService.createProfile(
        userId,
        'johndoe',
        'John Doe',
        'Software engineer and creator'
      );

      expect(profile).toBeDefined();
      expect(profile.userId).toBe(userId);
      expect(profile.handle).toBe('johndoe');
      expect(profile.displayName).toBe('John Doe');

      // Step 2: Update profile
      const updatedProfile = await profileService.updateProfile(profile.id, {
        bio: 'Updated bio content',
        avatarRef: 's3://bucket/new-avatar.jpg'
      });

      expect(updatedProfile.bio).toBe('Updated bio content');
      expect(updatedProfile.avatarRef).toBe('s3://bucket/new-avatar.jpg');

      // Step 3: Retrieve profile by ID
      const retrievedProfile = await profileService.getProfileById(profile.id);
      expect(retrievedProfile).toBeDefined();
      expect(retrievedProfile?.id).toBe(profile.id);

      // Step 4: Retrieve profile by user ID
      const userProfile = await profileService.getProfileByUserId(userId);
      expect(userProfile).toBeDefined();
      expect(userProfile?.userId).toBe(userId);

      // Step 5: Retrieve profile by handle
      const handleProfile = await profileService.getProfileByHandle('johndoe');
      expect(handleProfile).toBeDefined();
      expect(handleProfile?.handle).toBe('johndoe');

      // Step 6: Search profiles
      const searchResults = await profileService.searchProfiles('John');
      expect(searchResults.length).toBeGreaterThan(0);
      expect(searchResults[0].displayName).toContain('John');

      // Step 7: Submit KYC request
      const kycRequest = await profileService.submitKYC(userId, 'jumio');
      expect(kycRequest).toBeDefined();
      expect(kycRequest.userId).toBe(userId);
      expect(kycRequest.providerId).toBe('jumio');
      expect(kycRequest.status).toBe('pending');

      // Step 8: Add payout account
      const payoutAccount = await profileService.addPayoutAccount(userId, 'vault://payout/account123', 'bank');
      expect(payoutAccount).toBeDefined();
      expect(payoutAccount.userId).toBe(userId);
      expect(payoutAccount.encryptedAccountDataRef).toBe('vault://payout/account123');
      expect(payoutAccount.accountType).toBe('bank');
      expect(payoutAccount.status).toBe('active');

      // Step 9: Get payout accounts
      const payoutAccounts = await profileService.getPayoutAccountsByUserId(userId);
      expect(payoutAccounts.length).toBe(1);
      expect(payoutAccounts[0].id).toBe(payoutAccount.id);

      // Step 10: Get profile completeness
      const completeness = await profileService.getProfileCompleteness(profile.id);
      expect(completeness).toBeDefined();
      expect(completeness?.profileId).toBe(profile.id);
      // Profile should be quite complete now
      expect(completeness?.completenessScore).toBeGreaterThan(50);

      // Step 11: Get audit log
      const auditLog = await profileService.getProfileAuditLog(profile.id);
      expect(Array.isArray(auditLog)).toBe(true);
      // Should have at least one version entry
      expect(auditLog.length).toBeGreaterThan(0);
    });
  });

  describe('Social Features Flow', () => {
    it('should handle following and blocking operations', async () => {
      const user1Id = 'user-1';
      const user2Id = 'user-2';

      // Create profiles for both users
      const profile1 = await profileService.createProfile(
        user1Id,
        'user1',
        'User One',
        'First test user'
      );

      const profile2 = await profileService.createProfile(
        user2Id,
        'user2',
        'User Two',
        'Second test user'
      );

      // User 1 follows User 2
      const following = await profileService.followUser(user1Id, user2Id);
      expect(following).toBeDefined();
      expect(following.followerId).toBe(user1Id);
      expect(following.followingId).toBe(user2Id);

      // Check if User 1 is following User 2
      const isFollowing = await profileService.isFollowing(user1Id, user2Id);
      expect(isFollowing).toBe(true);

      // Get followers for User 2
      const followers = await profileService.getFollowers(user2Id);
      expect(followers.length).toBe(1);
      expect(followers[0].followerId).toBe(user1Id);

      // Get following for User 1
      const followingList = await profileService.getFollowing(user1Id);
      expect(followingList.length).toBe(1);
      expect(followingList[0].followingId).toBe(user2Id);

      // User 1 blocks User 2
      const blocking = await profileService.blockUser(user1Id, user2Id);
      expect(blocking).toBeDefined();
      expect(blocking.blockerId).toBe(user1Id);
      expect(blocking.blockedId).toBe(user2Id);

      // Check if User 1 is blocking User 2
      const isBlocked = await profileService.isBlocked(user1Id, user2Id);
      expect(isBlocked).toBe(true);

      // Get blocked users for User 1
      const blockedUsers = await profileService.getBlockedUsers(user1Id);
      expect(blockedUsers.length).toBe(1);
      expect(blockedUsers[0].blockedId).toBe(user2Id);

      // User 1 unfollows User 2 (should work even though blocked)
      await profileService.unfollowUser(user1Id, user2Id);
      const isFollowingAfterUnfollow = await profileService.isFollowing(user1Id, user2Id);
      expect(isFollowingAfterUnfollow).toBe(false);

      // User 1 unblocks User 2
      await profileService.unblockUser(user1Id, user2Id);
      const isBlockedAfterUnblock = await profileService.isBlocked(user1Id, user2Id);
      expect(isBlockedAfterUnblock).toBe(false);
    });
  });

  describe('Privacy and Security Flow', () => {
    it('should handle privacy settings and data export', async () => {
      const userId = 'user-priv-123';

      // Create profile
      const profile = await profileService.createProfile(
        userId,
        'privateuser',
        'Private User',
        'User with privacy settings'
      );

      // Update privacy settings
      const updatedProfile = await profileService.updateProfileWithAuth(profile.id, {
        privacyFlags: {
          searchVisibility: false,
          profileVisibility: ProfileVisibility.PRIVATE,
          contactVisibility: ProfileVisibility.PRIVATE
        }
      }, 'mock-auth-token');

      expect(updatedProfile.privacyFlags.searchVisibility).toBe(false);
      expect(updatedProfile.privacyFlags.profileVisibility).toBe(ProfileVisibility.PRIVATE);
      expect(updatedProfile.privacyFlags.contactVisibility).toBe(ProfileVisibility.PRIVATE);

      // Export user data
      const userData = await profileService.exportUserData(userId);
      expect(userData).toBeDefined();
      expect(userData.profile).toBeDefined();
      expect(userData.profile.userId).toBe(userId);
      expect(userData.kycRequests).toBeDefined();
      expect(userData.payoutAccounts).toBeDefined();
      expect(userData.profileVersions).toBeDefined();
      expect(userData.exportTimestamp).toBeDefined();
    });
  });
});