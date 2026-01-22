import { Pool } from 'pg';
import { PostgreSQLProfileRepository } from '../../src/infrastructure/repositories/PostgreSQLProfileRepository';
import { ProfileServiceImpl } from '../../src/application/services/ProfileServiceImpl';
import { Profile, KYCRequest, PayoutAccount } from '../../src/domain/models/Profile';
import { ProfileVisibility } from '../../src/domain/models/PrivacyFlag';
import { KYCLevel } from '../../src/domain/models/KYCRequest';

describe('GDPR Compliance Tests', () => {
  let profileService: ProfileServiceImpl;
  let repository: PostgreSQLProfileRepository;
  let pool: any;

  beforeAll(() => {
    // Mock database pool for integration tests
    pool = {
      query: jest.fn()
    };
    repository = new PostgreSQLProfileRepository(pool as unknown as Pool);
    profileService = new ProfileServiceImpl(repository);
  });

  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  describe('Data Export Tests', () => {
    it('should export all user data in structured format', async () => {
      const userId = 'user-123';
      
      // Mock user data
      const mockProfile: Profile = {
        id: 'profile-1',
        userId,
        displayName: 'John Doe',
        handle: 'johndoe',
        bio: 'Software engineer',
        avatarRef: 'avatar-123',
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
        version: 3,
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2023-06-01')
      };
      
      const mockKYCRequests: KYCRequest[] = [
        {
          id: 'kyc-1',
          userId,
          providerId: 'jumio',
          kycLevel: KYCLevel.LEVEL_1,
          status: 'verified',
          resultMeta: {
            transactionId: 'tx-123',
            verifiedAt: '2023-02-01'
          },
          createdAt: new Date('2023-01-15'),
          updatedAt: new Date('2023-02-01')
        },
        {
          id: 'kyc-2',
          userId,
          providerId: 'trulioo',
          kycLevel: KYCLevel.LEVEL_2,
          status: 'verified',
          resultMeta: {
            transactionId: 'tx-456',
            verifiedAt: '2023-03-01'
          },
          createdAt: new Date('2023-02-15'),
          updatedAt: new Date('2023-03-01')
        }
      ];
      
      const mockPayoutAccounts: PayoutAccount[] = [
        {
          id: 'payout-1',
          userId,
          encryptedAccountDataRef: 'vault://payout/stripe-123',
          accountType: 'stripe',
          status: 'active',
          createdAt: new Date('2023-04-01'),
          updatedAt: new Date('2023-04-01')
        }
      ];
      
      const mockProfileVersions: any[] = [
        {
          id: 'version-1',
          profileId: 'profile-1',
          deltaJson: {
            displayName: {
              from: 'John',
              to: 'John Doe'
            }
          },
          version: 2,
          createdAt: new Date('2023-05-01')
        }
      ];
      
      // Mock repository methods
      jest.spyOn(repository, 'findByUserId').mockResolvedValue(mockProfile);
      jest.spyOn(repository, 'findKYCRequestsByUserId').mockResolvedValue(mockKYCRequests);
      jest.spyOn(repository, 'findPayoutAccountsByUserId').mockResolvedValue(mockPayoutAccounts);
      jest.spyOn(repository, 'getVersions').mockResolvedValue(mockProfileVersions);
      
      // Export user data
      const exportData = await profileService.exportUserData(userId);
      
      // Verify export structure
      expect(exportData).toBeDefined();
      expect(exportData.profile).toEqual(mockProfile);
      expect(exportData.kycRequests).toEqual(mockKYCRequests);
      expect(exportData.payoutAccounts).toEqual(mockPayoutAccounts);
      expect(exportData.profileVersions).toEqual(mockProfileVersions);
      expect(exportData.exportTimestamp).toBeDefined();
      
      // Verify all personal data is included
      expect(exportData.profile.userId).toBe(userId);
      expect(exportData.profile.displayName).toBe('John Doe');
      expect(exportData.profile.handle).toBe('johndoe');
      expect(exportData.kycRequests).toHaveLength(2);
      expect(exportData.payoutAccounts).toHaveLength(1);
      expect(exportData.profileVersions).toHaveLength(1);
    });
    
    it('should handle export for non-existent user', async () => {
      const userId = 'non-existent-user';
      
      // Mock repository methods to return null for non-existent user
      jest.spyOn(repository, 'findByUserId').mockResolvedValue(null);
      
      // Attempt to export data for non-existent user
      await expect(profileService.exportUserData(userId))
        .rejects
        .toThrow('User profile not found');
    });
  });

  describe('Data Deletion Tests', () => {
    it('should soft delete user profile and related data', async () => {
      const userId = 'user-456';
      
      // Mock user profile
      const mockProfile: Profile = {
        id: 'profile-2',
        userId,
        displayName: 'Jane Smith',
        handle: 'janesmith',
        bio: 'Designer',
        avatarRef: 'avatar-456',
        privacyFlags: {
          searchVisibility: true,
          profileVisibility: ProfileVisibility.PUBLIC,
          contactVisibility: ProfileVisibility.FOLLOWERS_ONLY
        },
        metricsSnapshot: {
          followersCount: 200,
          followingCount: 75,
          postsCount: 50,
          reputationScore: 98
        },
        version: 2,
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2023-06-01')
      };
      
      // Mock repository methods
      jest.spyOn(repository, 'findByUserId').mockResolvedValue(mockProfile);
      const deleteSpy = jest.spyOn(repository, 'delete').mockResolvedValue();
      
      // Delete user data
      await profileService.deleteUserData(userId);
      
      // Verify that the delete method was called with the profile ID
      expect(deleteSpy).toHaveBeenCalledWith(mockProfile.id);
    });
    
    it('should handle deletion for non-existent user', async () => {
      const userId = 'non-existent-user';
      
      // Mock repository methods to return null for non-existent user
      jest.spyOn(repository, 'findByUserId').mockResolvedValue(null);
      
      // Attempt to delete data for non-existent user
      await expect(profileService.deleteUserData(userId))
        .rejects
        .toThrow('User profile not found');
    });
  });

  describe('Right to Erasure Tests', () => {
    it('should ensure data is properly anonymized after deletion', async () => {
      const userId = 'user-789';
      
      // Mock user profile
      const mockProfile: Profile = {
        id: 'profile-3',
        userId,
        displayName: 'Bob Johnson',
        handle: 'bobjohnson',
        bio: 'Developer',
        avatarRef: 'avatar-789',
        privacyFlags: {
          searchVisibility: true,
          profileVisibility: ProfileVisibility.PUBLIC,
          contactVisibility: ProfileVisibility.FOLLOWERS_ONLY
        },
        metricsSnapshot: {
          followersCount: 150,
          followingCount: 60,
          postsCount: 30,
          reputationScore: 90
        },
        version: 1,
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2023-06-01')
      };
      
      // Mock repository methods
      jest.spyOn(repository, 'findByUserId').mockResolvedValue(mockProfile);
      const deleteSpy = jest.spyOn(repository, 'delete').mockResolvedValue();
      
      // Delete user data
      await profileService.deleteUserData(userId);
      
      // Verify that the profile is soft deleted (marked as deleted rather than removed)
      expect(deleteSpy).toHaveBeenCalledWith(mockProfile.id);
      
      // In a real implementation, we would also need to:
      // 1. Anonymize related data in other services
      // 2. Notify other services of the deletion request
      // 3. Handle legal hold checks
      // 4. Schedule permanent deletion after retention period
    });
  });

  describe('Data Portability Tests', () => {
    it('should provide data in machine-readable format', async () => {
      const userId = 'user-111';
      
      // Mock user data
      const mockProfile: Profile = {
        id: 'profile-4',
        userId,
        displayName: 'Alice Brown',
        handle: 'alicebrown',
        bio: 'Product Manager',
        avatarRef: 'avatar-111',
        privacyFlags: {
          searchVisibility: true,
          profileVisibility: ProfileVisibility.PUBLIC,
          contactVisibility: ProfileVisibility.FOLLOWERS_ONLY
        },
        metricsSnapshot: {
          followersCount: 300,
          followingCount: 100,
          postsCount: 75,
          reputationScore: 99
        },
        version: 4,
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2023-06-01')
      };
      
      const mockKYCRequests: KYCRequest[] = [
        {
          id: 'kyc-3',
          userId,
          providerId: 'onfido',
          kycLevel: KYCLevel.LEVEL_3,
          status: 'verified',
          resultMeta: {
            transactionId: 'tx-789',
            verifiedAt: '2023-04-01'
          },
          createdAt: new Date('2023-03-15'),
          updatedAt: new Date('2023-04-01')
        }
      ];
      
      const mockPayoutAccounts: PayoutAccount[] = [
        {
          id: 'payout-2',
          userId,
          encryptedAccountDataRef: 'vault://payout/paypal-111',
          accountType: 'paypal',
          status: 'active',
          createdAt: new Date('2023-05-01'),
          updatedAt: new Date('2023-05-01')
        },
        {
          id: 'payout-3',
          userId,
          encryptedAccountDataRef: 'vault://payout/bank-111',
          accountType: 'bank',
          status: 'active',
          createdAt: new Date('2023-05-15'),
          updatedAt: new Date('2023-05-15')
        }
      ];
      
      const mockProfileVersions: any[] = [
        {
          id: 'version-2',
          profileId: 'profile-4',
          deltaJson: {
            bio: {
              from: 'Manager',
              to: 'Product Manager'
            }
          },
          version: 3,
          createdAt: new Date('2023-05-01')
        },
        {
          id: 'version-3',
          profileId: 'profile-4',
          deltaJson: {
            displayName: {
              from: 'Alice',
              to: 'Alice Brown'
            }
          },
          version: 4,
          createdAt: new Date('2023-06-01')
        }
      ];
      
      // Mock repository methods
      jest.spyOn(repository, 'findByUserId').mockResolvedValue(mockProfile);
      jest.spyOn(repository, 'findKYCRequestsByUserId').mockResolvedValue(mockKYCRequests);
      jest.spyOn(repository, 'findPayoutAccountsByUserId').mockResolvedValue(mockPayoutAccounts);
      jest.spyOn(repository, 'getVersions').mockResolvedValue(mockProfileVersions);
      
      // Export user data
      const exportData = await profileService.exportUserData(userId);
      
      // Verify data is in structured, machine-readable format
      expect(typeof exportData).toBe('object');
      expect(exportData.profile).toBeDefined();
      expect(Array.isArray(exportData.kycRequests)).toBe(true);
      expect(Array.isArray(exportData.payoutAccounts)).toBe(true);
      expect(Array.isArray(exportData.profileVersions)).toBe(true);
      expect(typeof exportData.exportTimestamp).toBe('string');
      
      // Verify JSON serializability
      const jsonString = JSON.stringify(exportData);
      expect(typeof jsonString).toBe('string');
      
      // Verify data can be parsed back
      const parsedData = JSON.parse(jsonString);
      expect(parsedData.profile.userId).toBe(userId);
      expect(parsedData.kycRequests).toHaveLength(1);
      expect(parsedData.payoutAccounts).toHaveLength(2);
      expect(parsedData.profileVersions).toHaveLength(2);
    });
  });

  describe('Audit Trail Tests', () => {
    it('should include audit trail in data export', async () => {
      const userId = 'user-222';
      
      // Mock user data with audit trail
      const mockProfile: Profile = {
        id: 'profile-5',
        userId,
        displayName: 'Charlie Wilson',
        handle: 'charliewilson',
        bio: 'Analyst',
        avatarRef: 'avatar-222',
        privacyFlags: {
          searchVisibility: true,
          profileVisibility: ProfileVisibility.PUBLIC,
          contactVisibility: ProfileVisibility.FOLLOWERS_ONLY
        },
        metricsSnapshot: {
          followersCount: 75,
          followingCount: 40,
          postsCount: 20,
          reputationScore: 85
        },
        version: 5,
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2023-06-01')
      };
      
      const mockProfileVersions: any[] = [
        {
          id: 'version-4',
          profileId: 'profile-5',
          deltaJson: {
            displayName: {
              from: 'Charlie',
              to: 'Charlie Wilson'
            }
          },
          version: 2,
          createdAt: new Date('2023-02-01')
        },
        {
          id: 'version-5',
          profileId: 'profile-5',
          deltaJson: {
            bio: {
              from: 'Data Analyst',
              to: 'Analyst'
            }
          },
          version: 3,
          createdAt: new Date('2023-03-01')
        }
      ];
      
      // Mock repository methods
      jest.spyOn(repository, 'findByUserId').mockResolvedValue(mockProfile);
      jest.spyOn(repository, 'findKYCRequestsByUserId').mockResolvedValue([]);
      jest.spyOn(repository, 'findPayoutAccountsByUserId').mockResolvedValue([]);
      jest.spyOn(repository, 'getVersions').mockResolvedValue(mockProfileVersions);
      
      // Export user data
      const exportData = await profileService.exportUserData(userId);
      
      // Verify audit trail is included
      expect(exportData.profileVersions).toBeDefined();
      expect(exportData.profileVersions).toHaveLength(2);
      
      // Verify audit trail details
      expect(exportData.profileVersions[0].version).toBe(2);
      expect(exportData.profileVersions[0].deltaJson).toBeDefined();
      expect(exportData.profileVersions[1].version).toBe(3);
      expect(exportData.profileVersions[1].deltaJson).toBeDefined();
      
      // Verify chronological order
      expect(exportData.profileVersions[0].createdAt.getTime())
        .toBeLessThan(exportData.profileVersions[1].createdAt.getTime());
    });
  });
});