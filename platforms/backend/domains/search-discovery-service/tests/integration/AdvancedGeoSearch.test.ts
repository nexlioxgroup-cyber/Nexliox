import { describe, it, expect, beforeAll, afterAll, jest } from '@jest/globals';
import fastify from 'fastify';
import { SearchController } from '../../src/presentation/controllers/SearchController';
import { Client } from '@elastic/elasticsearch';
import { createClient } from 'redis';

// Mock external dependencies
jest.mock('@elastic/elasticsearch');
jest.mock('redis');

describe('Advanced Geo-Search Integration', () => {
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

  describe('GET /search with advanced geo-search parameters', () => {
    it('should accept polygonPoints parameter', async () => {
      // Arrange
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
        url: '/search?q=restaurants&polygonPoints=[{"lat":40.7128,"lon":-74.0060},{"lat":40.7128,"lon":-73.9352},{"lat":40.7831,"lon":-73.9352},{"lat":40.7831,"lon":-74.0060}]'
      });

      // Assert
      expect(response.statusCode).toBe(200);
    });

    it('should accept bounding box parameters', async () => {
      // Arrange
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
        url: '/search?q=hotels&topLeftLat=40.7831&topLeftLon=-74.0060&bottomRightLat=40.7128&bottomRightLon=-73.9352'
      });

      // Assert
      expect(response.statusCode).toBe(200);
    });

    it('should accept geo-shape parameters', async () => {
      // Arrange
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
        url: '/search?q=parks&geoShapeType=polygon&geoShapeCoordinates=[[[-74.0060,40.7128],[-73.9352,40.7128],[-73.9352,40.7831],[-74.0060,40.7831],[-74.0060,40.7128]]]'
      });

      // Assert
      expect(response.statusCode).toBe(200);
    });

    it('should handle invalid polygonPoints gracefully', async () => {
      // Arrange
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
        url: '/search?q=restaurants&polygonPoints=invalid-json'
      });

      // Assert
      expect(response.statusCode).toBe(200); // Should still work but ignore invalid polygon
    });

    it('should handle invalid geoShapeType gracefully', async () => {
      // Arrange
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
        url: '/search?q=parks&geoShapeType=invalidtype&geoShapeCoordinates=[[[-74.0060,40.7128],[-73.9352,40.7128]]]'
      });

      // Assert
      expect(response.statusCode).toBe(200); // Should still work but ignore invalid geoShape
    });
  });
});