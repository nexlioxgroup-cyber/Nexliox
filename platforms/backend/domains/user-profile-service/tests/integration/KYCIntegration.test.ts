import { Pool } from 'pg';
import { PostgreSQLProfileRepository } from '../../src/infrastructure/repositories/PostgreSQLProfileRepository';
import { ProfileServiceImpl } from '../../src/application/services/ProfileServiceImpl';
import { KYCRequest } from '../../src/domain/models/Profile';
import { KYCLevel } from '../../src/domain/models/KYCRequest';
import { ProfileVisibility } from '../../src/domain/models/PrivacyFlag';

// Mock KYC provider responses
const mockKYCProviders = {
  jumio: {
    name: 'Jumio',
    verify: async (userId: string, data: any) => {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Simulate verification result
      return {
        status: 'verified',
        level: KYCLevel.LEVEL_2,
        resultMeta: {
          transactionId: 'jumio-tx-123',
          scanReference: 'scan-ref-456',
          verificationTime: new Date().toISOString()
        }
      };
    }
  },
  trulioo: {
    name: 'Trulioo',
    verify: async (userId: string, data: any) => {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 150));
      
      // Simulate verification result
      return {
        status: 'verified',
        level: KYCLevel.LEVEL_3,
        resultMeta: {
          transactionId: 'trulioo-tx-789',
          verificationTime: new Date().toISOString()
        }
      };
    }
  },
  onfido: {
    name: 'Onfido',
    verify: async (userId: string, data: any) => {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 120));
      
      // Simulate verification result
      return {
        status: 'verified',
        level: KYCLevel.LEVEL_3,
        resultMeta: {
          transactionId: 'onfido-tx-101',
          verificationTime: new Date().toISOString()
        }
      };
    }
  }
};

