import { Pool } from 'pg';
import { PostgreSQLCampaignRepository } from '../../../../src/infrastructure/repositories/PostgreSQLCampaignRepository';
import { Campaign, CampaignStatus, CampaignType, BillingType, PacingStrategy } from '../../../../src/domain/models/Campaign';

describe('PostgreSQLCampaignRepository', () => {
  let campaignRepository: PostgreSQLCampaignRepository;
  let mockDbPool: any;

  beforeEach(() => {
    mockDbPool = {
      query: jest.fn()
    };

    campaignRepository = new PostgreSQLCampaignRepository(mockDbPool as unknown as Pool);
  });

  describe('create', () => {
    it('should create a new campaign', async () => {
      const campaignData: Omit<Campaign, 'id' | 'budgetSpent' | 'createdAt' | 'updatedAt'> = {
        advertiserId: 'advertiser-id',
        name: 'Test Campaign',
        type: CampaignType.DISPLAY,
        status: CampaignStatus.DRAFT,
        budget: 1000,
        billingType: BillingType.CPM,
        bidAmount: 2.5,
        startDate: new Date('2023-01-01'),
        endDate: new Date('2023-12-31'),
        targeting: {},
        creatives: [],
        pacingStrategy: PacingStrategy.EVENLY
      };

      const expectedCampaign: Campaign = {
        id: 'campaign-id',
        advertiserId: 'advertiser-id',
        name: 'Test Campaign',
        type: CampaignType.DISPLAY,
        status: CampaignStatus.DRAFT,
        budget: 1000,
        budgetSpent: 0,
        billingType: BillingType.CPM,
        bidAmount: 2.5,
        startDate: new Date('2023-01-01'),
        endDate: new Date('2023-12-31'),
        targeting: {},
        creatives: [],
        pacingStrategy: PacingStrategy.EVENLY,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockDbPool.query.mockResolvedValue({ rows: [expectedCampaign] });

      const result = await campaignRepository.create(campaignData);

      expect(result).toEqual(expectedCampaign);
      expect(mockDbPool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO campaigns'),
        expect.arrayContaining([
          campaignData.advertiserId,
          campaignData.name,
          campaignData.type,
          campaignData.status,
          campaignData.budget,
          campaignData.billingType,
          campaignData.bidAmount,
          campaignData.startDate,
          campaignData.endDate,
          JSON.stringify(campaignData.targeting),
          campaignData.creatives,
          campaignData.pacingStrategy
        ])
      );
    });
  });

  describe('findById', () => {
    it('should return a campaign by id', async () => {
      const campaign: Campaign = {
        id: 'campaign-id',
        advertiserId: 'advertiser-id',
        name: 'Test Campaign',
        type: CampaignType.DISPLAY,
        status: CampaignStatus.ACTIVE,
        budget: 1000,
        budgetSpent: 100,
        billingType: BillingType.CPM,
        bidAmount: 2.5,
        startDate: new Date('2023-01-01'),
        endDate: new Date('2023-12-31'),
        targeting: {},
        creatives: ['creative-1'],
        pacingStrategy: PacingStrategy.EVENLY,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockDbPool.query.mockResolvedValue({ rows: [campaign] });

      const result = await campaignRepository.findById('campaign-123');

      expect(result).toEqual(campaign);
      expect(mockDbPool.query).toHaveBeenCalledWith(
        'SELECT * FROM campaigns WHERE id = $1',
        ['campaign-123']
      );
    });

    it('should return null if campaign is not found', async () => {
      mockDbPool.query.mockResolvedValue({ rows: [] });

      const result = await campaignRepository.findById('non-existent');

      expect(result).toBeNull();
      expect(mockDbPool.query).toHaveBeenCalledWith(
        'SELECT * FROM campaigns WHERE id = $1',
        ['non-existent']
      );
    });
  });

  describe('update', () => {
    it('should update a campaign', async () => {
      const updates = {
        name: 'Updated Campaign',
        status: CampaignStatus.PAUSED,
        budget: 2000,
        bidAmount: 3.0,
        targeting: { geo: ['US', 'CA'] },
        creatives: ['creative-1', 'creative-2']
      };

      const updatedCampaign: Campaign = {
        id: 'campaign-id',
        advertiserId: 'advertiser-id',
        name: 'Updated Campaign',
        type: CampaignType.DISPLAY,
        status: CampaignStatus.PAUSED,
        budget: 2000,
        budgetSpent: 150,
        billingType: BillingType.CPM,
        bidAmount: 3.0,
        startDate: new Date('2023-01-01'),
        endDate: new Date('2023-12-31'),
        targeting: { geo: ['US', 'CA'] },
        creatives: ['creative-1', 'creative-2'],
        pacingStrategy: PacingStrategy.EVENLY,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockDbPool.query.mockResolvedValue({ rows: [updatedCampaign] });

      const result = await campaignRepository.update('campaign-123', updates);

      expect(result).toEqual(updatedCampaign);
      expect(mockDbPool.query).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE campaigns'),
        expect.arrayContaining(['Updated Campaign', 'paused', 2000, 3.0, JSON.stringify({ geo: ['US', 'CA'] }), ['creative-1', 'creative-2'], 'campaign-123'])
      );
    });
  });
});