import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { SearchService } from '../../src/application/services/SearchService';
import { IndexingService } from '../../src/application/services/IndexingService';
import { AutocompleteService } from '../../src/application/services/AutocompleteService';
import { TrendingService } from '../../src/application/services/TrendingService';
import { SearchIndexEntity } from '../../src/domain/models/SearchIndex';
import { AutocompleteSuggestionEntity } from '../../src/domain/models/AutocompleteSuggestion';
import { TrendingTopicEntity } from '../../src/domain/models/TrendingTopic';
import { AiGatewayClient } from '../../src/infrastructure/clients/AiGatewayClient';
import { VectorDbClient } from '../../src/infrastructure/vectordb/VectorDbClient';
import { IndexEventProducer } from '../../src/infrastructure/messaging/IndexEventProducer';
import { Client } from '@elastic/elasticsearch';
import { createClient } from 'redis';

// Mock external dependencies
jest.mock('@elastic/elasticsearch');
jest.mock('redis');
jest.mock('../../src/infrastructure/clients/AiGatewayClient');
jest.mock('../../src/infrastructure/vectordb/VectorDbClient');
jest.mock('../../src/infrastructure/messaging/IndexEventProducer');

// Mock the metrics
jest.mock('../../src/infrastructure/observability/metrics', () => ({
  searchQps: {
    add: jest.fn(),
  },
  searchLatency: {
    record: jest.fn(),
  },
  indexLag: {
    record: jest.fn(),
  },
  indexFailures: {
    add: jest.fn(),
  },
  autocompleteHitRate: {
    record: jest.fn(),
  },
  trendingTopicsCount: {
    add: jest.fn(),
  },
  semanticDrift: {
    record: jest.fn(),
  },
}));

