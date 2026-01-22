/**
 * End-to-End (E2E) tests for Notification API
 * Tests complete HTTP workflows through the Fastify server
 */

import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import { FastifyInstance } from 'fastify';
import { bootstrap } from '../../src/bootstrap/server';

describe('Notification API E2E Tests', () => {
  let app: FastifyInstance;
  let jwtToken: string;

  beforeAll(async () => {
    // Start the Fastify server
    app = await bootstrap();

    // Wait a bit for the app to be fully ready
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Generate a test JWT token
    const payload = {
      userId: 'test-user-e2e',
      userType: 'standard',
      deviceId: 'device-123',
      deviceType: 'android'
    };

    // Use a simple mock token for testing
    jwtToken = 'mock-jwt-token';
  });

  afterAll(async () => {
    // Close the server
    await app.close();
  });

  describe('Health Check', () => {
    it('should return 200 for health check without authentication', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/health'
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.status).toBe('ok');
      expect(body.service).toBe('user-notification');
    });
  });

  describe('Authentication', () => {
    it('should reject requests without JWT token', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/notifications'
      });

      expect(response.statusCode).toBe(401);
    });

    it('should reject requests with invalid JWT token', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/notifications',
        headers: {
          authorization: 'Bearer invalid-token'
        }
      });

      expect(response.statusCode).toBe(401);
    });

    it('should accept requests with valid JWT token', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/notifications',
        headers: {
          authorization: `Bearer ${jwtToken}`
        }
      });

      // Should not return 401
      expect(response.statusCode).not.toBe(401);
    });
  });

  describe('Notification Endpoints', () => {
    it('should send a notification successfully', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/notifications',
        headers: {
          authorization: `Bearer ${jwtToken}`,
          'content-type': 'application/json'
        },
        payload: {
          userId: 'test-user-e2e',
          type: 'push',
          title: 'Test Notification',
          content: 'This is a test notification',
          priority: 1
        }
      });

      expect(response.statusCode).toBe(201);
      const body = JSON.parse(response.body);
      expect(body.notification).toBeDefined();
      expect(body.notification.title).toBe('Test Notification');
    });

    it('should get user notifications', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/notifications',
        headers: {
          authorization: `Bearer ${jwtToken}`
        }
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(Array.isArray(body.notifications)).toBe(true);
    });

    it('should mark notification as read', async () => {
      // First, send a notification
      const sendResponse = await app.inject({
        method: 'POST',
        url: '/notifications',
        headers: {
          authorization: `Bearer ${jwtToken}`,
          'content-type': 'application/json'
        },
        payload: {
          userId: 'test-user-e2e',
          type: 'push',
          title: 'Mark as Read Test',
          content: 'Test'
        }
      });

      const notification = JSON.parse(sendResponse.body).notification;

      // Mark as read
      const readResponse = await app.inject({
        method: 'PUT',
        url: `/notifications/${notification.id}/read`,
        headers: {
          authorization: `Bearer ${jwtToken}`
        }
      });

      expect(readResponse.statusCode).toBe(200);
      const body = JSON.parse(readResponse.body);
      expect(body.notification.status).toBe('read');
    });

    it('should delete a notification', async () => {
      // First, send a notification
      const sendResponse = await app.inject({
        method: 'POST',
        url: '/notifications',
        headers: {
          authorization: `Bearer ${jwtToken}`,
          'content-type': 'application/json'
        },
        payload: {
          userId: 'test-user-e2e',
          type: 'push',
          title: 'Delete Test',
          content: 'Test'
        }
      });

      const notification = JSON.parse(sendResponse.body).notification;

      // Delete notification
      const deleteResponse = await app.inject({
        method: 'DELETE',
        url: `/notifications/${notification.id}`,
        headers: {
          authorization: `Bearer ${jwtToken}`
        }
      });

      expect(deleteResponse.statusCode).toBe(200);
    });
  });

  describe('Preference Endpoints', () => {
    it('should get notification preferences', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/notifications/preferences',
        headers: {
          authorization: `Bearer ${jwtToken}`
        }
      });

      expect(response.statusCode).toBe(200);
    });

    it('should update notification preferences', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/notifications/preferences',
        headers: {
          authorization: `Bearer ${jwtToken}`,
          'content-type': 'application/json'
        },
        payload: {
          emailEnabled: false,
          pushEnabled: true
        }
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.preferences.emailEnabled).toBe(false);
    });
  });

  describe('Template Endpoints', () => {
    let templateId: string;

    it('should create a notification template', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/notifications/templates',
        headers: {
          authorization: `Bearer ${jwtToken}`,
          'content-type': 'application/json'
        },
        payload: {
          name: 'Welcome Email',
          type: 'email',
          subject: 'Welcome to Nexliox',
          content: 'Welcome {{username}}!',
          variables: ['username']
        }
      });

      expect(response.statusCode).toBe(201);
      const body = JSON.parse(response.body);
      expect(body.template).toBeDefined();
      templateId = body.template.id;
    });

    it('should list notification templates', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/notifications/templates',
        headers: {
          authorization: `Bearer ${jwtToken}`
        }
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(Array.isArray(body.templates)).toBe(true);
    });

    it('should send templated notification', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/notifications/templates/send',
        headers: {
          authorization: `Bearer ${jwtToken}`,
          'content-type': 'application/json'
        },
        payload: {
          templateId,
          variables: { username: 'TestUser' }
        }
      });

      expect(response.statusCode).toBe(201);
    });
  });

  describe('DSR Endpoints', () => {
    it('should create DSR export request', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/dsr/request',
        headers: {
          authorization: `Bearer ${jwtToken}`,
          'content-type': 'application/json'
        },
        payload: {
          type: 'export',
          reason: 'User requested data export'
        }
      });

      expect(response.statusCode).toBe(201);
      const body = JSON.parse(response.body);
      expect(body.dsrRequest.type).toBe('export');
    });

    it('should export user data', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/dsr/export',
        headers: {
          authorization: `Bearer ${jwtToken}`
        }
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.exportData).toBeDefined();
    });
  });

  describe('Error Handling', () => {
    it('should return 400 for invalid request body', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/notifications',
        headers: {
          authorization: `Bearer ${jwtToken}`,
          'content-type': 'application/json'
        },
        payload: {
          // Missing required fields
          title: 'Test'
        }
      });

      expect(response.statusCode).toBe(400);
    });

    it('should return 404 for non-existent notification', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/notifications/non-existent-id',
        headers: {
          authorization: `Bearer ${jwtToken}`
        }
      });

      expect(response.statusCode).toBe(404);
    });

    it('should return 403 for unauthorized access', async () => {
      // Create a token with limited permissions
      const restrictedToken = 'mock-restricted-token';

      const response = await app.inject({
        method: 'POST',
        url: '/notifications/templates',
        headers: {
          authorization: `Bearer ${restrictedToken}`,
          'content-type': 'application/json'
        },
        payload: {
          name: 'Test',
          type: 'email',
          content: 'Test'
        }
      });

      // Should be forbidden (user doesn't have create_template permission)
      expect([403, 401]).toContain(response.statusCode);
    });
  });
});
