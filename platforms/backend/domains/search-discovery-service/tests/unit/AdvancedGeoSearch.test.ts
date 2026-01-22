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

describe('Advanced Geo-Search Features', () => {
  let searchService: SearchService;

  beforeEach(() => {
    // Clear all mocks
    jest.clearAllMocks();
    
    // Create service instance
    searchService = new SearchService();
  });

  it('should handle polygon-based geo-search', async () => {
    // Arrange
    const request: SearchRequest = {
      query: 'restaurants',
      geoFilter: {
        polygonPoints: [
          { lat: 40.7128, lon: -74.0060 }, // New York City
          { lat: 40.7128, lon: -73.9352 }, // East point
          { lat: 40.7831, lon: -73.9352 }, // Northeast point
          { lat: 40.7831, lon: -74.0060 }, // Northwest point
        ]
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
                geo_polygon: expect.objectContaining({
                  location: expect.objectContaining({
                    points: [
                      [-74.0060, 40.7128],
                      [-73.9352, 40.7128],
                      [-73.9352, 40.7831],
                      [-74.0060, 40.7831],
                      [-74.0060, 40.7128] // Closed polygon
                    ]
                  })
                })
              })
            ])
          })
        })
      })
    }));
  });

  it('should handle bounding box geo-search', async () => {
    // Arrange
    const request: SearchRequest = {
      query: 'hotels',
      geoFilter: {
        topLeft: { lat: 40.7831, lon: -74.0060 },
        bottomRight: { lat: 40.7128, lon: -73.9352 }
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
                geo_bounding_box: expect.objectContaining({
                  location: expect.objectContaining({
                    top_left: {
                      lat: 40.7831,
                      lon: -74.0060
                    },
                    bottom_right: {
                      lat: 40.7128,
                      lon: -73.9352
                    }
                  })
                })
              })
            ])
          })
        })
      })
    }));
  });

  it('should handle geo-shape search with polygon', async () => {
    // Arrange
    const request: SearchRequest = {
      query: 'parks',
      geoFilter: {
        geoShape: {
          type: 'polygon',
          coordinates: [
            [
              [-74.0060, 40.7128],
              [-73.9352, 40.7128],
              [-73.9352, 40.7831],
              [-74.0060, 40.7831],
              [-74.0060, 40.7128]
            ]
          ]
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
                geo_shape: expect.objectContaining({
                  location: expect.objectContaining({
                    shape: expect.objectContaining({
                      type: 'polygon',
                      coordinates: [
                        [
                          [-74.0060, 40.7128],
                          [-73.9352, 40.7128],
                          [-73.9352, 40.7831],
                          [-74.0060, 40.7831],
                          [-74.0060, 40.7128]
                        ]
                      ]
                    })
                  })
                })
              })
            ])
          })
        })
      })
    }));
  });

  it('should handle existing point-based geo-search', async () => {
    // Arrange
    const request: SearchRequest = {
      query: 'coffee shops',
      geoFilter: {
        latitude: 40.7128,
        longitude: -74.0060,
        radius: 5,
        unit: 'km'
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
                geo_distance: expect.objectContaining({
                  distance: '5km',
                  location: {
                    lat: 40.7128,
                    lon: -74.0060
                  }
                })
              })
            ])
          })
        })
      })
    }));
  });

  it('should handle geo-shape search with envelope', async () => {
    // Arrange
    const request: SearchRequest = {
      query: 'museums',
      geoFilter: {
        geoShape: {
          type: 'envelope',
          coordinates: [
            [-74.0060, 40.7831], // top-left
            [-73.9352, 40.7128]  // bottom-right
          ]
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
                geo_shape: expect.objectContaining({
                  location: expect.objectContaining({
                    shape: expect.objectContaining({
                      type: 'envelope',
                      coordinates: [
                        [-74.0060, 40.7831], // top-left
                        [-73.9352, 40.7128]  // bottom-right
                      ]
                    })
                  })
                })
              })
            ])
          })
        })
      })
    }));
  });
});