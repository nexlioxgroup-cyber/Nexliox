import { FastifyInstance } from 'fastify';
import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import { buildApp } from '../../src/main';

describe('Auction API Integration Tests', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = await buildApp();
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /auctions/bid', () => {
    it('should process a bid request successfully', async () => {
      const bidRequest = {
        placementId: 'test-placement-001',
        userId: 'user-123',
        contextualData: {
          pageUrl: 'https://example.com/article',
          keywords: ['technology', 'AI'],
          deviceType: 'mobile'
        },
        floorPrice: 1.50
      };

      const response = await app.inject({
        method: 'POST',
        url: '/auctions/bid',
        payload: bidRequest,
        headers: {
          'Content-Type': 'application/json'
        }
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.payload);
      expect(body.winning_bid).toBeDefined();
      expect(body.creative_url).toBeDefined();
      expect(body.impression_id).toBeDefined();
    });

    it('should return no-bid when no eligible campaigns', async () => {
      const bidRequest = {
        placementId: 'no-match-placement',
        userId: 'user-123',
        contextualData: {
          pageUrl: 'https://example.com/blocked',
          keywords: ['adult'],
          deviceType: 'desktop'
        },
        floorPrice: 1000.00 // Very high floor price
      };

      const response = await app.inject({
        method: 'POST',
        url: '/auctions/bid',
        payload: bidRequest,
        headers: {
          'Content-Type': 'application/json'
        }
      });

      expect(response.statusCode).toBe(204);
    });

    it('should respect floor price in auction', async () => {
      const bidRequest = {
        placementId: 'test-placement-001',
        userId: 'user-123',
        contextualData: {},
        floorPrice: 10.00
      };

      const response = await app.inject({
        method: 'POST',
        url: '/auctions/bid',
        payload: bidRequest,
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (response.statusCode === 200) {
        const body = JSON.parse(response.payload);
        expect(body.winning_bid).toBeGreaterThanOrEqual(10.00);
      } else {
        expect(response.statusCode).toBe(204);
      }
    });
  });

  describe('GET /auctions/stats', () => {
    it('should return auction statistics', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/auctions/stats',
        headers: {
          'Authorization': 'Bearer admin-token'
        }
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.payload);
      expect(body.total_auctions).toBeDefined();
      expect(body.fill_rate).toBeDefined();
      expect(body.average_cpm).toBeDefined();
    });
  });
});

describe('Impression Tracking Integration Tests', () => {
  let app: FastifyInstance;
  let testImpressionId: string;

  beforeAll(async () => {
    app = await buildApp();
    await app.ready();
    testImpressionId = 'test-impression-' + Date.now();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /impressions', () => {
    it('should track an impression successfully', async () => {
      const impressionData = {
        impressionId: testImpressionId,
        campaignId: 'campaign-123',
        creativeId: 'creative-456',
        placementId: 'placement-789',
        userId: 'user-abc',
        timestamp: new Date().toISOString(),
        viewability: {
          viewable: true,
          viewTime: 2500,
          percentage: 100
        }
      };

      const response = await app.inject({
        method: 'POST',
        url: '/impressions',
        payload: impressionData,
        headers: {
          'Content-Type': 'application/json'
        }
      });

      expect(response.statusCode).toBe(201);
      const body = JSON.parse(response.payload);
      expect(body.success).toBe(true);
    });

    it('should reject duplicate impressions', async () => {
      const impressionData = {
        impressionId: testImpressionId, // Same ID as before
        campaignId: 'campaign-123',
        creativeId: 'creative-456',
        placementId: 'placement-789',
        userId: 'user-abc'
      };

      const response = await app.inject({
        method: 'POST',
        url: '/impressions',
        payload: impressionData,
        headers: {
          'Content-Type': 'application/json'
        }
      });

      expect(response.statusCode).toBe(409); // Conflict
    });
  });
});

describe('Click Tracking Integration Tests', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = await buildApp();
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /clicks', () => {
    it('should track a click successfully', async () => {
      const clickData = {
        impressionId: 'valid-impression-id',
        campaignId: 'campaign-123',
        creativeId: 'creative-456',
        userId: 'user-abc',
        clickUrl: 'https://advertiser.com/landing',
        timestamp: new Date().toISOString()
      };

      const response = await app.inject({
        method: 'POST',
        url: '/clicks',
        payload: clickData,
        headers: {
          'Content-Type': 'application/json'
        }
      });

      expect(response.statusCode).toBe(201);
      const body = JSON.parse(response.payload);
      expect(body.redirect_url).toBeDefined();
    });

    it('should detect and reject click fraud', async () => {
      const fraudulentClicks = [];
      
      // Simulate rapid clicking (fraud pattern)
      for (let i = 0; i < 10; i++) {
        fraudulentClicks.push(app.inject({
          method: 'POST',
          url: '/clicks',
          payload: {
            impressionId: `impression-${i}`,
            campaignId: 'campaign-123',
            creativeId: 'creative-456',
            userId: 'fraud-user',
            clickUrl: 'https://advertiser.com/landing'
          },
          headers: {
            'Content-Type': 'application/json',
            'X-Forwarded-For': '1.2.3.4'
          }
        }));
      }

      const responses = await Promise.all(fraudulentClicks);
      const blockedResponses = responses.filter(r => r.statusCode === 429);
      
      expect(blockedResponses.length).toBeGreaterThan(0);
    });
  });
});
