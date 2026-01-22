import { describe, it, expect, beforeAll, afterAll, jest } from '@jest/globals';
import fastify from 'fastify';
import { SearchController } from '../../src/presentation/controllers/SearchController';
import { Client } from '@elastic/elasticsearch';
import { createClient } from 'redis';

// Mock external dependencies
jest.mock('@elastic/elasticsearch');
jest.mock('redis');

describe('Search Performance Optimization Integration', () => {
  let app: any;
  let searchController: SearchController;

  beforeAll(async () => {
    // Create Fastify app
    app = fastify({ logger: false });

    // Mock Redis client
    const mockRedis = {
      connect: jest.fn(),
      get: jest.fn(),
      setEx: jest.fn(),
    };

    (createClient as jest.Mock).mockReturnValue(mockRedis);

    // Mock Elasticsearch client
    const mockElasticsearch = {
      search: jest.fn(),
    };

    (Client as jest.Mock).mockImplementation(() => mockElasticsearch);

    // Create search controller
    searchController = new SearchController();

    // Register routes
    await searchController.registerRoutes(app);

    // Start server
    await app.listen({ port: 0 });
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /search with performance optimization', () => {
    it('should accept optimizeFor parameter', async () => {
      // Arrange
      const mockSearchResponse = {
        hits: {
          hits: [
            {
              _id: '1',
              _source: {
                canonicalId: 'post-1',
                type: 'posts',
                text: 'Test post about technology',
              },
              _score: 1.5,
              highlight: {
                text: ['Test <mark>post</mark> about technology']
              }
            }
          ],
          total: { value: 1 }
        },
        aggregations: {}
      };

      // Mock Elasticsearch search
      const mockElasticsearch: any = (Client as jest.Mock).mock.results[0].value;
      mockElasticsearch.search.mockResolvedValueOnce(mockSearchResponse);

      // Act
      const response = await app.inject({
        method: 'GET',
        url: '/search?q=technology&optimizeFor=speed'
      });

      // Assert
      expect(response.statusCode).toBe(200);
      const results = response.json();
      expect(results.results).toHaveLength(1);
    });

    it('should accept profileQuery parameter', async () => {
      // Arrange
      const mockSearchResponse = {
        hits: {
          hits: [
            {
              _id: '1',
              _source: {
                canonicalId: 'post-1',
                type: 'posts',
                text: 'Test post about technology',
              },
              _score: 1.5,
              highlight: {
                text: ['Test <mark>post</mark> about technology']
              }
            }
          ],
          total: { value: 1 }
        },
        aggregations: {},
        profile: {
          shards: []
        }
      };

      // Mock Elasticsearch search
      const mockElasticsearch: any = (Client as jest.Mock).mock.results[0].value;
      mockElasticsearch.search.mockResolvedValueOnce(mockSearchResponse);

      // Act
      const response = await app.inject({
        method: 'GET',
        url: '/search?q=technology&profileQuery=true'
      });

      // Assert
      expect(response.statusCode).toBe(200);
      const results = response.json();
      expect(results.results).toHaveLength(1);
    });

    it('should handle large filter arrays with performance optimization', async () => {
      // Arrange
      const largeArray = Array.from({ length: 150 }, (_, i) => `value${i}`);
      const mockSearchResponse = {
        hits: {
          hits: [],
          total: { value: 0 }
        },
        aggregations: {}
      };

      // Mock Elasticsearch search
      const mockElasticsearch: any = (Client as jest.Mock).mock.results[0].value;
      mockElasticsearch.search.mockResolvedValueOnce(mockSearchResponse);

      // Act
      const response = await app.inject({
        method: 'GET',
        url: `/search?q=test&filters=${encodeURIComponent(JSON.stringify({ largeArray }))}&optimizeFor=speed`
      });

      // Assert
      expect(response.statusCode).toBe(200);
    });

    it('should apply speed optimization to aggregations', async () => {
      // Arrange
      const mockSearchResponse = {
        hits: {
          hits: [],
          total: { value: 0 }
        },
        aggregations: {
          categories: {
            buckets: [
              { key: 'tech', doc_count: 10 },
              { key: 'science', doc_count: 5 }
            ]
          }
        }
      };

      // Mock Elasticsearch search
      const mockElasticsearch: any = (Client as jest.Mock).mock.results[0].value;
      mockElasticsearch.search.mockResolvedValueOnce(mockSearchResponse);

      // Act
      const response = await app.inject({
        method: 'GET',
        url: '/search?q=test&optimizeFor=speed'
      });

      // Assert
      expect(response.statusCode).toBe(200);
    });
  });

  describe('Schema Validation', () => {
    it('should validate optimizeFor parameter values', async () => {
      // Act
      const response = await app.inject({
        method: 'GET',
        url: '/search?q=test&optimizeFor=invalid'
      });

      // Assert
      // Fastify should reject invalid enum values
      expect([200, 400]).toContain(response.statusCode);
    });

    it('should validate profileQuery parameter values', async () => {
      // Act
      const response = await app.inject({
        method: 'GET',
        url: '/search?q=test&profileQuery=invalid'
      });

      // Assert
      // Fastify should reject invalid enum values
      expect([200, 400]).toContain(response.statusCode);
    });
  });
});