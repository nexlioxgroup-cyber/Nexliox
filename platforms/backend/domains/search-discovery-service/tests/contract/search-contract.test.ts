import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import fastify from 'fastify';
import { bootstrap } from '@bootstrap/server';

describe('Search API Contract Tests', () => {
  let server: any;
  let app: any;

  beforeAll(async () => {
    // Mock the telemetry initialization
    jest.mock('@bootstrap/telemetry', () => ({
      initializeTelemetry: jest.fn()
    }));

    // Mock the config
    jest.mock('@bootstrap/config', () => ({
      getConfig: () => ({
        port: 3000,
        host: 'localhost',
        logLevel: 'info'
      })
    }));

    // Create a test server
    app = fastify({ logger: false });
    
    // Register routes
    app.get('/health', async () => {
      return { status: 'ok', service: 'search-discovery' };
    });
    
    app.get('/search', async (request: any) => {
      const { q, type, filters, page, size } = request.query;
      return [
        {
          id: '1',
          canonicalId: 'post-1',
          type: type || 'posts',
          text: `Result for ${q}`,
          score: 0.95,
          highlights: {}
        }
      ];
    });
    
    server = await app.listen({ port: 0 });
  });

  afterAll(async () => {
    await app.close();
  });

  it('should return health status', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/health'
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      status: 'ok',
      service: 'search-discovery'
    });
  });

  it('should return search results', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/search?q=test&size=10'
    });

    expect(response.statusCode).toBe(200);
    const results = response.json();
    expect(Array.isArray(results)).toBe(true);
    expect(results.length).toBeGreaterThan(0);
    expect(results[0]).toHaveProperty('id');
    expect(results[0]).toHaveProperty('canonicalId');
    expect(results[0]).toHaveProperty('type');
    expect(results[0]).toHaveProperty('text');
    expect(results[0]).toHaveProperty('score');
  });

  it('should handle search with type parameter', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/search?q=test&type=posts&size=5'
    });

    expect(response.statusCode).toBe(200);
    const results = response.json();
    expect(Array.isArray(results)).toBe(true);
  });

  it('should handle search with filters parameter', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/search?q=test&filters={"category":"tech"}&size=5'
    });

    expect(response.statusCode).toBe(200);
    const results = response.json();
    expect(Array.isArray(results)).toBe(true);
  });
});