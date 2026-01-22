import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import axios, { AxiosInstance } from 'axios';

/**
 * E2E Test Suite for Monetization & Ads Service
 * Tests complete advertising flows from advertiser onboarding to payout
 */

describe('Monetization & Ads Service E2E Tests', () => {
  let apiClient: AxiosInstance;
  const baseUrl = process.env.TEST_BASE_URL || 'http://localhost:3000';
  
  // Test state
  let advertiserId: string;
  let campaignId: string;
  let creativeId: string;
  let impressionId: string;
  
  beforeAll(() => {
    apiClient = axios.create({
      baseURL: baseUrl,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json'
      }
    });
  });

  describe('Complete Advertiser Onboarding Flow', () => {
    it('Step 1: Register a new advertiser', async () => {
      const response = await apiClient.post('/advertisers', {
        companyName: 'E2E Test Advertising Inc',
        contactEmail: 'e2e-test@example.com',
        billingAddress: {
          street: '100 Test Boulevard',
          city: 'Test City',
          country: 'US',
          zipCode: '90210'
        },
        paymentMethod: {
          type: 'credit_card',
          token: 'tok_visa_test'
        }
      }, {
        headers: { 'Authorization': 'Bearer e2e-test-token' }
      });

      expect(response.status).toBe(201);
      expect(response.data.advertiser.id).toBeDefined();
      advertiserId = response.data.advertiser.id;
    });

    it('Step 2: Add funds to advertiser account', async () => {
      const response = await apiClient.post(`/advertisers/${advertiserId}/deposit`, {
        amount: 5000.00,
        currency: 'USD',
        paymentMethodId: 'pm_test_visa'
      }, {
        headers: { 'Authorization': 'Bearer e2e-test-token' }
      });

      expect(response.status).toBe(200);
      expect(response.data.newBalance).toBe(5000.00);
    });

    it('Step 3: Upload a creative asset', async () => {
      const response = await apiClient.post('/creatives', {
        advertiserId,
        name: 'E2E Test Banner',
        type: 'banner',
        format: '728x90',
        content: {
          imageUrl: 'https://cdn.nexliox.com/test/banner-728x90.jpg',
          clickUrl: 'https://advertiser.example.com/landing?utm_source=nexliox',
          altText: 'E2E Test Advertisement'
        }
      }, {
        headers: { 'Authorization': 'Bearer e2e-test-token' }
      });

      expect(response.status).toBe(201);
      expect(response.data.creative.status).toBe('pending_review');
      creativeId = response.data.creative.id;
    });

    it('Step 4: Admin approves creative', async () => {
      const response = await apiClient.post(`/creatives/${creativeId}/approve`, {}, {
        headers: { 'Authorization': 'Bearer admin-e2e-token' }
      });

      expect(response.status).toBe(200);
      expect(response.data.creative.status).toBe('approved');
    });

    it('Step 5: Create an advertising campaign', async () => {
      const startDate = new Date();
      const endDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

      const response = await apiClient.post('/campaigns', {
        advertiserId,
        name: 'E2E Test Campaign',
        type: 'DISPLAY',
        budget: 1000.00,
        billingType: 'CPM',
        bidAmount: 5.00,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        targeting: {
          locations: ['US'],
          interests: ['technology'],
          demographics: {
            ageMin: 18,
            ageMax: 65
          }
        },
        creatives: [creativeId]
      }, {
        headers: { 'Authorization': 'Bearer e2e-test-token' }
      });

      expect(response.status).toBe(201);
      expect(response.data.campaign.status).toBe('ACTIVE');
      campaignId = response.data.campaign.id;
    });
  });

  describe('Complete Ad Serving Flow', () => {
    it('Step 6: Request an ad (RTB auction)', async () => {
      const response = await apiClient.post('/auctions/bid', {
        placementId: 'e2e-test-placement',
        userId: 'e2e-user-123',
        contextualData: {
          pageUrl: 'https://publisher.example.com/article',
          keywords: ['technology', 'software'],
          deviceType: 'desktop',
          userAgent: 'Mozilla/5.0 E2E Test'
        },
        floorPrice: 2.00
      });

      expect(response.status).toBe(200);
      expect(response.data.winning_bid).toBeGreaterThanOrEqual(2.00);
      expect(response.data.creative_url).toContain('cdn.nexliox.com');
      expect(response.data.impression_id).toBeDefined();
      impressionId = response.data.impression_id;
    });

    it('Step 7: Track impression (viewability)', async () => {
      const response = await apiClient.post('/impressions', {
        impressionId,
        campaignId,
        creativeId,
        placementId: 'e2e-test-placement',
        userId: 'e2e-user-123',
        timestamp: new Date().toISOString(),
        viewability: {
          viewable: true,
          viewTime: 3000,
          percentage: 100
        }
      });

      expect(response.status).toBe(201);
      expect(response.data.success).toBe(true);
    });

    it('Step 8: Track click event', async () => {
      const response = await apiClient.post('/clicks', {
        impressionId,
        campaignId,
        creativeId,
        userId: 'e2e-user-123',
        clickUrl: 'https://advertiser.example.com/landing',
        timestamp: new Date().toISOString()
      });

      expect(response.status).toBe(201);
      expect(response.data.redirect_url).toBeDefined();
    });
  });

  describe('Campaign Management Flow', () => {
    it('Step 9: Retrieve campaign analytics', async () => {
      const response = await apiClient.get(`/campaigns/${campaignId}/analytics`, {
        headers: { 'Authorization': 'Bearer e2e-test-token' }
      });

      expect(response.status).toBe(200);
      expect(response.data.impressions).toBeGreaterThanOrEqual(1);
      expect(response.data.clicks).toBeGreaterThanOrEqual(1);
      expect(response.data.ctr).toBeDefined();
      expect(response.data.spend).toBeGreaterThan(0);
    });

    it('Step 10: Pause campaign', async () => {
      const response = await apiClient.patch(`/campaigns/${campaignId}`, {
        status: 'PAUSED'
      }, {
        headers: { 'Authorization': 'Bearer e2e-test-token' }
      });

      expect(response.status).toBe(200);
      expect(response.data.campaign.status).toBe('PAUSED');
    });

    it('Step 11: Resume campaign', async () => {
      const response = await apiClient.patch(`/campaigns/${campaignId}`, {
        status: 'ACTIVE'
      }, {
        headers: { 'Authorization': 'Bearer e2e-test-token' }
      });

      expect(response.status).toBe(200);
      expect(response.data.campaign.status).toBe('ACTIVE');
    });
  });

  describe('Creator Revenue Flow', () => {
    it('Step 12: Creator opts into ad monetization', async () => {
      const response = await apiClient.post('/creator-opt-in', {
        creatorId: 'creator-e2e-123',
        adTypes: ['display', 'video'],
        revenueShare: 70 // 70% to creator
      }, {
        headers: { 'Authorization': 'Bearer creator-e2e-token' }
      });

      expect(response.status).toBe(200);
      expect(response.data.optIn.status).toBe('active');
    });

    it('Step 13: Check creator earnings', async () => {
      const response = await apiClient.get('/coin-earnings/creator-e2e-123', {
        headers: { 'Authorization': 'Bearer creator-e2e-token' }
      });

      expect(response.status).toBe(200);
      expect(response.data.totalEarnings).toBeDefined();
      expect(response.data.pendingPayout).toBeDefined();
    });
  });

  describe('Compliance Flow', () => {
    it('Step 14: DSR export request', async () => {
      const response = await apiClient.get('/compliance/dsr/export', {
        params: { userId: 'e2e-user-123' },
        headers: { 'Authorization': 'Bearer admin-e2e-token' }
      });

      expect(response.status).toBe(200);
      expect(response.data.exportUrl).toBeDefined();
    });

    it('Step 15: DSR delete request', async () => {
      const response = await apiClient.post('/compliance/dsr/delete', {
        userId: 'e2e-delete-user'
      }, {
        headers: { 'Authorization': 'Bearer admin-e2e-token' }
      });

      expect(response.status).toBe(202);
      expect(response.data.requestId).toBeDefined();
      expect(response.data.estimatedCompletion).toBeDefined();
    });
  });

  describe('Cleanup', () => {
    it('Step 16: Delete test campaign', async () => {
      const response = await apiClient.delete(`/campaigns/${campaignId}`, {
        headers: { 'Authorization': 'Bearer e2e-test-token' }
      });

      expect(response.status).toBe(204);
    });
  });
});

