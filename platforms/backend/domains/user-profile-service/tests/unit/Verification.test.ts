import { ProfileServiceImpl } from '../../src/application/services/ProfileServiceImpl';
import { Profile, KYCRequest, PayoutAccount, ReservedHandle } from '../../src/domain/models/Profile';
import { KYCLevel } from '../../src/domain/models/KYCRequest';
import { ProfileRepository } from '../../src/domain/repositories/ProfileRepository';

// Mock repository implementation
class MockProfileRepository implements ProfileRepository {
  private profiles: Profile[] = [];
  private kycRequests: KYCRequest[] = [];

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

describe('Verification', () => {
  let profileService: ProfileServiceImpl;
  let mockRepository: MockProfileRepository;

  beforeEach(() => {
    mockRepository = new MockProfileRepository();
    profileService = new ProfileServiceImpl(mockRepository);
  });

  describe('getUserVerificationDetails', () => {
    it('should return basic verification details for user with no KYC', async () => {
      const userId = 'user-1';
      
      // Create a profile
      await profileService.createProfile(userId, 'johndoe', 'John Doe', 'Software engineer');
      
      const verificationDetails = await profileService.getUserVerificationDetails(userId);
      
      expect(verificationDetails).toBeDefined();
      expect(verificationDetails.isVerified).toBe(false);
      expect(verificationDetails.verificationLevel).toBe(KYCLevel.LEVEL_1);
      expect(verificationDetails.highestVerifiedLevel).toBe(KYCLevel.LEVEL_1);
      expect(verificationDetails.kycRequests).toHaveLength(0);
    });

    it('should return correct details for user with level 1 KYC', async () => {
      const userId = 'user-1';
      
      // Create a profile
      await profileService.createProfile(userId, 'johndoe', 'John Doe', 'Software engineer');
      
      // Submit and verify level 1 KYC
      const kycRequest = await profileService.submitKYC(userId, 'jumio', 'level_1');
      await profileService.updateKYCStatus(kycRequest.id, 'verified', {});
      
      const verificationDetails = await profileService.getUserVerificationDetails(userId);
      
      expect(verificationDetails).toBeDefined();
      expect(verificationDetails.isVerified).toBe(false); // Level 1 is not considered verified
      expect(verificationDetails.verificationLevel).toBe(KYCLevel.LEVEL_1);
      expect(verificationDetails.highestVerifiedLevel).toBe(KYCLevel.LEVEL_1);
      expect(verificationDetails.kycRequests).toHaveLength(1);
    });

    it('should return correct details for user with level 2 KYC', async () => {
      const userId = 'user-1';
      
      // Create a profile
      await profileService.createProfile(userId, 'johndoe', 'John Doe', 'Software engineer');
      
      // Submit and verify level 2 KYC
      const kycRequest = await profileService.submitKYC(userId, 'jumio', 'level_2');
      await profileService.updateKYCStatus(kycRequest.id, 'verified', {});
      
      const verificationDetails = await profileService.getUserVerificationDetails(userId);
      
      expect(verificationDetails).toBeDefined();
      expect(verificationDetails.isVerified).toBe(true); // Level 2 is considered verified
      expect(verificationDetails.verificationLevel).toBe(KYCLevel.LEVEL_2);
      expect(verificationDetails.highestVerifiedLevel).toBe(KYCLevel.LEVEL_2);
      expect(verificationDetails.kycRequests).toHaveLength(1);
    });

    it('should return correct details for user with level 3 KYC', async () => {
      const userId = 'user-1';
      
      // Create a profile
      await profileService.createProfile(userId, 'johndoe', 'John Doe', 'Software engineer');
      
      // Submit and verify level 3 KYC
      const kycRequest = await profileService.submitKYC(userId, 'jumio', 'level_3');
      await profileService.updateKYCStatus(kycRequest.id, 'verified', {});
      
      const verificationDetails = await profileService.getUserVerificationDetails(userId);
      
      expect(verificationDetails).toBeDefined();
      expect(verificationDetails.isVerified).toBe(true); // Level 3 is considered verified
      expect(verificationDetails.verificationLevel).toBe(KYCLevel.LEVEL_3);
      expect(verificationDetails.highestVerifiedLevel).toBe(KYCLevel.LEVEL_3);
      expect(verificationDetails.kycRequests).toHaveLength(1);
    });

    it('should return highest level when user has multiple KYC requests', async () => {
      const userId = 'user-1';
      
      // Create a profile
      await profileService.createProfile(userId, 'johndoe', 'John Doe', 'Software engineer');
      
      // Submit and verify level 1 KYC
      const kycRequest1 = await profileService.submitKYC(userId, 'jumio', 'level_1');
      await profileService.updateKYCStatus(kycRequest1.id, 'verified', {});
      
      // Submit and verify level 2 KYC
      const kycRequest2 = await profileService.submitKYC(userId, 'jumio', 'level_2');
      await profileService.updateKYCStatus(kycRequest2.id, 'verified', {});
      
      const verificationDetails = await profileService.getUserVerificationDetails(userId);
      
      expect(verificationDetails).toBeDefined();
      expect(verificationDetails.isVerified).toBe(true);
      expect(verificationDetails.verificationLevel).toBe(KYCLevel.LEVEL_2);
      expect(verificationDetails.highestVerifiedLevel).toBe(KYCLevel.LEVEL_2);
      expect(verificationDetails.kycRequests).toHaveLength(2);
    });

    it('should handle pending and rejected KYC requests correctly', async () => {
      const userId = 'user-1';
      
      // Create a profile
      await profileService.createProfile(userId, 'johndoe', 'John Doe', 'Software engineer');
      
      // Submit level 1 KYC (pending)
      await profileService.submitKYC(userId, 'jumio', 'level_1');
      
      // Submit and verify level 2 KYC
      const kycRequest2 = await profileService.submitKYC(userId, 'jumio', 'level_2');
      await profileService.updateKYCStatus(kycRequest2.id, 'verified', {});
      
      // Submit level 3 KYC (rejected)
      const kycRequest3 = await profileService.submitKYC(userId, 'jumio', 'level_3');
      await profileService.updateKYCStatus(kycRequest3.id, 'rejected', {});
      
      const verificationDetails = await profileService.getUserVerificationDetails(userId);
      
      expect(verificationDetails).toBeDefined();
      expect(verificationDetails.isVerified).toBe(true);
      expect(verificationDetails.verificationLevel).toBe(KYCLevel.LEVEL_2);
      expect(verificationDetails.highestVerifiedLevel).toBe(KYCLevel.LEVEL_2);
      expect(verificationDetails.kycRequests).toHaveLength(3);
    });
  });
});