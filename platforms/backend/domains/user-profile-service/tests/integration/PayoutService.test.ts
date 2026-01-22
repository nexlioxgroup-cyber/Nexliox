import { Pool, QueryResult } from 'pg';
import { ProfileServiceImpl } from '../../src/application/services/ProfileServiceImpl';
import { PostgreSQLProfileRepository } from '../../src/infrastructure/repositories/PostgreSQLProfileRepository';
import { Profile, PayoutAccount } from '../../src/domain/models/Profile';

// Mock database pool
const mockDbPool = {
  query: jest.fn()
} as unknown as Pool;

describe('PayoutService Integration', () => {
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

  describe('addPayoutAccount', () => {
    it('should add a payout account successfully', async () => {
      const profileId = 'profile-1';
      const userId = 'user-1';
      
      const mockProfileRow = {
        id: profileId,
        user_id: userId,
        display_name: 'John Doe',
        handle: 'johndoe',
        bio: 'Software engineer',
        avatar_ref: 'avatar-ref-123',
        privacy_flags: {
          search_visibility: true,
          profile_visibility: 'public',
          contact_visibility: 'followers_only',
        },
        metrics_snapshot: {
          followers_count: 0,
          following_count: 0,
          posts_count: 0,
          reputation_score: 0,
        },
        preferences: {},
        version: 1,
        created_at: new Date(),
        updated_at: new Date(),
        deleted_at: null
      };

      const mockPayoutAccountRow = {
        id: 'payout-1',
        user_id: userId,
        encrypted_account_data_ref: 'vault://payout/account123',
        account_type: 'bank',
        status: 'active',
        created_at: new Date(),
        updated_at: new Date(),
      };

      // Mock database responses
      const mockQueryResult1: QueryResult = { rows: [mockProfileRow], rowCount: 1, command: '', oid: 0, fields: [] };
      const mockQueryResult2: QueryResult = { rows: [mockPayoutAccountRow], rowCount: 1, command: '', oid: 0, fields: [] };
      
      (mockDbPool.query as jest.Mock)
        .mockResolvedValueOnce(mockQueryResult1) // findByUserId
        .mockResolvedValueOnce(mockQueryResult2); // createPayoutAccount

      const payoutAccount = await profileService.addPayoutAccount(
        userId, 
        'vault://payout/account123', 
        'bank'
      );

      expect(payoutAccount).toBeDefined();
      expect(payoutAccount.userId).toBe(userId);
      expect(payoutAccount.encryptedAccountDataRef).toBe('vault://payout/account123');
      expect(payoutAccount.accountType).toBe('bank');
      expect(payoutAccount.status).toBe('active');
    });

    it('should throw an error if profile is not found', async () => {
      const userId = 'non-existent-user';

      // Mock database responses
      const mockQueryResult: QueryResult = { rows: [], rowCount: 0, command: '', oid: 0, fields: [] };
      (mockDbPool.query as jest.Mock).mockResolvedValueOnce(mockQueryResult); // findByUserId

      await expect(
        profileService.addPayoutAccount(
          userId, 
          'vault://payout/account123', 
          'bank'
        )
      ).rejects.toThrow('Profile not found');
    });
  });

  describe('getPayoutAccountsByUserId', () => {
    it('should retrieve payout accounts for a user', async () => {
      const userId = 'user-1';
      
      const mockPayoutAccountRows = [
        {
          id: 'payout-1',
          user_id: userId,
          encrypted_account_data_ref: 'vault://payout/account123',
          account_type: 'bank',
          status: 'active',
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: 'payout-2',
          user_id: userId,
          encrypted_account_data_ref: 'vault://payout/account456',
          account_type: 'paypal',
          status: 'active',
          created_at: new Date(),
          updated_at: new Date(),
        }
      ];

      // Mock database responses
      const mockQueryResult: QueryResult = { rows: mockPayoutAccountRows, rowCount: 2, command: '', oid: 0, fields: [] };
      (mockDbPool.query as jest.Mock).mockResolvedValueOnce(mockQueryResult); // findPayoutAccountsByUserId

      const payoutAccounts = await profileService.getPayoutAccountsByUserId(userId);

      expect(payoutAccounts).toHaveLength(2);
      expect(payoutAccounts[0].userId).toBe(userId);
      expect(payoutAccounts[1].userId).toBe(userId);
      expect(payoutAccounts[0].accountType).toBe('bank');
      expect(payoutAccounts[1].accountType).toBe('paypal');
    });

    it('should return empty array if no payout accounts exist', async () => {
      const userId = 'user-with-no-payouts';

      // Mock database responses
      const mockQueryResult: QueryResult = { rows: [], rowCount: 0, command: '', oid: 0, fields: [] };
      (mockDbPool.query as jest.Mock).mockResolvedValueOnce(mockQueryResult); // findPayoutAccountsByUserId

      const payoutAccounts = await profileService.getPayoutAccountsByUserId(userId);

      expect(payoutAccounts).toHaveLength(0);
    });
  });

  describe('updatePayoutAccount', () => {
    it('should update a payout account status', async () => {
      const payoutAccountId = 'payout-1';
      const updates = {
        status: 'suspended' as any
      };
      
      const updatedPayoutAccountRow = {
        id: payoutAccountId,
        user_id: 'user-1',
        encrypted_account_data_ref: 'vault://payout/account123',
        account_type: 'bank',
        status: 'suspended',
        created_at: new Date(),
        updated_at: new Date(),
      };

      // Mock database responses
      const mockQueryResult: QueryResult = { rows: [updatedPayoutAccountRow], rowCount: 1, command: '', oid: 0, fields: [] };
      (mockDbPool.query as jest.Mock).mockResolvedValueOnce(mockQueryResult); // updatePayoutAccount

      // Since updatePayoutAccount is not directly exposed in ProfileService, we'll test the repository directly
      const payoutAccount = await profileRepository.updatePayoutAccount(payoutAccountId, updates);

      expect(payoutAccount).toBeDefined();
      expect(payoutAccount.id).toBe(payoutAccountId);
      expect(payoutAccount.status).toBe('suspended');
    });

    it('should throw an error if payout account is not found', async () => {
      const payoutAccountId = 'non-existent-payout';
      const updates = {
        status: 'suspended' as any
      };

      // Mock database responses
      const mockQueryResult: QueryResult = { rows: [], rowCount: 0, command: '', oid: 0, fields: [] };
      (mockDbPool.query as jest.Mock).mockResolvedValueOnce(mockQueryResult); // updatePayoutAccount

      await expect(
        profileRepository.updatePayoutAccount(payoutAccountId, updates)
      ).rejects.toThrow('Payout account not found');
    });
  });
});