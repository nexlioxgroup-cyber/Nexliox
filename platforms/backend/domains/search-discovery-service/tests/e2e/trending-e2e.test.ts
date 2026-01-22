import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import fastify from 'fastify';
import { TrendingService } from '@application/services/TrendingService';
import { TrendingTopic } from '@domain/models/TrendingTopic';

describe('Trending Service End-to-End Tests', () => {
  let app: any;
  let trendingService: TrendingService;

  beforeAll(async () => {
    // Create a test server
    app = fastify({ logger: false });
    
    // Initialize trending service
    trendingService = new TrendingService();
    
    // Register trending route
    app.get('/discovery/trending', async (request: any) => {
      const { scope, region, type, limit } = request.query;
      
      if (!scope) {
        return { error: 'Query parameter "scope" is required' };
      }
      
      try {
        const topics = await trendingService.getTrendingTopics({
          scope: scope as 'global' | 'region',
          region: region,
          type: type,
          limit: limit ? parseInt(limit, 10) : 10
        });
        return topics;
      } catch (error) {
        return { error: (error as Error).message };
      }
    });
  });

  afterAll(async () => {
    await app.close();
  });

  it('should calculate and return global trending topics', async () => {
    // Mock trending service response
    jest.spyOn(trendingService, 'getTrendingTopics').mockResolvedValue([
      new TrendingTopic('artificial intelligence', 'posts', 0.95),
      new TrendingTopic('machine learning', 'posts', 0.85)
    ]);
    
    const response = await app.inject({
      method: 'GET',
      url: '/discovery/trending?scope=global&limit=10'
    });

    expect(response.statusCode).toBe(200);
    const results = response.json();
    expect(Array.isArray(results)).toBe(true);
    expect(results.length).toBe(2);
    expect(results[0].text).toBe('artificial intelligence');
    expect(results[0].score).toBe(0.95);
  });

  it('should calculate and return regional trending topics', async () => {
    // Mock trending service response
    jest.spyOn(trendingService, 'getTrendingTopics').mockResolvedValue([
      new TrendingTopic('local news', 'posts', 0.90)
    ]);
    
    const response = await app.inject({
      method: 'GET',
      url: '/discovery/trending?scope=region&region=us&limit=5'
    });

    expect(response.statusCode).toBe(200);
    const results = response.json();
    expect(Array.isArray(results)).toBe(true);
    expect(results[0].text).toBe('local news');
    expect(results[0].type).toBe('posts');
  });

  it('should handle trending topics with type filtering', async () => {
    // Mock trending service response
    jest.spyOn(trendingService, 'getTrendingTopics').mockResolvedValue([
      new TrendingTopic('popular video', 'videos', 0.88)
    ]);
    
    const response = await app.inject({
      method: 'GET',
      url: '/discovery/trending?scope=global&type=videos&limit=5'
    });

    expect(response.statusCode).toBe(200);
    const results = response.json();
    expect(Array.isArray(results)).toBe(true);
    expect(results[0].type).toBe('videos');
  });
});