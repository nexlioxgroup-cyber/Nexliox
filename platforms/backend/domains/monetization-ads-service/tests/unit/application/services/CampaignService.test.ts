import { CampaignServiceImpl } from '../../../../src/application/services/CampaignServiceImpl';
import { Campaign, CampaignStatus, CampaignType, BillingType, PacingStrategy } from '../../../../src/domain/models/Campaign';

describe('CampaignServiceImpl', () => {
  let campaignService: CampaignServiceImpl;
  let mockCampaignRepository: any;

  beforeEach(() => {
    mockCampaignRepository = {
      create: jest.fn(),
      findById: jest.fn(),
      findByAdvertiserId: jest.fn(),
      findByStatus: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      updateBudgetSpent: jest.fn()
    };

    campaignService = new CampaignServiceImpl(mockCampaignRepository);
  });

  describe('createCampaign', () => {
    it('should create a new campaign with draft status', async () => {
      const campaignData = {
        advertiserId: 'advertiser-123',
        name: 'Test Campaign',
        type: CampaignType.DISPLAY,
        budget: 1000,
        billingType: BillingType.CPM,
        bidAmount: 2.5,
        startDate: new Date(),
        endDate: new Date(),
        targeting: { age: '18-35' },
        creatives: []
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

      mockCampaignRepository.create.mockResolvedValue(expectedCampaign);

      const result = await campaignService.createCampaign(
        campaignData.advertiserId,
        campaignData.name,
        campaignData.type,
        campaignData.budget,
        campaignData.billingType,
        campaignData.bidAmount,
        campaignData.startDate,
        campaignData.endDate,
        campaignData.targeting
      );

      expect(result).toEqual(expectedCampaign);
      expect(mockCampaignRepository.create).toHaveBeenCalledWith({
        advertiserId: 'advertiser-123',
        name: 'Test Campaign',
        type: CampaignType.DISPLAY,
        status: CampaignStatus.DRAFT,
        budget: 1000,
        billingType: BillingType.CPM,
        bidAmount: 2.5,
        startDate: expect.any(Date),
        endDate: expect.any(Date),
        targeting: { age: '18-35' },
        creatives: [],
        pacingStrategy: PacingStrategy.EVENLY
      });
    });
  });

  describe('getCampaignById', () => {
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

      mockCampaignRepository.findById.mockResolvedValue(campaign);

      const result = await campaignService.getCampaignById('campaign-123');

      expect(result).toEqual(campaign);
      expect(mockCampaignRepository.findById).toHaveBeenCalledWith('campaign-123');
    });

    it('should return null if campaign is not found', async () => {
      mockCampaignRepository.findById.mockResolvedValue(null);

      const result = await campaignService.getCampaignById('non-existent');

      expect(result).toBeNull();
      expect(mockCampaignRepository.findById).toHaveBeenCalledWith('non-existent');
    });
  });

  describe('pauseCampaign', () => {
    it('should update campaign status to paused', async () => {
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

      mockCampaignRepository.update.mockResolvedValue(updatedCampaign);

      const result = await campaignService.pauseCampaign('campaign-123');

      expect(result).toEqual(updatedCampaign);
      expect(mockCampaignRepository.update).toHaveBeenCalledWith('campaign-123', { status: CampaignStatus.PAUSED });
    });
  });
});