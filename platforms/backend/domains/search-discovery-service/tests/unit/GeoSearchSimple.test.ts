import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { SearchService } from '../../src/application/services/SearchService';
import { Client } from '@elastic/elasticsearch';

// Mock Elasticsearch client
jest.mock('@elastic/elasticsearch');

describe('SearchService - Geo Search Simple Test', () => {
  let searchService: SearchService;
  let mockElasticsearch: any;

  beforeEach(() => {
    // Create mock Elasticsearch client
    mockElasticsearch = new Client({ node: 'http://localhost:9200' }) as any;
    
    // Create service with mocks
    searchService = new SearchService();
    
    // Set the mock elasticsearch client
    (searchService as any).elasticsearch = mockElasticsearch;
  });

  it('should perform geo-search with location filter', async () => {
    // Arrange
    const mockResponse: any = {
      hits: {
        total: 1,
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

    mockElasticsearch.search = jest.fn().mockResolvedValue(mockResponse as never);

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
    expect(results.results).toHaveLength(1);
    expect(results.results[0].text).toContain('coffee');
  });
});