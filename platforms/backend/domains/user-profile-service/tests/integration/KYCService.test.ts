import { Pool, QueryResult } from 'pg';
import { ProfileServiceImpl } from '../../src/application/services/ProfileServiceImpl';
import { PostgreSQLProfileRepository } from '../../src/infrastructure/repositories/PostgreSQLProfileRepository';
import { KYCRequest, Profile } from '../../src/domain/models/Profile';
import { KYCLevel } from '../../src/domain/models/KYCRequest';
import { ProfileVisibility } from '../../src/domain/models/PrivacyFlag';

// Mock database pool
const mockDbPool = {
  query: jest.fn()
} as unknown as Pool;

describe('KYCService Integration', () => {
  let profileService: ProfileServiceImpl;
  let profileRepository: PostgreSQLProfileRepository;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();

    // Initialize repositories
    profileRepository = new PostgreSQLProfileRepository(mockDbPool);

    // Initialize profile service
    profileService = new ProfileServiceImpl(profileRepository);
  });

  describe('submitKYC', () => {
    it('should submit a KYC request successfully', async () => {
      const userId = 'user-1';
      const providerId = 'jumio';
      
      // Mock profile for validation
      const mockProfile: Profile = {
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
        updatedAt: new Date()
      };
      
      const mockKYCRequestRow = {
        id: 'kyc-1',
        user_id: userId,
        provider_id: providerId,
        kyc_level: KYCLevel.LEVEL_1,
        status: 'pending',
        result_meta: {},
        created_at: new Date(),
        updated_at: new Date(),
      };

      // Mock database responses
      const mockQueryResult1: QueryResult = { rows: [mockProfile], rowCount: 1, command: '', oid: 0, fields: [] }; // findByUserId
      const mockQueryResult2: QueryResult = { rows: [mockKYCRequestRow], rowCount: 1, command: '', oid: 0, fields: [] }; // createKYCRequest
      
      (mockDbPool.query as jest.Mock)
        .mockResolvedValueOnce(mockQueryResult1) // findByUserId
        .mockResolvedValueOnce(mockQueryResult2); // createKYCRequest

      const kycRequest = await profileService.submitKYC(userId, providerId);

      expect(kycRequest).toBeDefined();
      expect(kycRequest.userId).toBe(userId);
      expect(kycRequest.providerId).toBe(providerId);
      expect(kycRequest.status).toBe('pending');
    });

    it('should throw an error if profile is not found', async () => {
      const userId = 'non-existent-user';
      const providerId = 'jumio';

      // Mock database responses
      const mockQueryResult: QueryResult = { rows: [], rowCount: 0, command: '', oid: 0, fields: [] };
      (mockDbPool.query as jest.Mock).mockResolvedValueOnce(mockQueryResult); // findByUserId

      await expect(
        profileService.submitKYC(userId, providerId)
      ).rejects.toThrow('Profile not found');
    });
  });

  describe('getKYCRequestsByUserId', () => {
    it('should retrieve KYC requests for a user', async () => {
      const userId = 'user-1';
      
      const mockKYCRequestRows = [
        {
          id: 'kyc-1',
          user_id: userId,
          provider_id: 'jumio',
          kyc_level: KYCLevel.LEVEL_1,
          status: 'pending',
          result_meta: {},
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: 'kyc-2',
          user_id: userId,
          provider_id: 'trulioo',
          kyc_level: KYCLevel.LEVEL_2,
          status: 'verified',
          result_meta: { verifiedAt: new Date().toISOString() },
          created_at: new Date(),
          updated_at: new Date(),
        }
      ];

      // Mock database responses
      const mockQueryResult: QueryResult = { rows: mockKYCRequestRows, rowCount: 2, command: '', oid: 0, fields: [] };
      (mockDbPool.query as jest.Mock).mockResolvedValueOnce(mockQueryResult); // findKYCRequestsByUserId

      const kycRequests = await profileService.getKYCRequestsByUserId(userId);

      expect(kycRequests).toHaveLength(2);
      expect(kycRequests[0].userId).toBe(userId);
      expect(kycRequests[1].userId).toBe(userId);
      expect(kycRequests[1].status).toBe('verified');
    });

    it('should return empty array if no KYC requests exist', async () => {
      const userId = 'user-without-kyc';

      // Mock database responses
      const mockQueryResult: QueryResult = { rows: [], rowCount: 0, command: '', oid: 0, fields: [] };
      (mockDbPool.query as jest.Mock).mockResolvedValueOnce(mockQueryResult); // findKYCRequestsByUserId

      const kycRequests = await profileService.getKYCRequestsByUserId(userId);

      expect(kycRequests).toHaveLength(0);
    });
  });

  describe('updateKYCStatus', () => {
    it('should update a KYC request status', async () => {
      const kycRequestId = 'kyc-1';
      const status = 'verified';
      // Use a fixed timestamp to avoid millisecond differences
      const fixedTimestamp = new Date('2025-12-09T10:00:00.000Z');
      const resultMeta = { level: 'level_2', verifiedAt: fixedTimestamp.toISOString() };
      
      const mockKYCRequestRow1 = {
        id: kycRequestId,
        user_id: 'user-1',
        provider_id: 'jumio',
        kyc_level: KYCLevel.LEVEL_1,
        status: 'pending',
        result_meta: {},
        created_at: new Date(),
        updated_at: new Date(),
      };
      
      const updatedKYCRequestRow = {
        id: kycRequestId,
        user_id: 'user-1',
        provider_id: 'jumio',
        kyc_level: KYCLevel.LEVEL_2,
        status: 'verified',
        result_meta: { level: 'level_2', verifiedAt: fixedTimestamp.toISOString() },
        created_at: new Date(),
        updated_at: new Date(),
      };

      // Mock database responses
      const mockQueryResult1: QueryResult = { rows: [mockKYCRequestRow1], rowCount: 1, command: '', oid: 0, fields: [] };
      const mockQueryResult2: QueryResult = { rows: [updatedKYCRequestRow], rowCount: 1, command: '', oid: 0, fields: [] };
      (mockDbPool.query as jest.Mock)
        .mockResolvedValueOnce(mockQueryResult1) // findKYCRequestById
        .mockResolvedValueOnce(mockQueryResult2); // updateKYCRequest

      const kycRequest = await profileService.updateKYCStatus(kycRequestId, status, resultMeta);

      expect(kycRequest).toBeDefined();
      expect(kycRequest.id).toBe(kycRequestId);
      expect(kycRequest.status).toBe('verified');
      expect(kycRequest.resultMeta).toEqual(resultMeta);
    });

    it('should throw an error if KYC request is not found', async () => {
      const kycRequestId = 'non-existent-kyc';
      const status = 'verified';
      const resultMeta = {};

      // Mock database responses
      const mockQueryResult: QueryResult = { rows: [], rowCount: 0, command: '', oid: 0, fields: [] };
      (mockDbPool.query as jest.Mock).mockResolvedValueOnce(mockQueryResult); // findKYCRequestById

      await expect(
        profileService.updateKYCStatus(kycRequestId, status, resultMeta)
      ).rejects.toThrow('KYC request not found');
    });
  });
});