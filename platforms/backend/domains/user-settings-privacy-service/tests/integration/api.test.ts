import fastify from 'fastify';
import { initializeServer } from '../../src/bootstrap/server';

describe('API Integration Tests', () => {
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
    it('should return health status', async () => {
      const address = server.server.address();
      const url = `http://127.0.0.1:${address.port}/health`;
      
      const response = await fetch(url);
      const data: any = await response.json();
      
      expect(response.status).toBe(200);
      expect(data.status).toBe('ok');
      expect(data.service).toBe('user-settings-privacy-service');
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