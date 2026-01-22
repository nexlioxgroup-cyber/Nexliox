import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import { Client } from '@elastic/elasticsearch';
import { createClient } from 'redis';
import { SearchService, SearchRequest, HighlightOptions } from '../../src/application/services/SearchService';

// Mock external dependencies
jest.mock('@elastic/elasticsearch');
jest.mock('@infrastructure/clients/AiGatewayClient');
jest.mock('@infrastructure/vectordb/VectorDbClient');
jest.mock('@application/services/VectorSimilarityService');
jest.mock('@infrastructure/audit/AuditService');
jest.mock('@application/experiments/RelevanceExperimentService');
jest.mock('redis');

describe('Highlighting Enhancements Integration', () => {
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

  it('should handle highlighting options in a complete search flow', async () => {
    // Arrange
    const highlightOptions: HighlightOptions = {
      fields: ['title', 'content'],
      fragmentSize: 180,
      numberOfFragments: 4,
      preTags: ['<em>', '<strong>'],
      postTags: ['</em>', '</strong>'],
      type: 'fvh',
      requireFieldMatch: true
    };

    const request: SearchRequest = {
      query: 'technology innovation',
      type: 'articles',
      filters: {
        category: 'tech'
      },
      page: 0,
      size: 10,
      highlightOptions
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
              text: 'Technology innovation is driving change',
              title: 'Tech Innovation',
              content: 'Technology innovation is transforming industries'
            },
            _score: 1.5,
            highlight: {
              title: ['<em>Tech</em> <strong>Innovation</strong>'],
              content: ['<em>Technology</em> <strong>innovation</strong> is transforming industries']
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
    expect(result.results[0].highlights).toBeDefined();
    
    // Verify that the Elasticsearch search was called with the correct highlighting parameters
    expect(mockElasticsearch.search).toHaveBeenCalledWith(expect.objectContaining({
      index: 'articles_index',
      body: expect.objectContaining({
        query: expect.objectContaining({
          bool: expect.objectContaining({
            must: expect.arrayContaining([
              expect.objectContaining({
                multi_match: expect.objectContaining({
                  query: 'technology innovation'
                })
              })
            ]),
            filter: expect.arrayContaining([
              expect.objectContaining({
                term: {
                  type: 'articles'
                }
              }),
              expect.objectContaining({
                term: {
                  'privacyFlags.searchVisibility': true
                }
              }),
              expect.objectContaining({
                term: {
                  category: 'tech'
                }
              })
            ])
          })
        }),
        highlight: expect.objectContaining({
          fields: expect.objectContaining({
            title: expect.objectContaining({
              fragment_size: 180,
              number_of_fragments: 4,
              type: 'fvh',
              require_field_match: true
            }),
            content: expect.objectContaining({
              fragment_size: 180,
              number_of_fragments: 4,
              type: 'fvh',
              require_field_match: true
            })
          }),
          pre_tags: ['<em>', '<strong>'],
          post_tags: ['</em>', '</strong>']
        }),
        from: 0,
        size: 10
      })
    }));
  });

  it('should handle search with partial highlighting options', async () => {
    // Arrange
    const highlightOptions: HighlightOptions = {
      fragmentSize: 300,
      type: 'plain'
    };

    const request: SearchRequest = {
      query: 'machine learning',
      highlightOptions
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
    
    // Verify that the Elasticsearch search was called with the correct highlighting parameters
    expect(mockElasticsearch.search).toHaveBeenCalledWith(expect.objectContaining({
      body: expect.objectContaining({
        highlight: expect.objectContaining({
          fields: expect.objectContaining({
            text: expect.objectContaining({
              fragment_size: 300,
              type: 'plain'
            }),
            title: expect.objectContaining({
              fragment_size: 300,
              type: 'plain'
            }),
            description: expect.objectContaining({
              fragment_size: 300,
              type: 'plain'
            })
          })
        })
      })
    }));
  });

  it('should handle search without highlighting options (backward compatibility)', async () => {
    // Arrange
    const request: SearchRequest = {
      query: 'artificial intelligence',
      type: 'research'
    };

    // Mock Elasticsearch search response
    const mockResponse = {
      hits: {
        hits: [
          {
            _id: '2',
            _source: {
              id: '2',
              canonicalId: '2',
              type: 'research',
              text: 'Artificial intelligence research',
              title: 'AI Research',
              description: 'Latest research in artificial intelligence'
            },
            _score: 1.2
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
    
    // Verify that the Elasticsearch search was called with default highlighting parameters
    expect(mockElasticsearch.search).toHaveBeenCalledWith(expect.objectContaining({
      index: 'research_index',
      body: expect.objectContaining({
        highlight: expect.objectContaining({
          fields: expect.objectContaining({
            text: expect.objectContaining({
              fragment_size: 150,
              number_of_fragments: 3,
              type: 'unified'
            }),
            title: expect.objectContaining({
              fragment_size: 100,
              number_of_fragments: 1,
              type: 'unified'
            }),
            description: expect.objectContaining({
              fragment_size: 200,
              number_of_fragments: 2,
              type: 'unified'
            })
          }),
          pre_tags: ['<mark>'],
          post_tags: ['</mark>'],
          encoder: 'html'
        })
      })
    }));
  });

  it('should handle complex highlighting configuration with all options', async () => {
    // Arrange
    const highlightOptions: HighlightOptions = {
      fields: ['abstract', 'conclusion', 'references'],
      fragmentSize: 250,
      numberOfFragments: 3,
      preTags: ['<highlight>'],
      postTags: ['</highlight>'],
      encoder: 'html',
      type: 'postings',
      requireFieldMatch: false,
      boundaryChars: '.,!? \t\r\n',
      maxAnalyzedOffset: 100000
    };

    const request: SearchRequest = {
      query: 'quantum computing',
      filters: {
        year: {
          gte: 2020
        }
      },
      highlightOptions
    };

    // Mock Elasticsearch search response
    const mockResponse = {
      hits: {
        hits: [
          {
            _id: '3',
            _source: {
              id: '3',
              canonicalId: '3',
              type: 'papers',
              text: 'Quantum computing research paper',
              abstract: 'This paper explores quantum computing advances',
              conclusion: 'Quantum computing has significant potential',
              references: 'Quantum computing references'
            },
            _score: 2.1,
            highlight: {
              abstract: ['This paper explores <highlight>quantum computing</highlight> advances'],
              conclusion: ['<highlight>Quantum computing</highlight> has significant potential']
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
    expect(result.results[0].highlights).toBeDefined();
    
    // Verify that the Elasticsearch search was called with the correct highlighting parameters
    expect(mockElasticsearch.search).toHaveBeenCalledWith(expect.objectContaining({
      body: expect.objectContaining({
        highlight: expect.objectContaining({
          fields: expect.objectContaining({
            abstract: expect.objectContaining({
              fragment_size: 250,
              number_of_fragments: 3,
              type: 'postings',
              require_field_match: false,
              boundary_chars: '.,!? \t\r\n',
              max_analyzed_offset: 100000
            }),
            conclusion: expect.objectContaining({
              fragment_size: 250,
              number_of_fragments: 3,
              type: 'postings',
              require_field_match: false,
              boundary_chars: '.,!? \t\r\n',
              max_analyzedOffset: 100000
            }),
            references: expect.objectContaining({
              fragment_size: 250,
              number_of_fragments: 3,
              type: 'postings',
              require_field_match: false,
              boundary_chars: '.,!? \t\r\n',
              max_analyzedOffset: 100000
            })
          }),
          pre_tags: ['<highlight>'],
          post_tags: ['</highlight>'],
          encoder: 'html'
        })
      })
    }));
  });
});