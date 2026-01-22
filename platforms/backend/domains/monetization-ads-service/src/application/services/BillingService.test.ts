import { BillingServiceImpl } from './BillingServiceImpl';
import { ViewabilityServiceImpl } from './ViewabilityServiceImpl';
import { Campaign, BillingType, CampaignType, CampaignStatus, PacingStrategy } from '../../domain/models/Campaign';
import { Impression } from '../../domain/models/Impression';
import { AdPlacement, PlacementType } from '../../domain/models/AdPlacement';

describe('BillingServiceImpl', () => {
  let billingService: BillingServiceImpl;
  let viewabilityService: ViewabilityServiceImpl;

  beforeEach(() => {
    viewabilityService = new ViewabilityServiceImpl();
    billingService = new BillingServiceImpl(viewabilityService, {} as any, {} as any);
  });

  describe('calculateImpressionRevenue', () => {
    const campaign: Campaign = {
      id: 'campaign-1',
      advertiserId: 'advertiser-1',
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

    it('should calculate correct revenue for CPM billing type when impression is viewable', () => {
      const impression: Impression = {
        id: 'impression-1',
        auctionId: 'auction-1',
        campaignId: 'campaign-1',
        creativeId: 'creative-1',
        userId: 'user-1',
        adPlacementId: 'placement-1',
        viewabilityScore: 0.75,
        timeInView: 2,
        viewportWidth: 1920,
        viewportHeight: 1080,
        screenWidth: 1920,
        screenHeight: 1080,
        context: {
          pageUrl: 'https://example.com',
          referrer: 'https://google.com',
          userAgent: 'Mozilla/5.0',
          ipAddress: '192.168.1.1'
        },
        metadata: {},
        timestamp: new Date()
      };

      const adPlacement: AdPlacement = {
        id: 'placement-1',
        name: 'Test Placement',
        type: PlacementType.BANNER,
        width: 300,
        height: 250,
        minCpm: 1.0,
        floorPrice: 0.5,
        isOptInRequired: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const revenue = billingService.calculateImpressionRevenue(campaign, impression, adPlacement);
      // For CPM, revenue = (bidAmount / 1000) * 1 = (2.5 / 1000) * 1 = 0.0025
      expect(revenue).toBe(0.0025);
    });

    it('should return 0 revenue when impression is not viewable', () => {
      const impression: Impression = {
        id: 'impression-1',
        auctionId: 'auction-1',
        campaignId: 'campaign-1',
        creativeId: 'creative-1',
        userId: 'user-1',
        adPlacementId: 'placement-1',
        viewabilityScore: 0.3, // Below threshold
        timeInView: 2,
        viewportWidth: 100, // Small viewport to make ad not viewable
        viewportHeight: 100,
        screenWidth: 1920,
        screenHeight: 1080,
        context: {
          pageUrl: 'https://example.com',
          referrer: 'https://google.com',
          userAgent: 'Mozilla/5.0',
          ipAddress: '192.168.1.1'
        },
        metadata: {},
        timestamp: new Date()
      };

      const adPlacement: AdPlacement = {
        id: 'placement-1',
        name: 'Test Placement',
        type: PlacementType.BANNER,
        width: 300,
        height: 250,
        minCpm: 1.0,
        floorPrice: 0.5,
        isOptInRequired: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const revenue = billingService.calculateImpressionRevenue(campaign, impression, adPlacement);
      expect(revenue).toBe(0);
    });

    it('should calculate correct revenue for CPC billing type', () => {
      const cpcCampaign: Campaign = {
        id: 'campaign-2',
        advertiserId: 'advertiser-2',
        name: 'CPC Test Campaign',
        type: CampaignType.DISPLAY,
        status: CampaignStatus.ACTIVE,
        budget: 1000,
        budgetSpent: 150,
        billingType: BillingType.CPC,
        bidAmount: 0.5,
        startDate: new Date('2023-01-01'),
        endDate: new Date('2023-12-31'),
        targeting: {},
        creatives: ['creative-2'],
        pacingStrategy: PacingStrategy.EVENLY,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Mock the viewability service to return true for this test
      jest.spyOn(viewabilityService, 'isValidForBilling').mockReturnValue(true);

      const impression: Impression = {
        id: 'impression-2',
        auctionId: 'auction-2',
        campaignId: 'campaign-2',
        creativeId: 'creative-2',
        userId: 'user-2',
        adPlacementId: 'placement-2',
        viewabilityScore: 0.75,
        timeInView: 2,
        viewportWidth: 1920,
        viewportHeight: 1080,
        screenWidth: 1920,
        screenHeight: 1080,
        context: {
          pageUrl: 'https://example.com',
          referrer: 'https://google.com',
          userAgent: 'Mozilla/5.0',
          ipAddress: '192.168.1.1'
        },
        metadata: {},
        timestamp: new Date()
      };

      const adPlacement: AdPlacement = {
        id: 'placement-2',
        name: 'Test Placement 2',
        type: PlacementType.BANNER,
        width: 300,
        height: 250,
        minCpm: 1.0,
        floorPrice: 0.5,
        isOptInRequired: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const revenue = billingService.calculateImpressionRevenue(cpcCampaign, impression, adPlacement);
      // For CPC, impression revenue should be 0 (handled on clicks, not impressions)
      expect(revenue).toBe(0);
    });
  });

  describe('applyViewabilityFilter', () => {
    it('should filter impressions based on viewability', async () => {
      // Mock the viewability service
      jest.spyOn(viewabilityService, 'isValidForBilling')
        .mockImplementationOnce(() => true)  // First impression is viewable
        .mockImplementationOnce(() => false); // Second impression is not viewable

      const impressions: Impression[] = [
        {
          id: 'impression-1',
          auctionId: 'auction-1',
          campaignId: 'campaign-1',
          creativeId: 'creative-1',
          userId: 'user-1',
          adPlacementId: 'placement-1',
          viewabilityScore: 0.75,
          timeInView: 2,
          viewportWidth: 1920,
          viewportHeight: 1080,
          screenWidth: 1920,
          screenHeight: 1080,
          context: {
            pageUrl: 'https://example.com',
            referrer: 'https://google.com',
            userAgent: 'Mozilla/5.0',
            ipAddress: '192.168.1.1'
          },
          metadata: {},
          timestamp: new Date()
        },
        {
          id: 'impression-2',
          auctionId: 'auction-2',
          campaignId: 'campaign-2',
          creativeId: 'creative-2',
          userId: 'user-2',
          adPlacementId: 'placement-2',
          viewabilityScore: 0.3, // Below threshold
          timeInView: 2,
          viewportWidth: 1920,
          viewportHeight: 1080,
          screenWidth: 1920,
          screenHeight: 1080,
          context: {
            pageUrl: 'https://example.com',
            referrer: 'https://google.com',
            userAgent: 'Mozilla/5.0',
            ipAddress: '192.168.1.1'
          },
          metadata: {},
          timestamp: new Date()
        }
      ];

      const adPlacements = new Map<string, AdPlacement>();
      adPlacements.set('placement-1', {
        id: 'placement-1',
        name: 'Test Placement 1',
        type: PlacementType.BANNER,
        width: 300,
        height: 250,
        minCpm: 1.0,
        floorPrice: 0.5,
        isOptInRequired: false,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      adPlacements.set('placement-2', {
        id: 'placement-2',
        name: 'Test Placement 2',
        type: PlacementType.BANNER,
        width: 300,
        height: 250,
        minCpm: 1.0,
        floorPrice: 0.5,
        isOptInRequired: false,
        createdAt: new Date(),
        updatedAt: new Date()
      });

      const filteredImpressions = await billingService.applyViewabilityFilter(impressions, adPlacements);
      expect(filteredImpressions).toHaveLength(1);
      expect(filteredImpressions[0].id).toBe('impression-1');
    });
  });
});