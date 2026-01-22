import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { SearchService, SearchRequest } from '../../src/application/services/SearchService';

// Mock external dependencies
jest.mock('@elastic/elasticsearch');
jest.mock('@infrastructure/clients/AiGatewayClient');
jest.mock('@infrastructure/vectordb/VectorDbClient');
jest.mock('@application/services/VectorSimilarityService');
jest.mock('@infrastructure/audit/AuditService');
jest.mock('@application/experiments/RelevanceExperimentService');
jest.mock('redis');

describe('SearchService Performance Optimization', () => {
  let searchService: SearchService;

  beforeEach(() => {
    // Clear all mocks
    jest.clearAllMocks();
    
    // Create service instance
    searchService = new SearchService();
  });

  it('should preprocess filters for speed optimization', async () => {
    // Arrange
    const request: SearchRequest = {
      query: 'test',
      filters: {
        simple: 'value',
        array: ['a', 'b', 'c'],
        nested: { key: 'value' },
        range: { gte: 10, lte: 20 }
      },
      optimizeFor: 'speed'
    };

    // Act
    const result = (searchService as any).preprocessFilters(request.filters, request.optimizeFor);

    // Assert
    expect(result).toEqual({
      simple: 'value',
      array: ['a', 'b', 'c']
    });
    expect(result).not.toHaveProperty('nested');
    expect(result).not.toHaveProperty('range');
  });

  it('should preprocess filters for accuracy optimization', async () => {
    // Arrange
    const request: SearchRequest = {
      query: 'test',
      filters: {
        simple: 'value',
        array: ['a', 'b', 'c'],
        nested: { key: 'value' },
        range: { gte: 10, lte: 20 }
      },
      optimizeFor: 'accuracy'
    };

    // Act
    const result = (searchService as any).preprocessFilters(request.filters, request.optimizeFor);

    // Assert
    expect(result).toEqual({
      simple: 'value',
      array: ['a', 'b', 'c'],
      nested: { key: 'value' },
      range: { gte: 10, lte: 20 }
    });
  });

  it('should limit large arrays for performance', async () => {
    // Arrange
    const largeArray = Array.from({ length: 150 }, (_, i) => `value${i}`);
    const request: SearchRequest = {
      query: 'test',
      filters: {
        largeArray
      }
    };

    // Mock Elasticsearch search
    const mockElasticsearch: any = (require('@elastic/elasticsearch').Client as jest.Mock).mock.results[0].value;
    mockElasticsearch.search.mockResolvedValueOnce({
      hits: {
        hits: [],
        total: { value: 0 }
      },
      aggregations: {}
    });

    // Act
    await searchService.search(request);

    // Assert
    expect(mockElasticsearch.search).toHaveBeenCalledWith(expect.objectContaining({
      body: expect.objectContaining({
        query: expect.objectContaining({
          bool: expect.objectContaining({
            filter: expect.arrayContaining([
              expect.objectContaining({
                terms: expect.objectContaining({
                  largeArray: expect.arrayContaining([
                    'value0',
                    'value1',
                    'value99'
                  ])
                })
              })
            ])
          })
        })
      })
    }));

    // Check that the array was limited to 100 elements
    const call = mockElasticsearch.search.mock.calls[0][0];
    const termsFilter = call.body.query.bool.filter.find((f: any) => f.terms && f.terms.largeArray);
    expect(termsFilter.terms.largeArray).toHaveLength(100);
  });

  it('should apply speed optimization to aggregations', async () => {
    // Arrange
    const request: SearchRequest = {
      query: 'test',
      aggregations: [
        {
          name: 'categories',
          type: 'terms',
          field: 'category',
          size: 20
        }
      ],
      optimizeFor: 'speed'
    };

    // Mock Elasticsearch search
    const mockElasticsearch: any = (require('@elastic/elasticsearch').Client as jest.Mock).mock.results[0].value;
    mockElasticsearch.search.mockResolvedValueOnce({
      hits: {
        hits: [],
        total: { value: 0 }
      },
      aggregations: {}
    });

    // Act
    await searchService.search(request);

    // Assert
    expect(mockElasticsearch.search).toHaveBeenCalledWith(expect.objectContaining({
      body: expect.objectContaining({
        aggs: expect.objectContaining({
          categories: expect.objectContaining({
            terms: expect.objectContaining({
              size: 5 // Limited to 5 for speed optimization
            })
          })
        })
      })
    }));
  });

  it('should add profiling when requested', async () => {
    // Arrange
    const request: SearchRequest = {
      query: 'test',
      profileQuery: true
    };

    // Mock Elasticsearch search
    const mockElasticsearch: any = (require('@elastic/elasticsearch').Client as jest.Mock).mock.results[0].value;
    mockElasticsearch.search.mockResolvedValueOnce({
      hits: {
        hits: [],
        total: { value: 0 }
      },
      aggregations: {},
      profile: {
        shards: []
      }
    });

    // Act
    const result = await searchService.search(request);

    // Assert
    expect(mockElasticsearch.search).toHaveBeenCalledWith(expect.objectContaining({
      body: expect.objectContaining({
        profile: true
      })
    }));
  });

  it('should record optimization metrics', async () => {
    // Arrange
    const request: SearchRequest = {
      query: 'test',
      optimizeFor: 'speed'
    };

    // Mock Elasticsearch search
    const mockElasticsearch: any = (require('@elastic/elasticsearch').Client as jest.Mock).mock.results[0].value;
    mockElasticsearch.search.mockResolvedValueOnce({
      hits: {
        hits: [],
        total: { value: 0 }
      },
      aggregations: {}
    });

    // Mock metrics
    const mockSearchLatency = {
      record: jest.fn()
    };
    jest.mock('@infrastructure/observability/metrics', () => ({
      searchQps: { add: jest.fn() },
      searchLatency: mockSearchLatency,
      autocompleteHitRate: { record: jest.fn() }
    }));

    // Act
    await searchService.search(request);

    // Assert
    expect(mockSearchLatency.record).toHaveBeenCalledWith(
      expect.any(Number),
      expect.objectContaining({
        optimization: 'speed'
      })
    );
  });
});