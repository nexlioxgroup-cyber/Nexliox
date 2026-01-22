import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import fastify from 'fastify';
import { SearchService } from '../../src/application/services/SearchService';
import { SearchIndex } from '../../src/domain/models/SearchIndex';

describe('Search Service End-to-End Tests', () => {
  let app: any;
  let searchService: SearchService;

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
    
    // Initialize search service
    searchService = new SearchService();
    
    // Register routes
    app.get('/health', async () => {
      return { status: 'ok', service: 'search-discovery' };
    });
    
    app.get('/search', async (request: any) => {
      const { q, type, filters, page, size } = request.query;
      
      try {
        const results = await searchService.search({
          query: q,
          type: type as any,
          filters: filters ? JSON.parse(filters) : undefined,
          page: page ? parseInt(page, 10) : 0,
          size: size ? parseInt(size, 10) : 10
        });
        return results;
      } catch (error) {
        return { error: (error as Error).message };
      }
    });
  });

  afterAll(async () => {
    await app.close();
  });

  it('should perform full-text search and return results', async () => {
    // Mock search service response
    jest.spyOn(searchService, 'search').mockResolvedValue({
      results: [
        {
          id: '1',
          canonicalId: 'post-1',
          type: 'posts',
          text: 'Test post content about technology',
          score: 1.0,
          highlights: {}
        }
      ],
      total: 1
    });
    
    const response = await app.inject({
      method: 'GET',
      url: '/search?q=technology&size=10'
    });

    expect(response.statusCode).toBe(200);
    const results = response.json();
    expect(Array.isArray(results)).toBe(true);
    expect(results.length).toBe(1);
    expect(results[0].canonicalId).toBe('post-1');
    expect(results[0].text).toContain('technology');
  });

  it('should handle search with filters', async () => {
    // Mock search service response
    jest.spyOn(searchService, 'search').mockResolvedValue({
      results: [
        {
          id: '2',
          canonicalId: 'video-1',
          type: 'videos',
          text: 'Tech tutorial video',
          score: 1.0,
          highlights: {}
        }
      ],
      total: 1
    });
    
    const response = await app.inject({
      method: 'GET',
      url: '/search?q=tutorial&filters={"category":"education"}&size=5'
    });

    expect(response.statusCode).toBe(200);
    const results = response.json();
    expect(Array.isArray(results)).toBe(true);
    expect(results[0].type).toBe('videos');
  });

  it('should handle pagination', async () => {
    // Mock search service response
    jest.spyOn(searchService, 'search').mockResolvedValue({
      results: [
        {
          id: '3',
          canonicalId: 'user-1',
          type: 'users',
          text: 'John Doe - Software Engineer',
          score: 1.0,
          highlights: {}
        }
      ],
      total: 1
    });
    
    const response = await app.inject({
      method: 'GET',
      url: '/search?q=John&page=1&size=10'
    });

    expect(response.statusCode).toBe(200);
    const results = response.json();
    expect(Array.isArray(results)).toBe(true);
  });
});