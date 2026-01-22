import { describe, it, expect, beforeAll, afterAll, jest } from '@jest/globals';
import { SearchService } from '../../src/application/services/SearchService';
import { Client } from '@elastic/elasticsearch';
import { createClient } from 'redis';

// Mock external dependencies
jest.mock('@elastic/elasticsearch');
jest.mock('redis');

describe('Search Performance Tests', () => {
  let searchService: SearchService;

  beforeAll(() => {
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

    // Create service instance
    searchService = new SearchService();
  });

  afterAll(() => {
    jest.clearAllMocks();
  });

  describe('Basic Search Performance', () => {
    it('should perform basic search within acceptable latency', async () => {
      // Arrange
      const searchRequest = {
        query: 'performance test',
        type: 'posts',
        page: 0,
        size: 10
      };

      const mockSearchResponse = {
        hits: {
          hits: Array(10).fill(null).map((_, i) => ({
            _id: `${i}`,
            _source: {
              canonicalId: `post-${i}`,
              type: 'posts',
              text: `Test post content ${i}`,
            },
            _score: 1.0 + (i * 0.1),
            highlight: {}
          })),
          total: { value: 100 }
        },
        aggregations: {}
      };

      const mockElasticsearch: any = (Client as jest.Mock).mock.results[0].value;
      mockElasticsearch.search.mockResolvedValueOnce(mockSearchResponse);

      // Act
      const startTime = Date.now();
      const result = await searchService.search(searchRequest);
      const endTime = Date.now();
      const latency = endTime - startTime;

      // Assert
      expect(result.results).toHaveLength(10);
      expect(result.total).toBe(100);
      expect(latency).toBeLessThan(1000); // Should complete within 1 second
    });

    it('should handle concurrent searches efficiently', async () => {
      // Arrange
      const searchRequests = Array(5).fill(null).map((_, i) => ({
        query: `concurrent test ${i}`,
        type: 'posts',
        page: 0,
        size: 10
      }));

      const mockSearchResponse = {
        hits: {
          hits: Array(5).fill(null).map((_, i) => ({
            _id: `${i}`,
            _source: {
              canonicalId: `post-${i}`,
              type: 'posts',
              text: `Concurrent test post ${i}`,
            },
            _score: 1.0,
            highlight: {}
          })),
          total: { value: 50 }
        },
        aggregations: {}
      };

      const mockElasticsearch: any = (Client as jest.Mock).mock.results[0].value;
      mockElasticsearch.search.mockResolvedValueOnce(mockSearchResponse);

      // Act
      const startTime = Date.now();
      const promises = searchRequests.map(request => searchService.search(request));
      const results = await Promise.all(promises);
      const endTime = Date.now();
      const totalLatency = endTime - startTime;

      // Assert
      expect(results).toHaveLength(5);
      expect(totalLatency).toBeLessThan(2000); // Should complete all within 2 seconds
    });
  });

  describe('Complex Query Performance', () => {
    it('should handle faceted search with multiple aggregations efficiently', async () => {
      // Arrange
      const searchRequest = {
        query: 'complex faceted search',
        type: 'products',
        facets: {
          category: { size: 10 },
          brand: { size: 10 }
        },
        aggregations: [
          {
            name: 'price_ranges',
            type: 'range' as const,
            field: 'price',
            ranges: [
              { to: 50 },
              { from: 50, to: 100 },
              { from: 100 }
            ]
          },
          {
            name: 'categories',
            type: 'terms' as const,
            field: 'category',
            size: 10
          }
        ],
        page: 0,
        size: 20
      };

      const mockSearchResponse = {
        hits: {
          hits: Array(20).fill(null).map((_, i) => ({
            _id: `product-${i}`,
            _source: {
              canonicalId: `product-${i}`,
              type: 'products',
              text: `Product ${i} description`,
            },
            _score: 1.5,
            highlight: {}
          })),
          total: { value: 1000 }
        },
        aggregations: {
          price_ranges: {
            buckets: [
              { key: '*-50.0', doc_count: 300 },
              { key: '50.0-100.0', doc_count: 400 },
              { key: '100.0-*', doc_count: 300 }
            ]
          },
          categories: {
            buckets: [
              { key: 'electronics', doc_count: 250 },
              { key: 'clothing', doc_count: 200 },
              { key: 'books', doc_count: 150 }
            ]
          }
        }
      };

      const mockElasticsearch: any = (Client as jest.Mock).mock.results[0].value;
      mockElasticsearch.search.mockResolvedValueOnce(mockSearchResponse);

      // Act
      const startTime = Date.now();
      const result = await searchService.search(searchRequest);
      const endTime = Date.now();
      const latency = endTime - startTime;

      // Assert
      expect(result.results).toHaveLength(20);
      expect(result.total).toBe(1000);
      expect(result.aggregations).toBeDefined();
      expect(latency).toBeLessThan(1500); // Should complete within 1.5 seconds
    });

    it('should handle geo-search with distance calculations efficiently', async () => {
      // Arrange
      const searchRequest = {
        query: 'nearby restaurants',
        type: 'places',
        geoFilter: {
          latitude: 40.7128,
          longitude: -74.0060,
          radius: 10,
          unit: 'km' as const
        },
        aggregations: [
          {
            name: 'distance_ranges',
            type: 'geo_distance' as const,
            field: 'location',
            ranges: [
              { to: 1 },
              { from: 1, to: 5 },
              { from: 5, to: 10 },
              { from: 10 }
            ]
          }
        ],
        page: 0,
        size: 15
      };

      const mockSearchResponse = {
        hits: {
          hits: Array(15).fill(null).map((_, i) => ({
            _id: `place-${i}`,
            _source: {
              canonicalId: `place-${i}`,
              type: 'places',
              text: `Restaurant ${i}`,
            },
            _score: 2.0 - (i * 0.1),
            highlight: {}
          })),
          total: { value: 150 }
        },
        aggregations: {
          distance_ranges: {
            buckets: [
              { key: '*-1.0', doc_count: 5 },
              { key: '1.0-5.0', doc_count: 50 },
              { key: '5.0-10.0', doc_count: 75 },
              { key: '10.0-*', doc_count: 20 }
            ]
          }
        }
      };

      const mockElasticsearch: any = (Client as jest.Mock).mock.results[0].value;
      mockElasticsearch.search.mockResolvedValueOnce(mockSearchResponse);

      // Act
      const startTime = Date.now();
      const result = await searchService.search(searchRequest);
      const endTime = Date.now();
      const latency = endTime - startTime;

      // Assert
      expect(result.results).toHaveLength(15);
      expect(result.total).toBe(150);
      expect(latency).toBeLessThan(1200); // Should complete within 1.2 seconds
    });
  });

  describe('Semantic Search Performance', () => {
    it('should perform semantic search within acceptable latency', async () => {
      // Arrange
      const semanticSearchRequest = {
        queryVector: Array(128).fill(0.1),
        type: 'documents',
        page: 0,
        size: 10
      };

      const mockVectorResults = Array(10).fill(null).map((_, i) => ({
        id: `doc-${i}`,
        score: 0.9 - (i * 0.05)
      }));

      const mockElasticsearchResponse = {
        docs: Array(10).fill(null).map((_, i) => ({
          _id: `doc-${i}`,
          _source: {
            canonicalId: `doc-${i}`,
            type: 'documents',
            text: `Document ${i} content`,
          },
          found: true
        }))
      };

      // Mock the dependencies
      jest.mock('@application/services/VectorSimilarityService', () => {
        return {
          VectorSimilarityService: jest.fn().mockImplementation(() => ({
            enhancedSearch: jest.fn().mockImplementation(() => Promise.resolve(mockVectorResults))
          }))
        };
      });

      const mockElasticsearch: any = (Client as jest.Mock).mock.results[0].value;
      mockElasticsearch.search.mockResolvedValueOnce(mockVectorResults);
      mockElasticsearch.mget.mockResolvedValueOnce(mockElasticsearchResponse);

      // Act
      const startTime = Date.now();
      const result = await searchService.semanticSearch(semanticSearchRequest);
      const endTime = Date.now();
      const latency = endTime - startTime;

      // Assert
      expect(result).toHaveLength(10);
      expect(latency).toBeLessThan(2000); // Should complete within 2 seconds
    });
  });

  describe('Caching Performance', () => {
    it('should demonstrate improved performance with caching', async () => {
      // Arrange
      const searchRequest = {
        query: 'cache performance test',
        type: 'articles',
        page: 0,
        size: 10
      };

      const mockSearchResponse = {
        hits: {
          hits: Array(10).fill(null).map((_, i) => ({
            _id: `article-${i}`,
            _source: {
              canonicalId: `article-${i}`,
              type: 'articles',
              text: `Article ${i} content`,
            },
            _score: 1.0,
            highlight: {}
          })),
          total: { value: 100 }
        },
        aggregations: {}
      };

      const mockRedis: any = (createClient as jest.Mock).mock.results[0].value;
      mockRedis.get
        .mockImplementationOnce(() => Promise.resolve(null)) // First call: cache miss
        .mockImplementationOnce(() => Promise.resolve(JSON.stringify({
          results: Array(10).fill(null).map((_, i) => ({
            id: `article-${i}`,
            canonicalId: `article-${i}`,
            type: 'articles',
            text: `Article ${i} content`,
            score: 1.0,
            highlights: {}
          })),
          total: 100
        }))); // Second call: cache hit
      mockRedis.setEx.mockImplementation(() => Promise.resolve('OK'));

      const mockElasticsearch: any = (Client as jest.Mock).mock.results[0].value;
      mockElasticsearch.search.mockResolvedValueOnce(mockSearchResponse);

      // Act - First search (cache miss)
      const startTime1 = Date.now();
      const result1 = await searchService.search(searchRequest);
      const endTime1 = Date.now();
      const latency1 = endTime1 - startTime1;

      // Act - Second search (cache hit)
      const startTime2 = Date.now();
      const result2 = await searchService.search(searchRequest);
      const endTime2 = Date.now();
      const latency2 = endTime2 - startTime2;

      // Assert
      expect(result1.results).toHaveLength(10);
      expect(result2.results).toHaveLength(10);
      expect(latency2).toBeLessThan(latency1); // Second request should be faster
      expect(latency2).toBeLessThan(50); // Cache hit should be very fast
    });
  });

  describe('High Load Performance', () => {
    it('should maintain performance under high load', async () => {
      // Arrange
      const searchRequest = {
        query: 'high load test',
        type: 'posts',
        page: 0,
        size: 10
      };

      const mockSearchResponse = {
        hits: {
          hits: Array(10).fill(null).map((_, i) => ({
            _id: `post-${i}`,
            _source: {
              canonicalId: `post-${i}`,
              type: 'posts',
              text: `High load test post ${i}`,
            },
            _score: 1.0,
            highlight: {}
          })),
          total: { value: 10000 }
        },
        aggregations: {}
      };

      const mockElasticsearch: any = (Client as jest.Mock).mock.results[0].value;
      mockElasticsearch.search.mockResolvedValueOnce(mockSearchResponse);

      // Act - Run 50 concurrent searches
      const startTime = Date.now();
      const promises = Array(50).fill(null).map(() => searchService.search(searchRequest));
      const results = await Promise.all(promises);
      const endTime = Date.now();
      const totalLatency = endTime - startTime;

      // Assert
      expect(results).toHaveLength(50);
      expect(totalLatency).toBeLessThan(5000); // Should complete all within 5 seconds
      // Average latency per request should be reasonable
      const averageLatency = totalLatency / 50;
      expect(averageLatency).toBeLessThan(200); // Average < 200ms per request
    });
  });
});