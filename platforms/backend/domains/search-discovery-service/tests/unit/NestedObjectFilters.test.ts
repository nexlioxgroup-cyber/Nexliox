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

describe('Nested Object Filters', () => {
  let searchService: SearchService;

  beforeEach(() => {
    // Clear all mocks
    jest.clearAllMocks();
    
    // Create service instance
    searchService = new SearchService();
  });

  it('should handle simple nested object filters', async () => {
    // Arrange
    const request: SearchRequest = {
      query: 'test',
      filters: {
        'author.name': 'John Doe',
        'author.age': 30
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
                term: {
                  'author.name': 'John Doe'
                }
              }),
              expect.objectContaining({
                term: {
                  'author.age': 30
                }
              })
            ])
          })
        })
      })
    }));
  });

  it('should handle complex nested object filters with match queries', async () => {
    // Arrange
    const request: SearchRequest = {
      query: 'test',
      filters: {
        author: {
          match: {
            name: 'John Doe'
          }
        }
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
                match: {
                  'author': {
                    name: 'John Doe'
                  }
                }
              })
            ])
          })
        })
      })
    }));
  });

  it('should handle nested object filters with term queries', async () => {
    // Arrange
    const request: SearchRequest = {
      query: 'test',
      filters: {
        metadata: {
          term: {
            category: 'technology'
          }
        }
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
                term: {
                  'metadata': {
                    category: 'technology'
                  }
                }
              })
            ])
          })
        })
      })
    }));
  });

  it('should handle nested object filters with exists queries', async () => {
    // Arrange
    const request: SearchRequest = {
      query: 'test',
      filters: {
        metadata: {
          exists: true
        }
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
                exists: {
                  field: 'metadata'
                }
              })
            ])
          })
        })
      })
    }));
  });

  it('should handle nested object filters with range queries', async () => {
    // Arrange
    const request: SearchRequest = {
      query: 'test',
      filters: {
        price: {
          gte: 100,
          lte: 500
        }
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
                range: {
                  price: {
                    gte: 100,
                    lte: 500
                  }
                }
              })
            ])
          })
        })
      })
    }));
  });

  it('should handle nested object filters with terms queries', async () => {
    // Arrange
    const request: SearchRequest = {
      query: 'test',
      filters: {
        tags: {
          terms: ['tech', 'innovation', 'future']
        }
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
                terms: {
                  tags: ['tech', 'innovation', 'future']
                }
              })
            ])
          })
        })
      })
    }));
  });

  it('should handle nested object filters with wildcard queries', async () => {
    // Arrange
    const request: SearchRequest = {
      query: 'test',
      filters: {
        title: {
          wildcard: '*tech*'
        }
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
                wildcard: {
                  title: '*tech*'
                }
              })
            ])
          })
        })
      })
    }));
  });

  it('should handle nested object filters with regexp queries', async () => {
    // Arrange
    const request: SearchRequest = {
      query: 'test',
      filters: {
        code: {
          regexp: '[A-Z]{2,4}[0-9]{3,5}'
        }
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
                regexp: {
                  code: '[A-Z]{2,4}[0-9]{3,5}'
                }
              })
            ])
          })
        })
      })
    }));
  });

  it('should handle nested object filters with prefix queries', async () => {
    // Arrange
    const request: SearchRequest = {
      query: 'test',
      filters: {
        sku: {
          prefix: 'TECH'
        }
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
                prefix: {
                  sku: 'TECH'
                }
              })
            ])
          })
        })
      })
    }));
  });

  it('should handle nested object filters with nested queries', async () => {
    // Arrange
    const request: SearchRequest = {
      query: 'test',
      filters: {
        comments: {
          nested: {
            author: 'Jane Smith',
            rating: {
              gte: 4
            }
          }
        }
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
                nested: {
                  path: 'comments',
                  query: {
                    bool: {
                      must: [
                        expect.objectContaining({
                          term: {
                            author: 'Jane Smith'
                          }
                        }),
                        expect.objectContaining({
                          range: {
                            rating: {
                              gte: 4
                            }
                          }
                        })
                      ]
                    }
                  }
                }
              })
            ])
          })
        })
      })
    }));
  });
});