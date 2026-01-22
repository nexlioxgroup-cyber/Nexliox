import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import axios, { AxiosInstance } from 'axios';

/**
 * E2E Test Suite for Feature Unlock Quests and Gamification
 * Tests the gamified advertising engagement system
 */

describe('Feature Unlock Quest E2E Tests', () => {
  let apiClient: AxiosInstance;
  const baseUrl = process.env.TEST_BASE_URL || 'http://localhost:3000';
  
  let userId: string;
  let questId: string;

  beforeAll(() => {
    apiClient = axios.create({
      baseURL: baseUrl,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json'
      }
    });
    userId = 'e2e-quest-user-' + Date.now();
  });

  describe('Quest Discovery and Participation', () => {
    it('Step 1: Get available quests for user', async () => {
      const response = await apiClient.get('/quests/available', {
        params: { userId },
        headers: { 'Authorization': 'Bearer e2e-test-token' }
      });

      expect(response.status).toBe(200);
      expect(response.data.quests).toBeDefined();
      expect(Array.isArray(response.data.quests)).toBe(true);
      
      if (response.data.quests.length > 0) {
        questId = response.data.quests[0].id;
        expect(response.data.quests[0].reward).toBeDefined();
      }
    });

    it('Step 2: Start a quest', async () => {
      if (!questId) {
        console.log('No quests available, skipping');
        return;
      }

      const response = await apiClient.post(`/quests/${questId}/start`, {
        userId
      }, {
        headers: { 'Authorization': 'Bearer e2e-test-token' }
      });

      expect(response.status).toBe(200);
      expect(response.data.participation).toBeDefined();
      expect(response.data.participation.status).toBe('in_progress');
    });

    it('Step 3: Track quest progress', async () => {
      if (!questId) return;

      const response = await apiClient.get(`/quests/${questId}/progress`, {
        params: { userId },
        headers: { 'Authorization': 'Bearer e2e-test-token' }
      });

      expect(response.status).toBe(200);
      expect(response.data.progress).toBeDefined();
      expect(response.data.progress.completed).toBeDefined();
      expect(response.data.progress.total).toBeDefined();
    });

    it('Step 4: Complete quest objective', async () => {
      if (!questId) return;

      const response = await apiClient.post(`/quests/${questId}/complete-objective`, {
        userId,
        objectiveId: 'watch_ad_1',
        proof: {
          adId: 'ad-123',
          watchTime: 30,
          completionRate: 100
        }
      }, {
        headers: { 'Authorization': 'Bearer e2e-test-token' }
      });

      expect(response.status).toBe(200);
      expect(response.data.objectiveCompleted).toBe(true);
    });
  });

  describe('Reward Redemption', () => {
    it('Step 5: Check user rewards inventory', async () => {
      const response = await apiClient.get(`/rewards/inventory/${userId}`, {
        headers: { 'Authorization': 'Bearer e2e-test-token' }
      });

      expect(response.status).toBe(200);
      expect(response.data.coins).toBeDefined();
      expect(response.data.badges).toBeDefined();
      expect(response.data.unlockedFeatures).toBeDefined();
    });

    it('Step 6: Redeem coins for feature unlock', async () => {
      const response = await apiClient.post('/rewards/redeem', {
        userId,
        rewardType: 'feature_unlock',
        featureId: 'custom_themes'
      }, {
        headers: { 'Authorization': 'Bearer e2e-test-token' },
        validateStatus: () => true
      });

      // May fail if not enough coins
      if (response.status === 200) {
        expect(response.data.unlocked).toBe(true);
        expect(response.data.feature).toBe('custom_themes');
      } else {
        expect(response.status).toBe(402); // Payment required
      }
    });
  });
});

/**
 * E2E Test Suite for Paid Skill Rooms
 * Tests paid educational content monetization
 */

