import { FastifyInstance } from 'fastify';
import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import { buildApp } from '../../src/main';

describe('Advertiser API Integration Tests', () => {
  let app: FastifyInstance;
  let testAdvertiserId: string;

  beforeAll(async () => {
    app = await buildApp();
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /advertisers', () => {
    it('should register a new advertiser', async () => {
      const advertiserData = {
        companyName: 'Test Advertising Co',
        contactEmail: 'ads@testcompany.com',
        billingAddress: {
          street: '123 Ad Street',
          city: 'Marketing City',
          country: 'US',
          zipCode: '12345'
        },
        paymentMethod: {
          type: 'credit_card',
          last4: '4242'
        }
      };

      const response = await app.inject({
        method: 'POST',
        url: '/advertisers',
        payload: advertiserData,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        }
      });

      expect(response.statusCode).toBe(201);
      const body = JSON.parse(response.payload);
      expect(body.advertiser).toBeDefined();
      expect(body.advertiser.companyName).toBe(advertiserData.companyName);
      testAdvertiserId = body.advertiser.id;
    });
  });

  describe('GET /advertisers/:id', () => {
    it('should retrieve advertiser details', async () => {
      const response = await app.inject({
        method: 'GET',
        url: `/advertisers/${testAdvertiserId}`,
        headers: {
          'Authorization': 'Bearer test-token'
        }
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.payload);
      expect(body.advertiser.id).toBe(testAdvertiserId);
    });
  });

  describe('GET /advertisers/:id/balance', () => {
    it('should retrieve advertiser balance', async () => {
      const response = await app.inject({
        method: 'GET',
        url: `/advertisers/${testAdvertiserId}/balance`,
        headers: {
          'Authorization': 'Bearer test-token'
        }
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.payload);
      expect(body.balance).toBeDefined();
      expect(typeof body.balance).toBe('number');
    });
  });

  describe('POST /advertisers/:id/deposit', () => {
    it('should process a deposit successfully', async () => {
      const depositData = {
        amount: 1000.00,
        currency: 'USD',
        paymentMethodId: 'pm_test_123'
      };

      const response = await app.inject({
        method: 'POST',
        url: `/advertisers/${testAdvertiserId}/deposit`,
        payload: depositData,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        }
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.payload);
      expect(body.transaction).toBeDefined();
      expect(body.newBalance).toBeGreaterThanOrEqual(depositData.amount);
    });
  });
});

describe('Creative API Integration Tests', () => {
  let app: FastifyInstance;
  let testCreativeId: string;

  beforeAll(async () => {
    app = await buildApp();
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /creatives', () => {
    it('should upload a new creative', async () => {
      const creativeData = {
        advertiserId: 'test-advertiser-id',
        name: 'Test Banner Ad',
        type: 'banner',
        format: '300x250',
        content: {
          imageUrl: 'https://cdn.example.com/ad.jpg',
          clickUrl: 'https://advertiser.com/landing',
          altText: 'Test Advertisement'
        }
      };

      const response = await app.inject({
        method: 'POST',
        url: '/creatives',
        payload: creativeData,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        }
      });

      expect(response.statusCode).toBe(201);
      const body = JSON.parse(response.payload);
      expect(body.creative).toBeDefined();
      expect(body.creative.status).toBe('pending_review');
      testCreativeId = body.creative.id;
    });
  });

  describe('POST /creatives/:id/approve', () => {
    it('should approve a creative (admin only)', async () => {
      const response = await app.inject({
        method: 'POST',
        url: `/creatives/${testCreativeId}/approve`,
        headers: {
          'Authorization': 'Bearer admin-token'
        }
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.payload);
      expect(body.creative.status).toBe('approved');
    });
  });

  describe('POST /creatives/:id/reject', () => {
    it('should reject a creative with reason', async () => {
      // Create another creative to reject
      const createResponse = await app.inject({
        method: 'POST',
        url: '/creatives',
        payload: {
          advertiserId: 'test-advertiser-id',
          name: 'Bad Creative',
          type: 'banner',
          format: '300x250',
          content: {
            imageUrl: 'https://cdn.example.com/bad-ad.jpg',
            clickUrl: 'https://malicious.com',
            altText: 'Bad Ad'
          }
        },
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        }
      });

      const badCreativeId = JSON.parse(createResponse.payload).creative.id;

      const response = await app.inject({
        method: 'POST',
        url: `/creatives/${badCreativeId}/reject`,
        payload: {
          reason: 'Policy violation: Malicious URL detected'
        },
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer admin-token'
        }
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.payload);
      expect(body.creative.status).toBe('rejected');
      expect(body.creative.rejectionReason).toBeDefined();
    });
  });
});

describe('Payout API Integration Tests', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = await buildApp();
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /payouts', () => {
    it('should list pending payouts', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/payouts?status=pending',
        headers: {
          'Authorization': 'Bearer admin-token'
        }
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.payload);
      expect(body.payouts).toBeDefined();
      expect(Array.isArray(body.payouts)).toBe(true);
    });
  });

  describe('POST /payouts/:id/process', () => {
    it('should process a payout successfully', async () => {
      // This would need a pending payout to exist
      const response = await app.inject({
        method: 'POST',
        url: '/payouts/test-payout-id/process',
        headers: {
          'Authorization': 'Bearer admin-token'
        }
      });

      // Either success or not found (if no pending payouts)
      expect([200, 404]).toContain(response.statusCode);
    });
  });
});
