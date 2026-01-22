import { describe, it, expect, beforeEach, jest, afterEach } from '@jest/globals';
import { SearchService } from '../../src/application/services/SearchService';
import { Client } from '@elastic/elasticsearch';
import { AiGatewayClient } from '../../src/infrastructure/clients/AiGatewayClient';
import { VectorDbClient } from '../../src/infrastructure/vectordb/VectorDbClient';
import { VectorSimilarityService } from '../../src/application/services/VectorSimilarityService';
import { AuditService } from '../../src/infrastructure/audit/AuditService';
import { RelevanceExperimentService } from '../../src/application/experiments/RelevanceExperimentService';
import { createClient } from 'redis';

// Mock external dependencies
jest.mock('@elastic/elasticsearch');
jest.mock('@infrastructure/clients/AiGatewayClient');
jest.mock('@infrastructure/vectordb/VectorDbClient');
jest.mock('@application/services/VectorSimilarityService');
jest.mock('@infrastructure/audit/AuditService');
jest.mock('@application/experiments/RelevanceExperimentService');
jest.mock('redis');

describe('SearchService Caching', () => {
  let searchService: SearchService;
  let mockRedis: any;
  let mockElasticsearch: any;

  beforeEach(() => {
    // Clear all mocks
    jest.clearAllMocks();

    // Create mock Redis client
    mockRedis = {
      connect: jest.fn(),
      get: jest.fn(),
      setEx: jest.fn(),
      flushAll: jest.fn(),
    };

    // Mock Redis createClient
    (createClient as jest.Mock).mockReturnValue(mockRedis);

    // Create mock Elasticsearch client
    mockElasticsearch = {
      search: jest.fn(),
      mget: jest.fn(),
    };

    // Mock Elasticsearch Client constructor
    (Client as jest.Mock).mockImplementation(() => mockElasticsearch);

    // Mock other dependencies
    (AiGatewayClient as jest.Mock).mockImplementation(() => ({
      rankCandidates: jest.fn(),
    }));

    (VectorDbClient as jest.Mock).mockImplementation(() => ({
      search: jest.fn(),
    }));

    (VectorSimilarityService as jest.Mock).mockImplementation(() => ({
      enhancedSearch: jest.fn(),
    }));

    (AuditService as jest.Mock).mockImplementation(() => ({
      logSearchQuery: jest.fn(),
    }));

    (RelevanceExperimentService as unknown as jest.Mock).mockImplementation(() => ({
      getRelevanceConfig: jest.fn(),
    }));

    // Create service instance
    searchService = new SearchService();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Search Caching', () => {
    it('should cache search results and retrieve from cache on subsequent requests', async () => {
      // Arrange
      const searchRequest = {
        query: 'test query',
        type: 'posts',
        page: 0,
        size: 10
      };

      const mockSearchResponse = {
        hits: {
          hits: [
            {
              _id: '1',
              _source: {
                canonicalId: 'post-1',
                type: 'posts',
                text: 'Test post content',
              },
              _score: 1.0,
              highlight: {}
            }
          ],
          total: { value: 1 }
        },
        aggregations: {}
      };

      // First call: cache miss
      mockRedis.get.mockResolvedValueOnce(null); // Cache miss
      mockElasticsearch.search.mockResolvedValueOnce(mockSearchResponse);
      mockRedis.setEx.mockResolvedValueOnce('OK');

      // Act - First search
      const firstResult = await searchService.search(searchRequest);

      // Assert - First search
      expect(firstResult.results).toHaveLength(1);
      expect(firstResult.results[0].id).toBe('1');
      expect(mockRedis.get).toHaveBeenCalledWith(expect.stringContaining('search_cache:'));
      expect(mockElasticsearch.search).toHaveBeenCalled();
      expect(mockRedis.setEx).toHaveBeenCalledWith(
        expect.stringContaining('search_cache:'),
        expect.any(Number),
        expect.any(String)
      );

      // Reset mocks for second call
      mockRedis.get.mockClear();
      mockElasticsearch.search.mockClear();
      mockRedis.setEx.mockClear();

      // Second call: cache hit
      const cachedResponse = JSON.stringify({
        results: [{
          id: '1',
          canonicalId: 'post-1',
          type: 'posts',
          text: 'Test post content',
          score: 1.0,
          highlights: {}
        }],
        total: 1
      });
      mockRedis.get.mockResolvedValueOnce(cachedResponse); // Cache hit

      // Act - Second search
      const secondResult = await searchService.search(searchRequest);

      // Assert - Second search
      expect(secondResult.results).toHaveLength(1);
      expect(secondResult.results[0].id).toBe('1');
      expect(mockRedis.get).toHaveBeenCalledWith(expect.stringContaining('search_cache:'));
      expect(mockElasticsearch.search).not.toHaveBeenCalled(); // Should not call Elasticsearch
      expect(mockRedis.setEx).not.toHaveBeenCalled(); // Should not set cache again
    });

    it('should handle cache read errors gracefully', async () => {
      // Arrange
      const searchRequest = {
        query: 'test query',
        type: 'posts'
      };

      const mockSearchResponse = {
        hits: {
          hits: [
            {
              _id: '1',
              _source: {
                canonicalId: 'post-1',
                type: 'posts',
                text: 'Test post content',
              },
              _score: 1.0,
              highlight: {}
            }
          ],
          total: { value: 1 }
        },
        aggregations: {}
      };

      // Cache read error
      mockRedis.get.mockRejectedValueOnce(new Error('Cache read error'));
      mockElasticsearch.search.mockResolvedValueOnce(mockSearchResponse);
      mockRedis.setEx.mockResolvedValueOnce('OK');

      // Act
      const result = await searchService.search(searchRequest);

      // Assert
      expect(result.results).toHaveLength(1);
      expect(result.results[0].id).toBe('1');
      expect(mockElasticsearch.search).toHaveBeenCalled();
      expect(mockRedis.setEx).toHaveBeenCalledWith(
        expect.stringContaining('search_cache:'),
        expect.any(Number),
        expect.any(String)
      );
    });

    it('should handle cache write errors gracefully', async () => {
      // Arrange
      const searchRequest = {
        query: 'test query',
        type: 'posts'
      };

      const mockSearchResponse = {
        hits: {
          hits: [
            {
              _id: '1',
              _source: {
                canonicalId: 'post-1',
                type: 'posts',
                text: 'Test post content',
              },
              _score: 1.0,
              highlight: {}
            }
          ],
          total: { value: 1 }
        },
        aggregations: {}
      };

      mockRedis.get.mockResolvedValueOnce(null); // Cache miss
      mockElasticsearch.search.mockResolvedValueOnce(mockSearchResponse);
      mockRedis.setEx.mockRejectedValueOnce(new Error('Cache write error'));

      // Act
      const result = await searchService.search(searchRequest);

      // Assert
      expect(result.results).toHaveLength(1);
      expect(result.results[0].id).toBe('1');
      expect(mockElasticsearch.search).toHaveBeenCalled();
    });
  });

  describe('Semantic Search Caching', () => {
    it('should cache semantic search results and retrieve from cache on subsequent requests', async () => {
      // Arrange
      const semanticSearchRequest = {
        queryVector: [0.1, 0.2, 0.3, 0.4, 0.5],
        type: 'documents',
        page: 0,
        size: 10
      };

      const mockVectorResults = [
        { id: '1', score: 0.95 }
      ];

      const mockElasticsearchResponse = {
        docs: [
          {
            _id: '1',
            _source: {
              canonicalId: 'doc-1',
              type: 'documents',
              text: 'Test document content',
            },
            found: true
          }
        ]
      };

      // First call: cache miss
      mockRedis.get.mockResolvedValueOnce(null); // Cache miss
      (VectorSimilarityService as jest.Mock).mockImplementation(() => ({
        enhancedSearch: jest.fn().mockResolvedValueOnce(mockVectorResults as never)
      }));
      mockElasticsearch.mget.mockResolvedValueOnce(mockElasticsearchResponse);
      mockRedis.setEx.mockResolvedValueOnce('OK');

      // Act - First semantic search
      const firstResult = await searchService.semanticSearch(semanticSearchRequest);

      // Assert - First semantic search
      expect(firstResult).toHaveLength(1);
      expect(firstResult[0].id).toBe('1');
      expect(mockRedis.get).toHaveBeenCalledWith(expect.stringContaining('semantic_cache:'));
      expect(mockRedis.setEx).toHaveBeenCalledWith(
        expect.stringContaining('semantic_cache:'),
        expect.any(Number),
        expect.any(String)
      );

      // Reset mocks for second call
      mockRedis.get.mockClear();
      mockRedis.setEx.mockClear();

      // Second call: cache hit
      const cachedResponse = JSON.stringify([{
        id: '1',
        canonicalId: 'doc-1',
        type: 'documents',
        text: 'Test document content',
        score: 0.95,
        highlights: {}
      }]);
      mockRedis.get.mockResolvedValueOnce(cachedResponse); // Cache hit

      // Act - Second semantic search
      const secondResult = await searchService.semanticSearch(semanticSearchRequest);

      // Assert - Second semantic search
      expect(secondResult).toHaveLength(1);
      expect(secondResult[0].id).toBe('1');
      expect(mockRedis.get).toHaveBeenCalledWith(expect.stringContaining('semantic_cache:'));
      expect(mockRedis.setEx).not.toHaveBeenCalled(); // Should not set cache again
    });
  });

  describe('Cache Invalidation', () => {
    it('should invalidate cache for specific content', async () => {
      // Arrange
      mockRedis.flushAll.mockResolvedValueOnce('OK');

      // Act
      await (searchService as any).invalidateAllCache();

      // Assert
      expect(mockRedis.flushAll).toHaveBeenCalled();
    });
  });

  describe('Cache Warming', () => {
    it('should warm cache with popular queries', async () => {
      // Arrange
      const popularQueries = [
        { query: 'technology', type: 'posts' },
        { query: 'ai', type: 'documents' }
      ];

      const mockSearchResponse = {
        hits: {
          hits: [
            {
              _id: '1',
              _source: {
                canonicalId: 'post-1',
                type: 'posts',
                text: 'Test post content',
              },
              _score: 1.0,
              highlight: {}
            }
          ],
          total: { value: 1 }
        },
        aggregations: {}
      };

      mockRedis.get.mockResolvedValue(null); // Always cache miss for warming
      mockElasticsearch.search.mockResolvedValue(mockSearchResponse);
      mockRedis.setEx.mockResolvedValue('OK');

      // Act
      await (searchService as any).warmCacheWithPopularQueries(popularQueries);

      // Assert
      expect(mockElasticsearch.search).toHaveBeenCalledTimes(2);
      expect(mockRedis.setEx).toHaveBeenCalledTimes(2);
    });

    it('should warm semantic cache with popular queries', async () => {
      // Arrange
      const popularQueries = [
        { queryVector: [0.1, 0.2, 0.3], type: 'documents' },
        { queryVector: [0.4, 0.5, 0.6], type: 'posts' }
      ];

      const mockVectorResults = [
        { id: '1', score: 0.95 }
      ];

      const mockElasticsearchResponse = {
        docs: [
          {
            _id: '1',
            _source: {
              canonicalId: 'doc-1',
              type: 'documents',
              text: 'Test document content',
            },
            found: true
          }
        ]
      };

      mockRedis.get.mockResolvedValue(null); // Always cache miss for warming
      (VectorSimilarityService as jest.Mock).mockImplementation(() => ({
        enhancedSearch: jest.fn().mockResolvedValueOnce(mockVectorResults as never)
      }));
      mockElasticsearch.mget.mockResolvedValue(mockElasticsearchResponse);
      mockRedis.setEx.mockResolvedValue('OK');

      // Act
      await (searchService as any).warmCacheWithPopularSemanticQueries(popularQueries);

      // Assert
      expect(mockRedis.setEx).toHaveBeenCalledTimes(2);
    });
  });

  describe('Cache TTL Configuration', () => {
    it('should use appropriate TTL for different content types', () => {
      // Act & Assert
      const ttlPosts = (searchService as any).getCacheTTL('posts');
      const ttlNews = (searchService as any).getCacheTTL('news');
      const ttlUsers = (searchService as any).getCacheTTL('users');
      const ttlDefault = (searchService as any).getCacheTTL('unknown');

      expect(ttlPosts).toBe(3600); // 1 hour
      expect(ttlNews).toBe(300); // 5 minutes
      expect(ttlUsers).toBe(600); // 10 minutes
      expect(ttlDefault).toBe(1800); // 30 minutes
    });
  });
});