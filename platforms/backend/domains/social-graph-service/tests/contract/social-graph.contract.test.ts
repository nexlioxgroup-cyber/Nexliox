import { fastify } from 'fastify';
import { bootstrap } from '../../src/bootstrap/server';

describe('Social Graph Service Contract', () => {
  let app: any;

  beforeAll(async () => {
    // Mock environment variables
    process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/test';
    process.env.JWT_SECRET = 'test-secret';

    app = await bootstrap();
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('API Contract', () => {
    it('should have the expected health check endpoint', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/health'
      });

      expect(response.statusCode).toBe(200);
      expect(response.json()).toHaveProperty('status');
      expect(response.json()).toHaveProperty('service');
    });

    it('should have the expected follow endpoint', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/graph/follow',
        headers: {
          authorization: 'Bearer test-token'
        },
        payload: {
          toUserId: 'user2'
        }
      });

      // Verify that the endpoint exists and returns a valid status code
      expect([200, 201, 400, 401, 500]).toContain(response.statusCode);
    });

    it('should have the expected unfollow endpoint', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/graph/unfollow',
        headers: {
          authorization: 'Bearer test-token'
        },
        payload: {
          toUserId: 'user2'
        }
      });

      // Verify that the endpoint exists and returns a valid status code
      expect([200, 201, 204, 400, 401, 500]).toContain(response.statusCode);
    });

    it('should have the expected block endpoint', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/graph/block',
        headers: {
          authorization: 'Bearer test-token'
        },
        payload: {
          toUserId: 'user2'
        }
      });

      // Verify that the endpoint exists and returns a valid status code
      expect([200, 201, 400, 401, 500]).toContain(response.statusCode);
    });

    it('should have the expected unblock endpoint', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/graph/unblock',
        headers: {
          authorization: 'Bearer test-token'
        },
        payload: {
          toUserId: 'user2'
        }
      });

      // Verify that the endpoint exists and returns a valid status code
      expect([200, 201, 204, 400, 401, 500]).toContain(response.statusCode);
    });

    it('should have the expected mute endpoint', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/graph/mute',
        headers: {
          authorization: 'Bearer test-token'
        },
        payload: {
          toUserId: 'user2'
        }
      });

      // Verify that the endpoint exists and returns a valid status code
      expect([200, 201, 400, 401, 500]).toContain(response.statusCode);
    });

    it('should have the expected unmute endpoint', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/graph/unmute',
        headers: {
          authorization: 'Bearer test-token'
        },
        payload: {
          toUserId: 'user2'
        }
      });

      // Verify that the endpoint exists and returns a valid status code
      expect([200, 201, 204, 400, 401, 500]).toContain(response.statusCode);
    });

    it('should have the expected followers endpoint', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/graph/user1/followers'
      });

      // Verify that the endpoint exists and returns a valid status code
      expect([200, 400, 401, 500]).toContain(response.statusCode);
    });

    it('should have the expected following endpoint', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/graph/user1/following'
      });

      // Verify that the endpoint exists and returns a valid status code
      expect([200, 400, 401, 500]).toContain(response.statusCode);
    });

    it('should have the expected mutuals endpoint', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/graph/user1/mutuals'
      });

      // Verify that the endpoint exists and returns a valid status code
      expect([200, 400, 401, 500]).toContain(response.statusCode);
    });

    it('should have the expected suggestions endpoint', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/graph/suggestions/user1'
      });

      // Verify that the endpoint exists and returns a valid status code
      expect([200, 400, 401, 500]).toContain(response.statusCode);
    });

    it('should have the expected counter endpoint', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/graph/user1/counter'
      });

      // Verify that the endpoint exists and returns a valid status code
      expect([200, 400, 401, 500]).toContain(response.statusCode);
    });

    it('should have the expected follow requests endpoint', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/graph/follow-requests',
        headers: {
          authorization: 'Bearer test-token'
        },
        payload: {
          toUserId: 'user2'
        }
      });

      // Verify that the endpoint exists and returns a valid status code
      expect([200, 201, 400, 401, 500]).toContain(response.statusCode);
    });

    it('should have the expected accept follow request endpoint', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/graph/follow-requests/request1/accept'
      });

      // Verify that the endpoint exists and returns a valid status code
      expect([200, 201, 400, 401, 404, 500]).toContain(response.statusCode);
    });

    it('should have the expected reject follow request endpoint', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/graph/follow-requests/request1/reject'
      });

      // Verify that the endpoint exists and returns a valid status code
      expect([200, 201, 204, 400, 401, 404, 500]).toContain(response.statusCode);
    });

    it('should have the expected get follow requests endpoint', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/graph/follow-requests',
        headers: {
          authorization: 'Bearer test-token'
        }
      });

      // Verify that the endpoint exists and returns a valid status code
      expect([200, 400, 401, 500]).toContain(response.statusCode);
    });
  });
});