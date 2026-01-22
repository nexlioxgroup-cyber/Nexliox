import { ProfileServiceImpl } from '../../src/application/services/ProfileServiceImpl';
import { Profile, KYCRequest, PayoutAccount } from '../../src/domain/models/Profile';
import { KYCLevel } from '../../src/domain/models/KYCRequest';
import { ProfileRepository } from '../../src/domain/repositories/ProfileRepository';
import { Following, Blocking, ProfileCompleteness, ReservedHandle, ProfileVersion } from '../../src/domain/models/Profile';

// Mock repository implementation
class MockProfileRepository implements ProfileRepository {
  private profiles: Profile[] = [];
  private kycRequests: KYCRequest[] = [];
  private payoutAccounts: PayoutAccount[] = [];
  private reservedHandles: Set<string> = new Set();
  private followings: Following[] = [];
  private blockings: Blocking[] = [];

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
    return {
      id: 'version-1',
      profileId: version.profileId,
      deltaJson: version.deltaJson,
      version: version.version,
      createdAt: new Date()
    };
  }

  async getVersions(profileId: string): Promise<ProfileVersion[]> {
    return [];
  }

  async createKYCRequest(request: Omit<KYCRequest, 'id' | 'createdAt' | 'updatedAt'>): Promise<KYCRequest> {
    const newRequest: KYCRequest = {
      id: 'kyc-1',
      userId: request.userId,
      providerId: request.providerId,
      kycLevel: request.kycLevel || KYCLevel.LEVEL_1,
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
      id: 'following-1',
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
      id: 'blocking-1',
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

describe('ProfileService', () => {
  let profileService: ProfileServiceImpl;
  let mockRepository: MockProfileRepository;

  beforeEach(() => {
    mockRepository = new MockProfileRepository();
    profileService = new ProfileServiceImpl(mockRepository);
  });

  describe('createProfile', () => {
    it('should create a profile with valid data', async () => {
      const profile = await profileService.createProfile(
        'user-1',
        'johndoe',
        'John Doe',
        'Software engineer'
      );

      expect(profile).toBeDefined();
      expect(profile.userId).toBe('user-1');
      expect(profile.handle).toBe('johndoe');
      expect(profile.displayName).toBe('John Doe');
      expect(profile.bio).toBe('Software engineer');
    });

    it('should throw an error for invalid handle', async () => {
      await expect(
        profileService.createProfile('user-1', 'ab', 'John Doe', 'Software engineer')
      ).rejects.toThrow('Handle must be between 3 and 30 characters');
    });
  });

  describe('updateProfile', () => {
    it('should update profile with valid data', async () => {
      // First create a profile
      const createdProfile = await profileService.createProfile(
        'user-1',
        'johndoe',
        'John Doe',
        'Software engineer'
      );

      // Then update it
      const updatedProfile = await profileService.updateProfile(createdProfile.id, {
        displayName: 'Jane Doe',
        bio: 'Senior Software engineer'
      });

      expect(updatedProfile.displayName).toBe('Jane Doe');
      expect(updatedProfile.bio).toBe('Senior Software engineer');
    });
  });

  describe('KYC Operations', () => {
    it('should submit a KYC request', async () => {
      // First create a profile
      const profile = await profileService.createProfile(
        'user-1',
        'johndoe',
        'John Doe',
        'Software engineer'
      );

      // Submit KYC request
      const kycRequest = await profileService.submitKYC('user-1', 'jumio');

      expect(kycRequest).toBeDefined();
      expect(kycRequest.userId).toBe('user-1');
      expect(kycRequest.providerId).toBe('jumio');
      expect(kycRequest.status).toBe('pending');
    });
  });

  describe('Payout Account Operations', () => {
    it('should add a payout account', async () => {
      // First create a profile
      await profileService.createProfile(
        'user-1',
        'johndoe',
        'John Doe',
        'Software engineer'
      );

      // Add payout account
      const payoutAccount = await profileService.addPayoutAccount(
        'user-1',
        'vault://payout/account123',
        'bank'
      );

      expect(payoutAccount).toBeDefined();
      expect(payoutAccount.userId).toBe('user-1');
      expect(payoutAccount.encryptedAccountDataRef).toBe('vault://payout/account123');
      expect(payoutAccount.accountType).toBe('bank');
      expect(payoutAccount.status).toBe('active');
    });

    it('should retrieve payout accounts by user ID', async () => {
      // First create a profile
      await profileService.createProfile(
        'user-1',
        'johndoe',
        'John Doe',
        'Software engineer'
      );

      // Add payout accounts
      await profileService.addPayoutAccount('user-1', 'vault://payout/account123', 'bank');
      await profileService.addPayoutAccount('user-1', 'vault://payout/account456', 'paypal');

      // Retrieve payout accounts
      const payoutAccounts = await profileService.getPayoutAccountsByUserId('user-1');

      expect(payoutAccounts).toHaveLength(2);
      expect(payoutAccounts[0].userId).toBe('user-1');
      expect(payoutAccounts[1].userId).toBe('user-1');
      expect(payoutAccounts[0].accountType).toBe('bank');
      expect(payoutAccounts[1].accountType).toBe('paypal');
    });
  });
});