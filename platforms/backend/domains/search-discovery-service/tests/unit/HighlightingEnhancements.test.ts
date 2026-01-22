import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { SearchService, SearchRequest, HighlightOptions } from '../../src/application/services/SearchService';

// Mock external dependencies
jest.mock('@elastic/elasticsearch');
jest.mock('@infrastructure/clients/AiGatewayClient');
jest.mock('@infrastructure/vectordb/VectorDbClient');
jest.mock('@application/services/VectorSimilarityService');
jest.mock('@infrastructure/audit/AuditService');
jest.mock('@application/experiments/RelevanceExperimentService');
jest.mock('redis');

describe('Highlighting Enhancements', () => {
  let searchService: SearchService;

  beforeEach(() => {
    // Clear all mocks
    jest.clearAllMocks();
    
    // Create service instance
    searchService = new SearchService();
  });

  it('should use default highlighting when no options provided', async () => {
    // Arrange
    const request: SearchRequest = {
      query: 'test query'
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

  it('should use custom fields when highlightFields option is provided', async () => {
    // Arrange
    const highlightOptions: HighlightOptions = {
      fields: ['customField1', 'customField2']
    };

    const request: SearchRequest = {
      query: 'test query',
      highlightOptions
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
        highlight: expect.objectContaining({
          fields: expect.objectContaining({
            customField1: expect.objectContaining({
              fragment_size: 150,
              number_of_fragments: 3,
              type: 'unified'
            }),
            customField2: expect.objectContaining({
              fragment_size: 150,
              number_of_fragments: 3,
              type: 'unified'
            })
          })
        })
      })
    }));
  });

  it('should apply global fragment size when highlightFragmentSize option is provided', async () => {
    // Arrange
    const highlightOptions: HighlightOptions = {
      fragmentSize: 200
    };

    const request: SearchRequest = {
      query: 'test query',
      highlightOptions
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
        highlight: expect.objectContaining({
          fields: expect.objectContaining({
            text: expect.objectContaining({
              fragment_size: 200
            }),
            title: expect.objectContaining({
              fragment_size: 200
            }),
            description: expect.objectContaining({
              fragment_size: 200
            })
          })
        })
      })
    }));
  });

  it('should apply custom tags when highlightPreTags and highlightPostTags options are provided', async () => {
    // Arrange
    const highlightOptions: HighlightOptions = {
      preTags: ['<strong>', '<em>'],
      postTags: ['</strong>', '</em>']
    };

    const request: SearchRequest = {
      query: 'test query',
      highlightOptions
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
        highlight: expect.objectContaining({
          pre_tags: ['<strong>', '<em>'],
          post_tags: ['</strong>', '</em>']
        })
      })
    }));
  });

  it('should apply highlighter type when highlightType option is provided', async () => {
    // Arrange
    const highlightOptions: HighlightOptions = {
      type: 'fvh'
    };

    const request: SearchRequest = {
      query: 'test query',
      highlightOptions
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
        highlight: expect.objectContaining({
          fields: expect.objectContaining({
            text: expect.objectContaining({
              type: 'fvh'
            })
          })
        })
      })
    }));
  });

  it('should apply require field match when highlightRequireFieldMatch option is provided', async () => {
    // Arrange
    const highlightOptions: HighlightOptions = {
      requireFieldMatch: true
    };

    const request: SearchRequest = {
      query: 'test query',
      highlightOptions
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
        highlight: expect.objectContaining({
          fields: expect.objectContaining({
            text: expect.objectContaining({
              require_field_match: true
            })
          })
        })
      })
    }));
  });

  it('should apply boundary characters when highlightBoundaryChars option is provided', async () => {
    // Arrange
    const highlightOptions: HighlightOptions = {
      boundaryChars: '.,!? \t\r\n'
    };

    const request: SearchRequest = {
      query: 'test query',
      highlightOptions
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
        highlight: expect.objectContaining({
          fields: expect.objectContaining({
            text: expect.objectContaining({
              boundary_chars: '.,!? \t\r\n'
            })
          })
        })
      })
    }));
  });

  it('should apply max analyzed offset when highlightMaxAnalyzedOffset option is provided', async () => {
    // Arrange
    const highlightOptions: HighlightOptions = {
      maxAnalyzedOffset: 1000000
    };

    const request: SearchRequest = {
      query: 'test query',
      highlightOptions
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
        highlight: expect.objectContaining({
          fields: expect.objectContaining({
            text: expect.objectContaining({
              max_analyzed_offset: 1000000
            })
          })
        })
      })
    }));
  });

  it('should combine multiple highlight options', async () => {
    // Arrange
    const highlightOptions: HighlightOptions = {
      fields: ['content', 'summary'],
      fragmentSize: 250,
      numberOfFragments: 5,
      preTags: ['<b>'],
      postTags: ['</b>'],
      type: 'plain',
      requireFieldMatch: false,
      boundaryChars: '.,!? \t\r\n',
      maxAnalyzedOffset: 500000
    };

    const request: SearchRequest = {
      query: 'test query',
      highlightOptions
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
        highlight: expect.objectContaining({
          fields: expect.objectContaining({
            content: expect.objectContaining({
              fragment_size: 250,
              number_of_fragments: 5,
              type: 'plain',
              require_field_match: false,
              boundary_chars: '.,!? \t\r\n',
              max_analyzed_offset: 500000
            }),
            summary: expect.objectContaining({
              fragment_size: 250,
              number_of_fragments: 5,
              type: 'plain',
              require_field_match: false,
              boundary_chars: '.,!? \t\r\n',
              max_analyzed_offset: 500000
            })
          }),
          pre_tags: ['<b>'],
          post_tags: ['</b>']
        })
      })
    }));
  });
});