describe('Metrics', () => {
  let searchService: SearchService;
  let indexingService: IndexingService;
  let autocompleteService: AutocompleteService;
  let trendingService: TrendingService;
  let mockRedis: any;

  beforeEach(() => {
    // Clear all mocks
    jest.clearAllMocks();

    // Create mock instances
    mockRedis = {
      connect: jest.fn(),
      zrevrange: jest.fn(),
      zadd: jest.fn(),
      keys: jest.fn(),
      zscore: jest.fn(),
    };

    (createClient as jest.Mock).mockReturnValue(mockRedis);

    // Create service instances
    searchService = new SearchService();
    indexingService = new IndexingService();
    autocompleteService = new AutocompleteService();
    trendingService = new TrendingService();
  });

  describe('SearchService Metrics', () => {
    it('should record search metrics for successful full-text search', async () => {
      // Arrange
      const mockResponse: any = {
        hits: {
          hits: [
            {
              _id: 'content-123',
              _score: 0.95,
              _source: {
                canonicalId: 'canonical-123',
                type: 'posts',
                text: 'This is test content',
              },
              highlight: {},
            },
          ],
        },
      };

      const mockElasticsearch = new Client({}) as jest.Mocked<Client>;
      mockElasticsearch.search = jest.fn().mockResolvedValue(mockResponse);
      
      // We need to access the private elasticsearch property to mock it
      // This is a workaround for testing private properties
      (searchService as any).elasticsearch = mockElasticsearch;

      // Act
      const results = await searchService.search({
        query: 'test',
        type: 'posts',
        size: 10,
      });

      // Assert
      expect(results).toHaveLength(1);
      // Verify metrics were recorded
      const { searchQps, searchLatency } = await import('../../src/infrastructure/observability/metrics');
      expect(searchQps.add).toHaveBeenCalledWith(1, {
        search_type: 'full_text',
        content_type: 'posts',
      });
      expect(searchLatency.record).toHaveBeenCalledWith(
        expect.any(Number),
        {
          search_type: 'full_text',
          content_type: 'posts',
          success: 'true',
        }
      );
    });

    it('should record search metrics for failed search', async () => {
      // Arrange
      const mockElasticsearch = new Client({}) as jest.Mocked<Client>;
      mockElasticsearch.search = jest.fn().mockRejectedValue(new Error('Search failed'));
      
      // We need to access the private elasticsearch property to mock it
      (searchService as any).elasticsearch = mockElasticsearch;

      // Act & Assert
      await expect(searchService.search({
        query: 'test',
        type: 'posts',
        size: 10,
      })).rejects.toThrow('Search failed');

      // Verify metrics were recorded
      const { searchQps, searchLatency } = await import('../../src/infrastructure/observability/metrics');
      expect(searchLatency.record).toHaveBeenCalledWith(
        expect.any(Number),
        {
          search_type: 'full_text',
          content_type: 'posts',
          success: 'false',
        }
      );
    });
  });

  describe('IndexingService Metrics', () => {
    it('should record index lag metrics during indexing', async () => {
      // Arrange
      const searchIndex = SearchIndexEntity.create(
        'content-123',
        'posts',
        'This is test content',
        undefined,
        { searchVisibility: true },
        { viewCount: 10, likeCount: 5, shareCount: 2 },
        'user-456',
        { category: 'test' }
      );

      const mockElasticsearch = new Client({}) as jest.Mocked<Client>;
      mockElasticsearch.index = jest.fn().mockResolvedValue({});
      
      const mockIndexEventProducer = new IndexEventProducer() as jest.Mocked<IndexEventProducer>;
      mockIndexEventProducer.sendIndexEvent = jest.fn().mockResolvedValue(undefined);
      
      (indexingService as any).elasticsearch = mockElasticsearch;
      (indexingService as any).indexEventProducer = mockIndexEventProducer;

      // Act
      await indexingService.indexContent({
        content: searchIndex
      });

      // Assert
      const { indexLag } = await import('../../src/infrastructure/observability/metrics');
      expect(indexLag.record).toHaveBeenCalledWith(
        expect.any(Number),
        {
          content_type: 'posts',
          operation: 'index',
        }
      );
    });

    it('should record failure metrics when indexing fails', async () => {
      // Arrange
      const searchIndex = SearchIndexEntity.create(
        'content-123',
        'posts',
        'This is test content',
        undefined,
        { searchVisibility: true },
        { viewCount: 10, likeCount: 5, shareCount: 2 },
        'user-456',
        { category: 'test' }
      );

      const mockElasticsearch = new Client({}) as jest.Mocked<Client>;
      mockElasticsearch.index = jest.fn().mockRejectedValue(new Error('Indexing failed'));
      
      (indexingService as any).elasticsearch = mockElasticsearch;

      // Act & Assert
      await expect(indexingService.indexContent({
        content: searchIndex
      })).rejects.toThrow('Indexing failed');

      // Verify metrics were recorded
      const { indexFailures } = await import('../../src/infrastructure/observability/metrics');
      expect(indexFailures.add).toHaveBeenCalledWith(1, {
        content_type: 'posts',
        operation: 'index',
        error_type: 'indexing_error',
      });
    });
  });

  describe('AutocompleteService Metrics', () => {
    it('should record hit rate metrics for successful autocomplete', async () => {
      // Arrange
      mockRedis.zrevrange.mockResolvedValue([
        'test suggestion 1', '0.95',
        'test suggestion 2', '0.87',
      ]);

      // Act
      const results = await autocompleteService.getSuggestions({
        query: 'test',
        type: 'posts',
        limit: 10,
      });

      // Assert
      expect(results).toHaveLength(2);
      const { autocompleteHitRate } = await import('../../src/infrastructure/observability/metrics');
      expect(autocompleteHitRate.record).toHaveBeenCalledWith(100, {
        query_length: 4,
        content_type: 'posts',
      });
    });

    it('should record hit rate metrics for failed autocomplete', async () => {
      // Arrange
      mockRedis.zrevrange.mockRejectedValue(new Error('Redis error'));

      // Act & Assert
      await expect(autocompleteService.getSuggestions({
        query: 'test',
        type: 'posts',
        limit: 10,
      })).rejects.toThrow('Autocomplete failed');

      // Verify metrics were recorded
      const { autocompleteHitRate } = await import('../../src/infrastructure/observability/metrics');
      expect(autocompleteHitRate.record).toHaveBeenCalledWith(0, {
        query_length: 4,
        content_type: 'posts',
        success: 'false',
      });
    });
  });

  describe('TrendingService Metrics', () => {
    it('should record trending topics count metrics', async () => {
      // Arrange
      const mockTrendingTopics = [
        TrendingTopicEntity.create('trending topic 1', 'posts', 100, 500, 'global'),
        TrendingTopicEntity.create('trending topic 2', 'posts', 80, 400, 'global'),
      ];

      // Mock the private calculateTrendingTopics method
      (trendingService as any).calculateTrendingTopics = jest.fn().mockResolvedValue(mockTrendingTopics);

      // Act
      const results = await trendingService.getTrendingTopics({
        scope: 'global',
        type: 'posts',
        limit: 10,
      });

      // Assert
      expect(results).toHaveLength(2);
      const { trendingTopicsCount } = await import('../../src/infrastructure/observability/metrics');
      expect(trendingTopicsCount.add).toHaveBeenCalledWith(2, {
        scope: 'global',
        content_type: 'posts',
      });
    });
  });
});