import { AnalyticsServiceImpl } from './AnalyticsServiceImpl';
import { ClickHouseClient } from '../../infrastructure/services/ClickHouseClient';
import { Impression } from '../../domain/models/Impression';
import { Click } from '../../domain/models/Click';
import { Campaign } from '../../domain/models/Campaign';

// Mock the ClickHouseClient
const mockClickHouseClient = {
  insert: jest.fn(),
  query: jest.fn()
};

// Mock the CampaignRepository
const mockCampaignRepository = {
  findById: jest.fn(),
  findByAdvertiserId: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  findAllActive: jest.fn()
};

describe('AnalyticsServiceImpl', () => {
  let analyticsService: AnalyticsServiceImpl;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
    
    // Create a new instance of AnalyticsServiceImpl with mocked dependencies
    analyticsService = new AnalyticsServiceImpl(
      mockClickHouseClient as unknown as ClickHouseClient,
      mockCampaignRepository as any
    );
  });

  describe('exportAdEvents', () => {
    it('should export ad events to ClickHouse', async () => {
      const events = [
        {
          event_ts: new Date(),
          campaign_id: 'campaign-1',
          viewer_id_hash: 'hashed-viewer-1',
          event_type: 'impression' as const,
          metrics_json: '{"creative_id": "creative-1"}'
        }
      ];

      mockClickHouseClient.insert.mockResolvedValueOnce(undefined);

      await analyticsService.exportAdEvents(events);

      expect(mockClickHouseClient.insert).toHaveBeenCalledWith('ad_events', events);
    });

    it('should not call ClickHouse insert when no events are provided', async () => {
      await analyticsService.exportAdEvents([]);

      expect(mockClickHouseClient.insert).not.toHaveBeenCalled();
    });

    it('should throw an error when ClickHouse insert fails', async () => {
      const events = [
        {
          event_ts: new Date(),
          campaign_id: 'campaign-1',
          viewer_id_hash: 'hashed-viewer-1',
          event_type: 'impression' as const,
          metrics_json: '{"creative_id": "creative-1"}'
        }
      ];

      mockClickHouseClient.insert.mockRejectedValueOnce(new Error('ClickHouse error'));

      await expect(analyticsService.exportAdEvents(events)).rejects.toThrow('ClickHouse error');
    });
  });

  describe('exportPreAggregates', () => {
    it('should export pre-aggregates to ClickHouse', async () => {
      const aggregates = [
        {
          date: new Date(),
          campaign_id: 'campaign-1',
          daily_spend: 100.00,
          ctr: 0.02,
          fraud_rate: 0.01,
          revenue_by_day: 90.00
        }
      ];

      mockClickHouseClient.insert.mockResolvedValueOnce(undefined);

      await analyticsService.exportPreAggregates(aggregates);

      expect(mockClickHouseClient.insert).toHaveBeenCalledWith('pre_aggregates', aggregates);
    });

    it('should not call ClickHouse insert when no aggregates are provided', async () => {
      await analyticsService.exportPreAggregates([]);

      expect(mockClickHouseClient.insert).not.toHaveBeenCalled();
    });

    it('should throw an error when ClickHouse insert fails', async () => {
      const aggregates = [
        {
          date: new Date(),
          campaign_id: 'campaign-1',
          daily_spend: 100.00,
          ctr: 0.02,
          fraud_rate: 0.01,
          revenue_by_day: 90.00
        }
      ];

      mockClickHouseClient.insert.mockRejectedValueOnce(new Error('ClickHouse error'));

      await expect(analyticsService.exportPreAggregates(aggregates)).rejects.toThrow('ClickHouse error');
    });
  });

  describe('convertImpressionsToAdEvents', () => {
    it('should convert impressions to ad events', () => {
      const impressions: Impression[] = [
        {
          id: 'impression-1',
          auctionId: 'auction-1',
          campaignId: 'campaign-1',
          creativeId: 'creative-1',
          userId: 'user-1',
          adPlacementId: 'placement-1',
          viewabilityScore: 0.75,
          timeInView: 5,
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

      // Use reflection to access private method
      const convertImpressionsToAdEvents = (analyticsService as any).convertImpressionsToAdEvents.bind(analyticsService);
      const adEvents = convertImpressionsToAdEvents(impressions);

      expect(adEvents).toHaveLength(1);
      expect(adEvents[0].event_type).toBe('impression');
      expect(adEvents[0].campaign_id).toBe('campaign-1');
      expect(adEvents[0].viewer_id_hash).toBe('hashed_user-1');
      expect(adEvents[0].metrics_json).toContain('creative-1');
    });
  });

  describe('convertClicksToAdEvents', () => {
    it('should convert clicks to ad events', () => {
      const clicks: Click[] = [
        {
          id: 'click-1',
          impressionId: 'impression-1',
          auctionId: 'auction-1',
          campaignId: 'campaign-1',
          creativeId: 'creative-1',
          userId: 'user-1',
          adPlacementId: 'placement-1',
          context: {
            pageUrl: 'https://example.com',
            referrer: 'https://google.com',
            userAgent: 'Mozilla/5.0',
            ipAddress: '192.168.1.1'
          },
          coordinates: { x: 100, y: 50 },
          metadata: {},
          timestamp: new Date()
        }
      ];

      // Use reflection to access private method
      const convertClicksToAdEvents = (analyticsService as any).convertClicksToAdEvents.bind(analyticsService);
      const adEvents = convertClicksToAdEvents(clicks);

      expect(adEvents).toHaveLength(1);
      expect(adEvents[0].event_type).toBe('click');
      expect(adEvents[0].campaign_id).toBe('campaign-1');
      expect(adEvents[0].viewer_id_hash).toBe('hashed_user-1');
      expect(adEvents[0].metrics_json).toContain('impression-1');
    });
  });

  describe('hashViewerId', () => {
    it('should hash viewer ID', () => {
      // Use reflection to access private method
      const hashViewerId = (analyticsService as any).hashViewerId.bind(analyticsService);
      const hashed = hashViewerId('user-1');
      expect(hashed).toBe('hashed_user-1');
    });
  });
});