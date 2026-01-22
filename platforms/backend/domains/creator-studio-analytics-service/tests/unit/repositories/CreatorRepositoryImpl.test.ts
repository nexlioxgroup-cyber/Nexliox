import { CreatorRepositoryImpl } from '../../../src/infrastructure/repositories/CreatorRepositoryImpl';
import { CreatorTier, KYCStatus } from '../../../src/domain/models/Creator';
import DatabaseConnection from '../../../src/infrastructure/database/DatabaseConnection';

// Mock the database connection
jest.mock('../../../src/infrastructure/database/DatabaseConnection');

describe('CreatorRepositoryImpl', () => {
  let creatorRepository: CreatorRepositoryImpl;
  let mockDb: any;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
    
    // Create mock database
    mockDb = {
      query: jest.fn(),
      isConnectedToDatabase: jest.fn().mockReturnValue(true),
    };
    
    // Mock the DatabaseConnection.getInstance() to return our mock
    (DatabaseConnection.getInstance as jest.Mock).mockReturnValue(mockDb);
    
    creatorRepository = new CreatorRepositoryImpl();
  });

  describe('findById', () => {
    it('should return a creator when found', async () => {
      const mockRow = {
        id: '1',
        user_id: 'user1',
        tier: 'standard',
        kyc_status: 'verified',
        payout_ref: 'ref123',
        coins: 0,
        unlocked_features: [],
        settings: { theme: 'dark' },
        analytics_settings: {
          visionDeskEnabled: true,
          proLinkEnabled: true,
          pixoraEnabled: true,
          defaultViewRange: '7d',
        },
        created_at: new Date('2023-01-01'),
        updated_at: new Date('2023-01-02')
      };

      mockDb.query.mockResolvedValue({ rows: [mockRow] });

      const result = await creatorRepository.findById('1');

      expect(result).toEqual({
        id: '1',
        userId: 'user1',
        tier: 'standard',
        kycStatus: 'verified',
        payoutRef: 'ref123',
        coins: 0,
        unlockedFeatures: [],
        settings: { theme: 'dark' },
        analyticsSettings: {
          visionDeskEnabled: true,
          proLinkEnabled: true,
          pixoraEnabled: true,
          defaultViewRange: '7d',
        },
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2023-01-02')
      });
      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining('SELECT id, user_id, tier, kyc_status, payout_ref, coins, unlocked_features, settings, analytics_settings, created_at, updated_at'),
        ['1']
      );
    });

    it('should return null when creator not found', async () => {
      mockDb.query.mockResolvedValue({ rows: [] });

      const result = await creatorRepository.findById('1');

      expect(result).toBeNull();
    });
  });

  describe('findByUserId', () => {
    it('should return a creator when found by user ID', async () => {
      const mockRow = {
        id: '1',
        user_id: 'user1',
        tier: 'premium',
        kyc_status: 'pending',
        payout_ref: 'ref456',
        coins: 0,
        unlocked_features: [],
        settings: { notifications: true },
        analytics_settings: {
          visionDeskEnabled: true,
          proLinkEnabled: true,
          pixoraEnabled: true,
          defaultViewRange: '7d',
        },
        created_at: new Date('2023-01-01'),
        updated_at: new Date('2023-01-02')
      };

      mockDb.query.mockResolvedValue({ rows: [mockRow] });

      const result = await creatorRepository.findByUserId('user1');

      expect(result).toEqual({
        id: '1',
        userId: 'user1',
        tier: 'premium',
        kycStatus: 'pending',
        payoutRef: 'ref456',
        coins: 0,
        unlockedFeatures: [],
        settings: { notifications: true },
        analyticsSettings: {
          visionDeskEnabled: true,
          proLinkEnabled: true,
          pixoraEnabled: true,
          defaultViewRange: '7d',
        },
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2023-01-02')
      });
    });
  });

  describe('create', () => {
    it('should create a new creator', async () => {
      const mockRow = {
        id: '1',
        user_id: 'user1',
        tier: 'standard',
        kyc_status: 'not_submitted',
        payout_ref: '',
        coins: 0,
        unlocked_features: [],
        settings: {},
        analytics_settings: {
          visionDeskEnabled: true,
          proLinkEnabled: true,
          pixoraEnabled: true,
          defaultViewRange: '7d',
        },
        created_at: new Date('2023-01-01'),
        updated_at: new Date('2023-01-01')
      };

      mockDb.query.mockResolvedValue({ rows: [mockRow] });

      const creatorData = {
        userId: 'user1',
        tier: CreatorTier.STANDARD,
        kycStatus: KYCStatus.NOT_SUBMITTED,
        payoutRef: '',
        coins: 0,
        unlockedFeatures: [],
        settings: {},
        analyticsSettings: {
          visionDeskEnabled: true,
          proLinkEnabled: true,
          pixoraEnabled: true,
          defaultViewRange: '7d',
        },
      };

      const result = await creatorRepository.create(creatorData);

      expect(result).toEqual({
        id: '1',
        userId: 'user1',
        tier: 'standard',
        kycStatus: 'not_submitted',
        payoutRef: '',
        coins: 0,
        unlockedFeatures: [],
        settings: {},
        analyticsSettings: {
          visionDeskEnabled: true,
          proLinkEnabled: true,
          pixoraEnabled: true,
          defaultViewRange: '7d',
        },
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2023-01-01')
      });
      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO creators'),
        expect.arrayContaining(['user1', 'standard', 'not_submitted', '', 0, [], {}, expect.any(Object), expect.any(Date), expect.any(Date)])
      );
    });
  });

  describe('update', () => {
    it('should update a creator', async () => {
      const mockRow = {
        id: '1',
        user_id: 'user1',
        tier: 'premium',
        kyc_status: 'verified',
        payout_ref: 'new-ref',
        coins: 0,
        unlocked_features: [],
        settings: { theme: 'light' },
        analytics_settings: {
          visionDeskEnabled: true,
          proLinkEnabled: true,
          pixoraEnabled: true,
          defaultViewRange: '7d',
        },
        created_at: new Date('2023-01-01'),
        updated_at: new Date('2023-01-03')
      };

      mockDb.query.mockResolvedValue({ rows: [mockRow] });

      const updates = {
        tier: CreatorTier.PREMIUM,
        kycStatus: KYCStatus.VERIFIED,
        payoutRef: 'new-ref',
        coins: 100,
        unlockedFeatures: ['feature1'],
        settings: { theme: 'light' },
        analyticsSettings: {
          visionDeskEnabled: false,
          proLinkEnabled: true,
          pixoraEnabled: true,
          defaultViewRange: '30d',
        },
      };

      const result = await creatorRepository.update('1', updates);

      expect(result).toEqual({
        id: '1',
        userId: 'user1',
        tier: 'premium',
        kycStatus: 'verified',
        payoutRef: 'new-ref',
        coins: 0,
        unlockedFeatures: [],
        settings: { theme: 'light' },
        analyticsSettings: {
          visionDeskEnabled: true,
          proLinkEnabled: true,
          pixoraEnabled: true,
          defaultViewRange: '7d',
        },
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2023-01-03')
      });
    });

    it('should throw an error when creator not found', async () => {
      mockDb.query.mockResolvedValue({ rows: [] });

      const updates = { tier: CreatorTier.PREMIUM };

      await expect(creatorRepository.update('1', updates)).rejects.toThrow('Creator not found');
    });
  });

  describe('delete', () => {
    it('should delete a creator and return true', async () => {
      mockDb.query.mockResolvedValue({ rowCount: 1 });

      const result = await creatorRepository.delete('1');

      expect(result).toBe(true);
      expect(mockDb.query).toHaveBeenCalledWith(
        'DELETE FROM creators WHERE id = $1',
        ['1']
      );
    });

    it('should return false when creator not found', async () => {
      mockDb.query.mockResolvedValue({ rowCount: 0 });

      const result = await creatorRepository.delete('1');

      expect(result).toBe(false);
    });
  });
});