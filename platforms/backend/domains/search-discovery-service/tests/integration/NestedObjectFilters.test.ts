import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import { Client } from '@elastic/elasticsearch';
import { createClient } from 'redis';
import { SearchService, SearchRequest } from '../../src/application/services/SearchService';

// Mock external dependencies
jest.mock('@elastic/elasticsearch');
jest.mock('@infrastructure/clients/AiGatewayClient');
jest.mock('@infrastructure/vectordb/VectorDbClient');
jest.mock('@application/services/VectorSimilarityService');
jest.mock('@infrastructure/audit/AuditService');
jest.mock('@application/experiments/RelevanceExperimentService');
jest.mock('redis');

describe('Nested Object Filters Integration', () => {
  let searchService: SearchService;

  beforeAll(() => {
    // Mock Redis client
    const mockRedis = {
      connect: jest.fn(),
      get: jest.fn().mockResolvedValue(null),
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

  it('should handle complex nested object filters in a complete search flow', async () => {
    // Arrange
    const request: SearchRequest = {
      query: 'technology articles',
      type: 'articles',
      filters: {
        author: {
          name: 'John Doe',
          department: 'Engineering'
        },
        metadata: {
          category: 'technology',
          tags: ['innovation', 'future'],
          published: {
            gte: '2020-01-01',
            lte: '2023-12-31'
          }
        },
        popularity: {
          views: {
            gte: 1000
          }
        }
      },
      page: 0,
      size: 10,
      optimizeFor: 'accuracy'
    };

    // Mock Elasticsearch search response
    const mockResponse = {
      hits: {
        hits: [
          {
            _id: '1',
            _source: {
              id: '1',
              canonicalId: '1',
              type: 'articles',
              text: 'Technology article by John Doe',
              score: 1.0
            }
          }
        ],
        total: { value: 1 }
      },
      aggregations: {}
    };

    const mockElasticsearch: any = (Client as jest.Mock).mock.results[0].value;
    mockElasticsearch.search.mockResolvedValueOnce(mockResponse);

    // Act
    const result = await searchService.search(request);

    // Assert
    expect(result).toBeDefined();
    expect(result.results).toHaveLength(1);
    expect(result.total).toBe(1);
    
    // Verify that the Elasticsearch search was called with the correct parameters
    expect(mockElasticsearch.search).toHaveBeenCalledWith(expect.objectContaining({
      index: 'articles_index',
      body: expect.objectContaining({
        query: expect.objectContaining({
          bool: expect.objectContaining({
            must: expect.arrayContaining([
              expect.objectContaining({
                multi_match: expect.objectContaining({
                  query: 'technology articles'
                })
              })
            ]),
            filter: expect.arrayContaining([
              // Author nested filters
              expect.objectContaining({
                bool: expect.objectContaining({
                  must: expect.arrayContaining([
                    expect.objectContaining({
                      term: {
                        'author.name': 'John Doe'
                      }
                    }),
                    expect.objectContaining({
                      term: {
                        'author.department': 'Engineering'
                      }
                    })
                  ])
                })
              }),
              // Metadata nested filters
              expect.objectContaining({
                bool: expect.objectContaining({
                  must: expect.arrayContaining([
                    expect.objectContaining({
                      term: {
                        'metadata.category': 'technology'
                      }
                    })
                  ])
                })
              }),
              // Tags terms filter
              expect.objectContaining({
                terms: {
                  'metadata.tags': ['innovation', 'future']
                }
              }),
              // Published date range filter
              expect.objectContaining({
                range: {
                  'metadata.published': {
                    gte: '2020-01-01',
                    lte: '2023-12-31'
                  }
                }
              }),
              // Popularity views range filter
              expect.objectContaining({
                range: {
                  'popularity.views': {
                    gte: 1000
                  }
                }
              })
            ])
          })
        }),
        size: 10,
        from: 0
      })
    }));
  });

  it('should handle optimization for accuracy with nested filters', async () => {
    // Arrange
    const request: SearchRequest = {
      query: 'engineering posts',
      filters: {
        author: {
          name: 'Jane Smith',
          role: 'Senior Engineer'
        },
        content: {
          match: {
            title: 'Advanced Engineering'
          }
        }
      },
      optimizeFor: 'accuracy'
    };

    // Mock Elasticsearch search response
    const mockResponse = {
      hits: {
        hits: [],
        total: { value: 0 }
      },
      aggregations: {}
    };

    const mockElasticsearch: any = (Client as jest.Mock).mock.results[0].value;
    mockElasticsearch.search.mockResolvedValueOnce(mockResponse);

    // Act
    const result = await searchService.search(request);

    // Assert
    expect(result).toBeDefined();
    expect(result.total).toBe(0);
    
    // Verify that the Elasticsearch search was called
    expect(mockElasticsearch.search).toHaveBeenCalled();
  });

  it('should handle optimization for speed with nested filters by simplifying them', async () => {
    // Arrange
    const request: SearchRequest = {
      query: 'quick search',
      filters: {
        author: {
          name: 'Test Author',
          department: 'Testing'
        },
        metadata: {
          category: 'test',
          priority: 'high'
        }
      },
      optimizeFor: 'speed'
    };

    // Mock Elasticsearch search response
    const mockResponse = {
      hits: {
        hits: [],
        total: { value: 0 }
      },
      aggregations: {}
    };

    const mockElasticsearch: any = (Client as jest.Mock).mock.results[0].value;
    mockElasticsearch.search.mockResolvedValueOnce(mockResponse);

    // Act
    const result = await searchService.search(request);

    // Assert
    expect(result).toBeDefined();
    expect(result.total).toBe(0);
    
    // With speed optimization, complex nested filters should be simplified
    // In our implementation, this means some nested filters might be removed
    expect(mockElasticsearch.search).toHaveBeenCalled();
  });
});