describe('Ad Fraud Detection E2E Tests', () => {
  let apiClient: AxiosInstance;
  const baseUrl = process.env.TEST_BASE_URL || 'http://localhost:3000';

  beforeAll(() => {
    apiClient = axios.create({
      baseURL: baseUrl,
      timeout: 30000,
      headers: { 'Content-Type': 'application/json' }
    });
  });

  it('should detect and block click fraud patterns', async () => {
    const clicks = [];
    
    // Rapid-fire 20 clicks from same IP
    for (let i = 0; i < 20; i++) {
      clicks.push(
        apiClient.post('/clicks', {
          impressionId: `fraud-test-${i}`,
          campaignId: 'fraud-test-campaign',
          creativeId: 'fraud-test-creative',
          userId: 'fraud-bot-user',
          clickUrl: 'https://advertiser.com/landing'
        }, {
          headers: { 'X-Forwarded-For': '192.168.1.100' },
          validateStatus: () => true
        })
      );
    }

    const responses = await Promise.all(clicks);
    const blocked = responses.filter(r => r.status === 429 || r.status === 403);
    
    // Should block at least some of the rapid clicks
    expect(blocked.length).toBeGreaterThan(5);
  });

  it('should detect bot traffic patterns', async () => {
    const response = await apiClient.post('/auctions/bid', {
      placementId: 'bot-test-placement',
      userId: 'suspicious-user',
      contextualData: {
        pageUrl: 'https://publisher.example.com',
        deviceType: 'desktop',
        userAgent: 'python-requests/2.28.0' // Bot-like user agent
      },
      floorPrice: 1.00
    }, {
      validateStatus: () => true
    });

    // Should either block or flag as suspicious
    if (response.status === 200) {
      expect(response.data.fraud_score).toBeGreaterThan(0.5);
    }
  });
});
