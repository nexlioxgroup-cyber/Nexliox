import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { SearchService } from '../../src/application/services/SearchService';
import { Client } from '@elastic/elasticsearch';

// Mock Elasticsearch client
jest.mock('@elastic/elasticsearch');

describe('SearchService - Geo Search', () => {
  let searchService: SearchService;
  let mockElasticsearch: jest.Mocked<Client>;

  beforeEach(() => {
    // Create mock Elasticsearch client
    mockElasticsearch = new Client({ node: 'http://localhost:9200' }) as jest.Mocked<Client>;
    
    // Create service with mocks
    searchService = new SearchService();
  });

  it('should perform geo-search with location filter', async () => {
    // Arrange
    const mockResponse: any = {
      hits: {
        hits: [
          {
            _id: '1',
            _source: {
              canonicalId: 'post-1',
              type: 'posts',
              text: 'Nearby coffee shop',
              location: {
                lat: 40.7128,
                lon: -74.0060
              }
            },
            _score: 0.95,
            highlight: {},
          },
        ],
      },
    };

    const mockElasticsearch: any = {
      search: jest.fn()
    };
    
    // Set up the mock to return the response
    mockElasticsearch.search.mockResolvedValueOnce(mockResponse);
    
    // We need to access the private elasticsearch property to mock it
    (searchService as any).elasticsearch = mockElasticsearch;

    // Act
    const results = await searchService.search({
      query: 'coffee',
      geoFilter: {
        latitude: 40.7128,
        longitude: -74.0060,
        radius: 5,
        unit: 'km'
      }
    });

    // Assert
    expect(results).toHaveLength(1);
    expect(results[0].text).toContain('coffee');
    expect(mockElasticsearch.search).toHaveBeenCalledWith(
      expect.objectContaining({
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
      })
    );
  });

  it('should perform geo-search with miles unit', async () => {
    // Arrange
    const mockResponse: any = {
      hits: {
        hits: [
          {
            _id: '1',
            _source: {
              canonicalId: 'post-1',
              type: 'posts',
              text: 'Nearby restaurant',
              location: {
                lat: 40.7128,
                lon: -74.0060
              }
            },
            _score: 0.95,
            highlight: {},
          },
        ],
      },
    };

    const mockElasticsearch: any = {
      search: jest.fn()
    };
    
    // Set up the mock to return the response
    mockElasticsearch.search.mockResolvedValueOnce(mockResponse);
    
    // We need to access the private elasticsearch property to mock it
    (searchService as any).elasticsearch = mockElasticsearch;

    // Act
    const results = await searchService.search({
      query: 'restaurant',
      geoFilter: {
        latitude: 40.7128,
        longitude: -74.0060,
        radius: 3,
        unit: 'mi'
      }
    });

    // Assert
    expect(results).toHaveLength(1);
    expect(results[0].text).toContain('restaurant');
    expect(mockElasticsearch.search).toHaveBeenCalledWith(
      expect.objectContaining({
        body: expect.objectContaining({
          query: expect.objectContaining({
            bool: expect.objectContaining({
              filter: expect.arrayContaining([
                expect.objectContaining({
                  geo_distance: expect.objectContaining({
                    distance: '3mi',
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
      })
    );
  });

  it('should perform search without geo-filter when not provided', async () => {
    // Arrange
    const mockResponse: any = {
      hits: {
        hits: [
          {
            _id: '1',
            _source: {
              canonicalId: 'post-1',
              type: 'posts',
              text: 'Regular search result',
            },
            _score: 0.95,
            highlight: {},
          },
        ],
      },
    };

    const mockElasticsearch: any = {
      search: jest.fn()
    };
    
    // Set up the mock to return the response
    mockElasticsearch.search.mockResolvedValueOnce(mockResponse);
    
    // We need to access the private elasticsearch property to mock it
    (searchService as any).elasticsearch = mockElasticsearch;

    // Act
    const results = await searchService.search({
      query: 'regular search',
      type: 'posts'
    });

    // Assert
    expect(results).toHaveLength(1);
    expect(results[0].text).toContain('regular search');
    expect(mockElasticsearch.search).toHaveBeenCalledWith(
      expect.objectContaining({
        body: expect.objectContaining({
          query: expect.objectContaining({
            bool: expect.not.objectContaining({
              filter: expect.arrayContaining([
                expect.objectContaining({
                  geo_distance: expect.anything()
                })
              ])
            })
          })
        })
      })
    );
  });
});