describe('KYC Integration Tests', () => {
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

  describe('Jumio Integration', () => {
    it('should submit KYC request to Jumio and update status', async () => {
      const userId = 'user-123';
      
      // Mock repository methods
      const mockKYCRequest: KYCRequest = {
        id: 'kyc-1',
        userId,
        providerId: 'jumio',
        kycLevel: KYCLevel.LEVEL_1,
        status: 'pending',
        resultMeta: {},
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const mockProfile = {
        id: 'profile-1',
        userId,
        handle: 'johndoe',
        displayName: 'John Doe',
        bio: 'Software Engineer',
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
      };
      
      jest.spyOn(repository, 'findByUserId').mockResolvedValue(mockProfile);
      jest.spyOn(repository, 'createKYCRequest').mockResolvedValue(mockKYCRequest);
      jest.spyOn(repository, 'findKYCRequestById').mockResolvedValue(mockKYCRequest);
      jest.spyOn(repository, 'updateKYCRequest').mockImplementation(async (id, updates) => {
        return {
          ...mockKYCRequest,
          ...updates,
          updatedAt: new Date()
        } as KYCRequest;
      });
      
      // Submit KYC request
      const kycRequest = await profileService.submitKYC(userId, 'jumio');
      
      expect(kycRequest).toBeDefined();
      expect(kycRequest.userId).toBe(userId);
      expect(kycRequest.providerId).toBe('jumio');
      expect(kycRequest.status).toBe('pending');
      
      // Simulate Jumio verification
      const verificationResult = await mockKYCProviders.jumio.verify(userId, {
        documentType: 'passport',
        countryCode: 'US'
      });
      
      // Update KYC status based on verification result
      const updatedRequest = await profileService.updateKYCStatus(
        kycRequest.id,
        verificationResult.status,
        verificationResult.resultMeta
      );
      
      expect(updatedRequest).toBeDefined();
      expect(updatedRequest.status).toBe('verified');
      expect(updatedRequest.resultMeta).toEqual(verificationResult.resultMeta);
    });
  });

  describe('Trulioo Integration', () => {
    it('should submit KYC request to Trulioo and update status', async () => {
      const userId = 'user-456';
      
      // Mock repository methods
      const mockKYCRequest: KYCRequest = {
        id: 'kyc-2',
        userId,
        providerId: 'trulioo',
        kycLevel: KYCLevel.LEVEL_1,
        status: 'pending',
        resultMeta: {},
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const mockProfile = {
        id: 'profile-2',
        userId,
        handle: 'janedoe',
        displayName: 'Jane Doe',
        bio: 'Product Manager',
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
      };
      
      jest.spyOn(repository, 'findByUserId').mockResolvedValue(mockProfile);
      jest.spyOn(repository, 'createKYCRequest').mockResolvedValue(mockKYCRequest);
      jest.spyOn(repository, 'findKYCRequestById').mockResolvedValue(mockKYCRequest);
      jest.spyOn(repository, 'updateKYCRequest').mockImplementation(async (id, updates) => {
        return {
          ...mockKYCRequest,
          ...updates,
          updatedAt: new Date()
        } as KYCRequest;
      });
      
      // Submit KYC request
      const kycRequest = await profileService.submitKYC(userId, 'trulioo');
      
      expect(kycRequest).toBeDefined();
      expect(kycRequest.userId).toBe(userId);
      expect(kycRequest.providerId).toBe('trulioo');
      expect(kycRequest.status).toBe('pending');
      
      // Simulate Trulioo verification
      const verificationResult = await mockKYCProviders.trulioo.verify(userId, {
        firstName: 'John',
        lastName: 'Doe',
        dateOfBirth: '1990-01-01',
        address: '123 Main St'
      });
      
      // Update KYC status based on verification result
      const updatedRequest = await profileService.updateKYCStatus(
        kycRequest.id,
        verificationResult.status,
        verificationResult.resultMeta
      );
      
      expect(updatedRequest).toBeDefined();
      expect(updatedRequest.status).toBe('verified');
      expect(updatedRequest.resultMeta).toEqual(verificationResult.resultMeta);
    });
  });

  describe('Onfido Integration', () => {
    it('should submit KYC request to Onfido and update status', async () => {
      const userId = 'user-789';
      
      // Mock repository methods
      const mockKYCRequest: KYCRequest = {
        id: 'kyc-3',
        userId,
        providerId: 'onfido',
        kycLevel: KYCLevel.LEVEL_1,
        status: 'pending',
        resultMeta: {},
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const mockProfile = {
        id: 'profile-3',
        userId,
        handle: 'mikedoe',
        displayName: 'Mike Doe',
        bio: 'Designer',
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
      };
      
      jest.spyOn(repository, 'findByUserId').mockResolvedValue(mockProfile);
      jest.spyOn(repository, 'createKYCRequest').mockResolvedValue(mockKYCRequest);
      jest.spyOn(repository, 'findKYCRequestById').mockResolvedValue(mockKYCRequest);
      jest.spyOn(repository, 'updateKYCRequest').mockImplementation(async (id, updates) => {
        return {
          ...mockKYCRequest,
          ...updates,
          updatedAt: new Date()
        } as KYCRequest;
      });
      
      // Submit KYC request
      const kycRequest = await profileService.submitKYC(userId, 'onfido');
      
      expect(kycRequest).toBeDefined();
      expect(kycRequest.userId).toBe(userId);
      expect(kycRequest.providerId).toBe('onfido');
      expect(kycRequest.status).toBe('pending');
      
      // Simulate Onfido verification
      const verificationResult = await mockKYCProviders.onfido.verify(userId, {
        documentType: 'driver_license',
        countryCode: 'GB'
      });
      
      // Update KYC status based on verification result
      const updatedRequest = await profileService.updateKYCStatus(
        kycRequest.id,
        verificationResult.status,
        verificationResult.resultMeta
      );
      
      expect(updatedRequest).toBeDefined();
      expect(updatedRequest.status).toBe('verified');
      expect(updatedRequest.resultMeta).toEqual(verificationResult.resultMeta);
    });
  });

  describe('KYC Level Progression', () => {
    it('should handle KYC level progression from level 1 to level 3', async () => {
      const userId = 'user-999';
      
      // Mock repository methods
      let mockKYCRequest: KYCRequest = {
        id: 'kyc-4',
        userId,
        providerId: 'jumio',
        kycLevel: KYCLevel.LEVEL_1,
        status: 'pending',
        resultMeta: {},
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const mockProfile = {
        id: 'profile-4',
        userId,
        handle: 'progressivedoe',
        displayName: 'Progressive Doe',
        bio: 'User testing KYC levels',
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
      };
      
      jest.spyOn(repository, 'findByUserId').mockResolvedValue(mockProfile);
      jest.spyOn(repository, 'createKYCRequest').mockImplementation(async (request) => {
        const newRequest = {
          ...mockKYCRequest,
          kycLevel: request.kycLevel
        };
        mockKYCRequest = newRequest;
        return newRequest;
      });
      jest.spyOn(repository, 'findKYCRequestById').mockImplementation(async (id) => {
        return mockKYCRequest;
      });
      jest.spyOn(repository, 'updateKYCRequest').mockImplementation(async (id, updates) => {
        mockKYCRequest = {
          ...mockKYCRequest,
          ...updates,
          updatedAt: new Date()
        };
        return mockKYCRequest;
      });
      
      // Submit initial KYC request at level 1
      const kycRequest1 = await profileService.submitKYC(userId, 'jumio', KYCLevel.LEVEL_1);
      
      expect(kycRequest1.kycLevel).toBe(KYCLevel.LEVEL_1);
      
      // Simulate level 1 verification
      const verificationResult1 = await mockKYCProviders.jumio.verify(userId, {
        documentType: 'passport'
      });
      
      const updatedRequest1 = await profileService.updateKYCStatus(
        kycRequest1.id,
        verificationResult1.status,
        verificationResult1.resultMeta
      );
      
      expect(updatedRequest1.status).toBe('verified');
      expect(updatedRequest1.kycLevel).toBe(KYCLevel.LEVEL_1);
      
      // Submit new KYC request at level 2
      const kycRequest2 = await profileService.submitKYC(userId, 'trulioo', KYCLevel.LEVEL_2);
      
      expect(kycRequest2.kycLevel).toBe(KYCLevel.LEVEL_2);
      
      // Simulate level 2 verification
      const verificationResult2 = await mockKYCProviders.trulioo.verify(userId, {
        firstName: 'John',
        lastName: 'Doe',
        dateOfBirth: '1990-01-01'
      });
      
      const updatedRequest2 = await profileService.updateKYCStatus(
        kycRequest2.id,
        verificationResult2.status,
        verificationResult2.resultMeta
      );
      
      expect(updatedRequest2.status).toBe('verified');
      expect(updatedRequest2.kycLevel).toBe(KYCLevel.LEVEL_2);
      
      // Submit new KYC request at level 3
      const kycRequest3 = await profileService.submitKYC(userId, 'onfido', KYCLevel.LEVEL_3);
      
      expect(kycRequest3.kycLevel).toBe(KYCLevel.LEVEL_3);
      
      // Simulate level 3 verification
      const verificationResult3 = await mockKYCProviders.onfido.verify(userId, {
        documentType: 'driver_license'
      });
      
      const updatedRequest3 = await profileService.updateKYCStatus(
        kycRequest3.id,
        verificationResult3.status,
        verificationResult3.resultMeta
      );
      
      expect(updatedRequest3.status).toBe('verified');
      expect(updatedRequest3.kycLevel).toBe(KYCLevel.LEVEL_3);
    });
  });

  describe('KYC Rejection Handling', () => {
    it('should handle rejected KYC requests', async () => {
      const userId = 'user-rejected';
      
      // Mock repository methods
      const mockKYCRequest: KYCRequest = {
        id: 'kyc-5',
        userId,
        providerId: 'jumio',
        kycLevel: KYCLevel.LEVEL_1,
        status: 'pending',
        resultMeta: {},
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const mockProfile = {
        id: 'profile-5',
        userId,
        handle: 'rejecteddoe',
        displayName: 'Rejected Doe',
        bio: 'User with rejected KYC',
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
      };
      
      jest.spyOn(repository, 'findByUserId').mockResolvedValue(mockProfile);
      jest.spyOn(repository, 'createKYCRequest').mockResolvedValue(mockKYCRequest);
      jest.spyOn(repository, 'findKYCRequestById').mockResolvedValue(mockKYCRequest);
      jest.spyOn(repository, 'updateKYCRequest').mockImplementation(async (id, updates) => {
        return {
          ...mockKYCRequest,
          ...updates,
          updatedAt: new Date()
        } as KYCRequest;
      });
      
      // Submit KYC request
      const kycRequest = await profileService.submitKYC(userId, 'jumio');
      
      expect(kycRequest).toBeDefined();
      expect(kycRequest.status).toBe('pending');
      
      // Simulate KYC rejection
      const rejectionResult = {
        status: 'rejected',
        resultMeta: {
          reason: 'Document not clear',
          rejectionTime: new Date().toISOString()
        }
      };
      
      // Update KYC status to rejected
      const updatedRequest = await profileService.updateKYCStatus(
        kycRequest.id,
        rejectionResult.status,
        rejectionResult.resultMeta
      );
      
      expect(updatedRequest).toBeDefined();
      expect(updatedRequest.status).toBe('rejected');
      expect(updatedRequest.resultMeta).toEqual(rejectionResult.resultMeta);
    });
  });
});