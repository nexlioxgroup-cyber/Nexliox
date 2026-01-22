import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { SearchService, AggregationRequest } from '../../src/application/services/SearchService';

// Mock external dependencies
jest.mock('@elastic/elasticsearch');
jest.mock('@infrastructure/clients/AiGatewayClient');
jest.mock('@infrastructure/vectordb/VectorDbClient');
jest.mock('@application/services/VectorSimilarityService');
jest.mock('@infrastructure/audit/AuditService');
jest.mock('@application/experiments/RelevanceExperimentService');
jest.mock('redis');

describe('Enhanced Faceted Search', () => {
  let searchService: SearchService;

  beforeEach(() => {
    // Clear all mocks
    jest.clearAllMocks();
    
    // Create service instance
    searchService = new SearchService();
  });

  it('should support significant_terms aggregation', async () => {
    // Arrange
    const aggregations: AggregationRequest[] = [
      {
        name: 'significant_categories',
        type: 'significant_terms',
        field: 'category',
        size: 5,
        minDocCountForSignificance: 10,
        backgroundFilter: {
          term: { 'privacyFlags.searchVisibility': true }
        }
      }
    ];

    // Mock Elasticsearch search
    const mockElasticsearch: any = (require('@elastic/elasticsearch').Client as jest.Mock).mock.results[0].value;
    mockElasticsearch.search.mockResolvedValueOnce({
      hits: {
        hits: [],
        total: { value: 0 }
      },
      aggregations: {
        significant_categories: {
          buckets: [
            { key: 'tech', doc_count: 15, score: 2.5 },
            { key: 'science', doc_count: 12, score: 2.1 }
          ]
        }
      }
    });

    // Act
    const result = await searchService.search({
      query: 'test',
      aggregations
    });

    // Assert
    expect(mockElasticsearch.search).toHaveBeenCalledWith(expect.objectContaining({
      body: expect.objectContaining({
        aggs: expect.objectContaining({
          significant_categories: expect.objectContaining({
            significant_terms: expect.objectContaining({
              field: 'category',
              size: 5,
              min_doc_count: 10,
              background_filter: {
                term: { 'privacyFlags.searchVisibility': true }
              }
            })
          })
        })
      })
    }));

    expect(result.aggregations).toHaveProperty('significant_categories');
  });

  it('should support cardinality aggregation', async () => {
    // Arrange
    const aggregations: AggregationRequest[] = [
      {
        name: 'unique_authors',
        type: 'cardinality',
        field: 'authorId'
      }
    ];

    // Mock Elasticsearch search
    const mockElasticsearch: any = (require('@elastic/elasticsearch').Client as jest.Mock).mock.results[0].value;
    mockElasticsearch.search.mockResolvedValueOnce({
      hits: {
        hits: [],
        total: { value: 0 }
      },
      aggregations: {
        unique_authors: {
          value: 1250
        }
      }
    });

    // Act
    const result = await searchService.search({
      query: 'test',
      aggregations
    });

    // Assert
    expect(mockElasticsearch.search).toHaveBeenCalledWith(expect.objectContaining({
      body: expect.objectContaining({
        aggs: expect.objectContaining({
          unique_authors: expect.objectContaining({
            cardinality: expect.objectContaining({
              field: 'authorId'
            })
          })
        })
      })
    }));

    expect(result.aggregations).toHaveProperty('unique_authors');
  });

  it('should support percentiles aggregation', async () => {
    // Arrange
    const aggregations: AggregationRequest[] = [
      {
        name: 'price_percentiles',
        type: 'percentiles',
        field: 'price',
        percents: [25, 50, 75, 90, 95]
      }
    ];

    // Mock Elasticsearch search
    const mockElasticsearch: any = (require('@elastic/elasticsearch').Client as jest.Mock).mock.results[0].value;
    mockElasticsearch.search.mockResolvedValueOnce({
      hits: {
        hits: [],
        total: { value: 0 }
      },
      aggregations: {
        price_percentiles: {
          values: {
            '25.0': 15.50,
            '50.0': 29.99,
            '75.0': 49.99,
            '90.0': 79.99,
            '95.0': 99.99
          }
        }
      }
    });

    // Act
    const result = await searchService.search({
      query: 'test',
      aggregations
    });

    // Assert
    expect(mockElasticsearch.search).toHaveBeenCalledWith(expect.objectContaining({
      body: expect.objectContaining({
        aggs: expect.objectContaining({
          price_percentiles: expect.objectContaining({
            percentiles: expect.objectContaining({
              field: 'price',
              percents: [25, 50, 75, 90, 95]
            })
          })
        })
      })
    }));

    expect(result.aggregations).toHaveProperty('price_percentiles');
  });

  it('should support nested aggregation', async () => {
    // Arrange
    const aggregations: AggregationRequest[] = [
      {
        name: 'nested_tags',
        type: 'nested',
        field: 'tag',
        nestedPath: 'tags'
      }
    ];

    // Mock Elasticsearch search
    const mockElasticsearch: any = (require('@elastic/elasticsearch').Client as jest.Mock).mock.results[0].value;
    mockElasticsearch.search.mockResolvedValueOnce({
      hits: {
        hits: [],
        total: { value: 0 }
      },
      aggregations: {
        nested_tags: {
          nested_terms: {
            buckets: [
              { key: 'javascript', doc_count: 45 },
              { key: 'typescript', doc_count: 38 }
            ]
          }
        }
      }
    });

    // Act
    const result = await searchService.search({
      query: 'test',
      aggregations
    });

    // Assert
    expect(mockElasticsearch.search).toHaveBeenCalledWith(expect.objectContaining({
      body: expect.objectContaining({
        aggs: expect.objectContaining({
          nested_tags: expect.objectContaining({
            nested: expect.objectContaining({
              path: 'tags'
            }),
            aggs: expect.objectContaining({
              nested_terms: expect.objectContaining({
                terms: expect.objectContaining({
                  field: 'tags.tag'
                })
              })
            })
          })
        })
      })
    }));

    expect(result.aggregations).toHaveProperty('nested_tags');
  });

  it('should support filter aggregation', async () => {
    // Arrange
    const aggregations: AggregationRequest[] = [
      {
        name: 'filtered_authors',
        type: 'filter',
        field: 'author',
        filterQuery: {
          range: {
            'timestamps.createdAt': {
              gte: '2023-01-01'
            }
          }
        }
      }
    ];

    // Mock Elasticsearch search
    const mockElasticsearch: any = (require('@elastic/elasticsearch').Client as jest.Mock).mock.results[0].value;
    mockElasticsearch.search.mockResolvedValueOnce({
      hits: {
        hits: [],
        total: { value: 0 }
      },
      aggregations: {
        filtered_authors: {
          doc_count: 120,
          filter_terms: {
            buckets: [
              { key: 'author1', doc_count: 15 },
              { key: 'author2', doc_count: 12 }
            ]
          }
        }
      }
    });

    // Act
    const result = await searchService.search({
      query: 'test',
      aggregations
    });

    // Assert
    expect(mockElasticsearch.search).toHaveBeenCalledWith(expect.objectContaining({
      body: expect.objectContaining({
        aggs: expect.objectContaining({
          filtered_authors: expect.objectContaining({
            filter: {
              range: {
                'timestamps.createdAt': {
                  gte: '2023-01-01'
                }
              }
            },
            aggs: expect.objectContaining({
              filter_terms: expect.objectContaining({
                terms: expect.objectContaining({
                  field: 'author'
                })
              })
            })
          })
        })
      })
    }));

    expect(result.aggregations).toHaveProperty('filtered_authors');
  });

  it('should support min, max, avg, and sum aggregations', async () => {
    // Arrange
    const aggregations: AggregationRequest[] = [
      {
        name: 'min_price',
        type: 'min',
        field: 'price'
      },
      {
        name: 'max_price',
        type: 'max',
        field: 'price'
      },
      {
        name: 'avg_price',
        type: 'avg',
        field: 'price'
      },
      {
        name: 'sum_price',
        type: 'sum',
        field: 'price'
      }
    ];

    // Mock Elasticsearch search
    const mockElasticsearch: any = (require('@elastic/elasticsearch').Client as jest.Mock).mock.results[0].value;
    mockElasticsearch.search.mockResolvedValueOnce({
      hits: {
        hits: [],
        total: { value: 0 }
      },
      aggregations: {
        min_price: { value: 5.99 },
        max_price: { value: 199.99 },
        avg_price: { value: 45.50 },
        sum_price: { value: 12345.67 }
      }
    });

    // Act
    const result = await searchService.search({
      query: 'test',
      aggregations
    });

    // Assert
    expect(mockElasticsearch.search).toHaveBeenCalledWith(expect.objectContaining({
      body: expect.objectContaining({
        aggs: expect.objectContaining({
          min_price: expect.objectContaining({
            min: expect.objectContaining({
              field: 'price'
            })
          }),
          max_price: expect.objectContaining({
            max: expect.objectContaining({
              field: 'price'
            })
          }),
          avg_price: expect.objectContaining({
            avg: expect.objectContaining({
              field: 'price'
            })
          }),
          sum_price: expect.objectContaining({
            sum: expect.objectContaining({
              field: 'price'
            })
          })
        })
      })
    }));

    expect(result.aggregations).toHaveProperty('min_price');
    expect(result.aggregations).toHaveProperty('max_price');
    expect(result.aggregations).toHaveProperty('avg_price');
    expect(result.aggregations).toHaveProperty('sum_price');
  });

  it('should support advanced terms aggregation options', async () => {
    // Arrange
    const aggregations: AggregationRequest[] = [
      {
        name: 'categories',
        type: 'terms',
        field: 'category',
        size: 10,
        minDocCount: 5,
        shardSize: 20,
        order: { _count: 'desc' }
      }
    ];

    // Mock Elasticsearch search
    const mockElasticsearch: any = (require('@elastic/elasticsearch').Client as jest.Mock).mock.results[0].value;
    mockElasticsearch.search.mockResolvedValueOnce({
      hits: {
        hits: [],
        total: { value: 0 }
      },
      aggregations: {
        categories: {
          buckets: [
            { key: 'tech', doc_count: 45 },
            { key: 'science', doc_count: 38 }
          ]
        }
      }
    });

    // Act
    const result = await searchService.search({
      query: 'test',
      aggregations
    });

    // Assert
    expect(mockElasticsearch.search).toHaveBeenCalledWith(expect.objectContaining({
      body: expect.objectContaining({
        aggs: expect.objectContaining({
          categories: expect.objectContaining({
            terms: expect.objectContaining({
              field: 'category',
              size: 10,
              min_doc_count: 5,
              shard_size: 20,
              order: { _count: 'desc' }
            })
          })
        })
      })
    }));

    expect(result.aggregations).toHaveProperty('categories');
  });
});