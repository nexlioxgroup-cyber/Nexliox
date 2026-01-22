import { FastifyInstance } from 'fastify';
import { describe, it, expect, beforeAll, afterAll, beforeEach } from '@jest/globals';
import { buildApp } from '../../src/main';
import { CampaignType, BillingType, CampaignStatus } from '../../src/domain/models/Campaign';

describe('Campaign API Integration Tests', () => {
  let app: FastifyInstance;
  let testAdvertiserId: string;
  let testCampaignId: string;

  beforeAll(async () => {
    app = await buildApp();
    await app.ready();
    testAdvertiserId = 'test-advertiser-' + Date.now();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /campaigns', () => {
    it('should create a new campaign successfully', async () => {
      const campaignData = {
        advertiserId: testAdvertiserId,
        name: 'Test Campaign',
        type: CampaignType.DISPLAY,
        budget: 1000,
        billingType: BillingType.CPM,
        bidAmount: 5.0,
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        targeting: {
          locations: ['US', 'CA'],
          interests: ['technology', 'gaming']
        }
      };

      const response = await app.inject({
        method: 'POST',
        url: '/campaigns',
        payload: campaignData,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        }
      });

      expect(response.statusCode).toBe(201);
      const body = JSON.parse(response.payload);
      expect(body.campaign).toBeDefined();
      expect(body.campaign.name).toBe(campaignData.name);
      expect(body.campaign.budget).toBe(campaignData.budget);
      testCampaignId = body.campaign.id;
    });

    it('should return 400 for invalid campaign data', async () => {
      const invalidData = {
        advertiserId: testAdvertiserId,
        // Missing required fields
      };

      const response = await app.inject({
        method: 'POST',
        url: '/campaigns',
        payload: invalidData,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        }
      });

      expect(response.statusCode).toBe(400);
    });

    it('should reject campaign with negative budget', async () => {
      const campaignData = {
        advertiserId: testAdvertiserId,
        name: 'Invalid Budget Campaign',
        type: CampaignType.DISPLAY,
        budget: -100,
        billingType: BillingType.CPM,
        bidAmount: 5.0,
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      };

      const response = await app.inject({
        method: 'POST',
        url: '/campaigns',
        payload: campaignData,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        }
      });

      expect(response.statusCode).toBe(400);
    });
  });

  describe('GET /campaigns/:id', () => {
    it('should retrieve an existing campaign', async () => {
      const response = await app.inject({
        method: 'GET',
        url: `/campaigns/${testCampaignId}`,
        headers: {
          'Authorization': 'Bearer test-token'
        }
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.payload);
      expect(body.campaign).toBeDefined();
      expect(body.campaign.id).toBe(testCampaignId);
    });

    it('should return 404 for non-existent campaign', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/campaigns/non-existent-id',
        headers: {
          'Authorization': 'Bearer test-token'
        }
      });

      expect(response.statusCode).toBe(404);
    });
  });

  describe('GET /campaigns', () => {
    it('should retrieve campaigns by advertiser ID', async () => {
      const response = await app.inject({
        method: 'GET',
        url: `/campaigns?advertiserId=${testAdvertiserId}`,
        headers: {
          'Authorization': 'Bearer test-token'
        }
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.payload);
      expect(body.campaigns).toBeDefined();
      expect(Array.isArray(body.campaigns)).toBe(true);
    });
  });

  describe('PATCH /campaigns/:id', () => {
    it('should update campaign successfully', async () => {
      const updateData = {
        name: 'Updated Campaign Name',
        status: CampaignStatus.PAUSED,
        budget: 2000
      };

      const response = await app.inject({
        method: 'PATCH',
        url: `/campaigns/${testCampaignId}`,
        payload: updateData,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        }
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.payload);
      expect(body.campaign.name).toBe(updateData.name);
      expect(body.campaign.budget).toBe(updateData.budget);
    });
  });

  describe('DELETE /campaigns/:id', () => {
    it('should delete campaign successfully', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: `/campaigns/${testCampaignId}`,
        headers: {
          'Authorization': 'Bearer test-token'
        }
      });

      expect(response.statusCode).toBe(204);
    });

    it('should return 404 when deleting already deleted campaign', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: `/campaigns/${testCampaignId}`,
        headers: {
          'Authorization': 'Bearer test-token'
        }
      });

      expect(response.statusCode).toBe(404);
    });
  });
});
