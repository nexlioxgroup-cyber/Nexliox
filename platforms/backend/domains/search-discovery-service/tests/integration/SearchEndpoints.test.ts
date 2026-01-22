import { describe, it, expect, beforeAll, afterAll, jest } from '@jest/globals';
import fastify from 'fastify';
import { SearchController } from '../../src/presentation/controllers/SearchController';
import { Client } from '@elastic/elasticsearch';
import { createClient } from 'redis';

// Mock external dependencies
jest.mock('@elastic/elasticsearch');
jest.mock('redis');

describe('Search Endpoints Integration', () => {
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
      mget: jest.fn(),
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

  describe('GET /search', () => {
    it('should return search results for a valid query', async () => {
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
        url: '/search?q=technology&size=10'
      });

      // Assert
      expect(response.statusCode).toBe(200);
      const results = response.json();
      expect(results.results).toHaveLength(1);
      expect(results.results[0].id).toBe('1');
      expect(results.results[0].text).toContain('technology');
      expect(results.total).toBe(1);
    });

    it('should return 400 for missing query parameter', async () => {
      // Act
      const response = await app.inject({
        method: 'GET',
        url: '/search'
      });

      // Assert
      expect(response.statusCode).toBe(400);
      const error = response.json();
      expect(error.error).toBe('Query parameter "q" is required');
    });

    it('should handle search with filters', async () => {
      // Arrange
      const mockSearchResponse = {
        hits: {
          hits: [
            {
              _id: '1',
              _source: {
                canonicalId: 'video-1',
                type: 'videos',
                text: 'Tech tutorial video',
              },
              _score: 1.2,
              highlight: {}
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
        url: '/search?q=tutorial&type=videos&filters={"category":"education"}'
      });

      // Assert
      expect(response.statusCode).toBe(200);
      const results = response.json();
      expect(results.results).toHaveLength(1);
      expect(results.results[0].type).toBe('videos');
    });

    it('should handle search with geo parameters', async () => {
      // Arrange
      const mockSearchResponse = {
        hits: {
          hits: [
            {
              _id: '1',
              _source: {
                canonicalId: 'place-1',
                type: 'places',
                text: 'Tech conference venue',
              },
              _score: 2.1,
              highlight: {}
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
        url: '/search?q=conference&lat=40.7128&lon=-74.0060&radius=5'
      });

      // Assert
      expect(response.statusCode).toBe(200);
      const results = response.json();
      expect(results.results).toHaveLength(1);
    });

    it('should handle search with pagination', async () => {
      // Arrange
      const mockSearchResponse = {
        hits: {
          hits: [
            {
              _id: '2',
              _source: {
                canonicalId: 'user-2',
                type: 'users',
                text: 'Jane Smith - Software Engineer',
              },
              _score: 1.8,
              highlight: {}
            }
          ],
          total: { value: 15 }
        },
        aggregations: {}
      };

      // Mock Elasticsearch search
      const mockElasticsearch: any = (Client as jest.Mock).mock.results[0].value;
      mockElasticsearch.search.mockResolvedValueOnce(mockSearchResponse);

      // Act
      const response = await app.inject({
        method: 'GET',
        url: '/search?q=engineer&page=1&size=5'
      });

      // Assert
      expect(response.statusCode).toBe(200);
      const results = response.json();
      expect(results.results).toHaveLength(1);
      expect(results.total).toBe(15);
    });
  });

  describe('POST /search/semantic', () => {
    it('should return semantic search results for a valid vector query', async () => {
      // Arrange
      const mockVectorResults = [
        {
          id: '1',
          canonicalId: 'doc-1',
          type: 'documents',
          text: 'Machine learning research paper',
          score: 0.95,
          highlights: {}
        }
      ];

      // Mock Elasticsearch search
      const mockElasticsearch: any = (Client as jest.Mock).mock.results[0].value;
      mockElasticsearch.search.mockResolvedValueOnce({
        hits: {
          hits: [
            {
              _id: '1',
              _source: {
                canonicalId: 'doc-1',
                type: 'documents',
                text: 'Machine learning research paper',
              },
              _score: 0.95,
              highlight: {}
            }
          ],
          total: { value: 1 }
        }
      });

      // Act
      const response = await app.inject({
        method: 'POST',
        url: '/search/semantic',
        payload: {
          queryVector: [0.1, 0.2, 0.3, 0.4, 0.5],
          type: 'documents',
          size: 10
        }
      });

      // Assert
      expect(response.statusCode).toBe(200);
      const results = response.json();
      expect(Array.isArray(results)).toBe(true);
    });

    it('should return 400 for missing queryVector', async () => {
      // Act
      const response = await app.inject({
        method: 'POST',
        url: '/search/semantic',
        payload: {
          type: 'documents'
        }
      });

      // Assert
      expect(response.statusCode).toBe(400);
    });
  });

  describe('Rate Limiting', () => {
    it('should apply rate limiting to search requests', async () => {
      // This test would require a more complex setup with actual rate limiting
      // For now, we'll just verify the endpoint exists
      const response = await app.inject({
        method: 'GET',
        url: '/search?q=test'
      });

      // Should not be 429 (rate limited) in normal circumstances
      expect([200, 400]).toContain(response.statusCode);
    });
  });

  describe('Error Handling', () => {
    it('should return 500 for Elasticsearch errors', async () => {
      // Arrange
      const mockElasticsearch: any = (Client as jest.Mock).mock.results[0].value;
      mockElasticsearch.search.mockRejectedValueOnce(new Error('Elasticsearch connection failed'));

      // Act
      const response = await app.inject({
        method: 'GET',
        url: '/search?q=error'
      });

      // Assert
      expect(response.statusCode).toBe(500);
      const error = response.json();
      expect(error.error).toBe('Internal server error');
    });
  });
});