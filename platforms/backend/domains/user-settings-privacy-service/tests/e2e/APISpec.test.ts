import fastify from 'fastify';
import { initializeServer } from '../../src/bootstrap/server';

describe('API Specification End-to-End Tests', () => {
  let server: any;

  beforeAll(async () => {
    server = fastify({ logger: false });
    await initializeServer(server);
    await server.listen({ port: 0, host: '127.0.0.1' });
  });

  afterAll(async () => {
    await server.close();
  });

  describe('Health Endpoint', () => {
    it('should return 200 OK with service status', async () => {
      const address = server.server.address();
      const url = `http://127.0.0.1:${address.port}/health`;
      
      const response = await fetch(url);
      const data: any = await response.json();
      
      expect(response.status).toBe(200);
      expect(data.status).toBe('ok');
      expect(data.service).toBe('user-settings-privacy-service');
    });
  });

  describe('Settings Endpoints', () => {
    // Note: These tests would require JWT authentication in a real implementation
    it('should return 401 for protected endpoints without authentication', async () => {
      const address = server.server.address();
      const baseUrl = `http://127.0.0.1:${address.port}`;
      
      // Test GET /settings
      const getResponse = await fetch(`${baseUrl}/settings`);
      expect(getResponse.status).toBe(401);
      
      // Test PUT /settings
      const putResponse = await fetch(`${baseUrl}/settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      expect(putResponse.status).toBe(401);
    });
  });

  describe('DSR Endpoints', () => {
    it('should return 401 for DSR endpoints without authentication', async () => {
      const address = server.server.address();
      const baseUrl = `http://127.0.0.1:${address.port}`;
      
      // Test POST /settings/dsr/export
      const exportResponse = await fetch(`${baseUrl}/settings/dsr/export`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      expect(exportResponse.status).toBe(401);
      
      // Test POST /settings/dsr/delete
      const deleteResponse = await fetch(`${baseUrl}/settings/dsr/delete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      expect(deleteResponse.status).toBe(401);
    });
  });

  describe('OAuth Endpoints', () => {
    it('should return 401 for OAuth endpoints without authentication', async () => {
      const address = server.server.address();
      const baseUrl = `http://127.0.0.1:${address.port}`;
      
      // Test POST /settings/oauth/link
      const linkResponse = await fetch(`${baseUrl}/settings/oauth/link`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      expect(linkResponse.status).toBe(401);
      
      // Test POST /settings/oauth/unlink
      const unlinkResponse = await fetch(`${baseUrl}/settings/oauth/unlink`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      expect(unlinkResponse.status).toBe(401);
    });
  });

  describe('404 Handling', () => {
    it('should return 404 for unknown routes', async () => {
      const address = server.server.address();
      const url = `http://127.0.0.1:${address.port}/unknown-route`;
      
      const response = await fetch(url);
      const data: any = await response.json();
      
      expect(response.status).toBe(404);
      expect(data.error).toBe('Not Found');
    });
  });
});