describe('Paid Skill Room E2E Tests', () => {
  let apiClient: AxiosInstance;
  const baseUrl = process.env.TEST_BASE_URL || 'http://localhost:3000';
  
  let hostId: string;
  let roomId: string;
  let sessionId: string;
  let buyerId: string;

  beforeAll(() => {
    apiClient = axios.create({
      baseURL: baseUrl,
      timeout: 30000,
      headers: { 'Content-Type': 'application/json' }
    });
    hostId = 'e2e-host-' + Date.now();
    buyerId = 'e2e-buyer-' + Date.now();
  });

  describe('Skill Room Creation and Management', () => {
    it('Step 1: Create a paid skill room', async () => {
      const response = await apiClient.post('/skill-rooms', {
        hostId,
        title: 'Advanced TypeScript Workshop',
        description: 'Learn advanced TypeScript patterns and best practices',
        category: 'programming',
        pricing: {
          amount: 49.99,
          currency: 'USD'
        },
        capacity: 20,
        schedule: {
          startTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          duration: 120 // 2 hours
        }
      }, {
        headers: { 'Authorization': 'Bearer host-e2e-token' }
      });

      expect(response.status).toBe(201);
      expect(response.data.room).toBeDefined();
      expect(response.data.room.status).toBe('scheduled');
      roomId = response.data.room.id;
    });

    it('Step 2: Get skill room details', async () => {
      const response = await apiClient.get(`/skill-rooms/${roomId}`, {
        headers: { 'Authorization': 'Bearer e2e-token' }
      });

      expect(response.status).toBe(200);
      expect(response.data.room.title).toBe('Advanced TypeScript Workshop');
      expect(response.data.room.pricing.amount).toBe(49.99);
    });
  });

  describe('Ticket Purchase Flow', () => {
    it('Step 3: Purchase ticket for skill room', async () => {
      const response = await apiClient.post(`/skill-rooms/${roomId}/purchase`, {
        buyerId,
        paymentMethod: 'wallet'
      }, {
        headers: { 'Authorization': 'Bearer buyer-e2e-token' }
      });

      expect(response.status).toBe(200);
      expect(response.data.ticket).toBeDefined();
      expect(response.data.ticket.status).toBe('confirmed');
    });

    it('Step 4: Verify ticket ownership', async () => {
      const response = await apiClient.get(`/skill-rooms/${roomId}/verify-access`, {
        params: { userId: buyerId },
        headers: { 'Authorization': 'Bearer buyer-e2e-token' }
      });

      expect(response.status).toBe(200);
      expect(response.data.hasAccess).toBe(true);
    });
  });

  describe('Session Execution', () => {
    it('Step 5: Start skill room session', async () => {
      const response = await apiClient.post(`/skill-rooms/${roomId}/start`, {
        hostId
      }, {
        headers: { 'Authorization': 'Bearer host-e2e-token' }
      });

      expect(response.status).toBe(200);
      expect(response.data.session).toBeDefined();
      expect(response.data.session.status).toBe('live');
      sessionId = response.data.session.id;
    });

    it('Step 6: Attendee joins session', async () => {
      const response = await apiClient.post(`/skill-rooms/sessions/${sessionId}/join`, {
        userId: buyerId
      }, {
        headers: { 'Authorization': 'Bearer buyer-e2e-token' }
      });

      expect(response.status).toBe(200);
      expect(response.data.streamUrl).toBeDefined();
    });

    it('Step 7: End skill room session', async () => {
      const response = await apiClient.post(`/skill-rooms/sessions/${sessionId}/end`, {
        hostId
      }, {
        headers: { 'Authorization': 'Bearer host-e2e-token' }
      });

      expect(response.status).toBe(200);
      expect(response.data.session.status).toBe('completed');
      expect(response.data.earnings).toBeDefined();
    });
  });

  describe('Revenue Distribution', () => {
    it('Step 8: Check host earnings', async () => {
      const response = await apiClient.get(`/skill-rooms/earnings/${hostId}`, {
        headers: { 'Authorization': 'Bearer host-e2e-token' }
      });

      expect(response.status).toBe(200);
      expect(response.data.totalEarnings).toBeGreaterThan(0);
      expect(response.data.pendingPayout).toBeDefined();
    });
  });
});
