import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import { Client } from '@elastic/elasticsearch';
import { TrendingService, TrendingRequest } from '../../src/application/services/TrendingService';

// Mock external dependencies
jest.mock('@elastic/elasticsearch');
jest.mock('@bootstrap/config');

describe('Regional Trending Enhancements Integration', () => {
  let trendingService: TrendingService;

  beforeAll(() => {
    // Mock Elasticsearch client
    const mockElasticsearch = {
      search: jest.fn(),
    };

    (Client as jest.Mock).mockImplementation(() => mockElasticsearch);

    // Create service instance
    trendingService = new TrendingService();
  });

  afterAll(() => {
    jest.clearAllMocks();
  });

  it('should handle complete trending flow with multi-time window analysis', async () => {
    // Arrange
    const request: TrendingRequest = {
      scope: 'region',
      region: 'eu',
      type: 'news',
      limit: 10,
      timeWindows: [1, 6, 24],
      engagementThreshold: 2.5
    };

    // Mock Elasticsearch search responses for each time window
    const mockElasticsearch: any = (Client as jest.Mock).mock.results[0].value;
    
    // 1-hour window response
    mockElasticsearch.search.mockResolvedValueOnce({
      aggregations: {
        trending_topics: {
          buckets: [
            {
              key: 'brexit',
              time_filtered: { recent_engagement: { value: 1200 } },
              baseline_engagement: { value: 400 },
              velocity: { value: 80 },
              acceleration: { value: 15 }
            }
          ]
        }
      }
    });
    
    // 6-hour window response
    mockElasticsearch.search.mockResolvedValueOnce({
      aggregations: {
        trending_topics: {
          buckets: [
            {
              key: 'brexit',
              time_filtered: { recent_engagement: { value: 3600 } },
              baseline_engagement: { value: 800 },
              velocity: { value: 200 },
              acceleration: { value: 35 }
            },
            {
              key: 'climate',
              time_filtered: { recent_engagement: { value: 2400 } },
              baseline_engagement: { value: 600 },
              velocity: { value: 120 },
              acceleration: { value: 20 }
            }
          ]
        }
      }
    });
    
    // 24-hour window response
    mockElasticsearch.search.mockResolvedValueOnce({
      aggregations: {
        trending_topics: {
          buckets: [
            {
              key: 'brexit',
              time_filtered: { recent_engagement: { value: 8000 } },
              baseline_engagement: { value: 1500 },
              velocity: { value: 400 },
              acceleration: { value: 70 }
            },
            {
              key: 'climate',
              time_filtered: { recent_engagement: { value: 5000 } },
              baseline_engagement: { value: 1200 },
              velocity: { value: 250 },
              acceleration: { value: 45 }
            },
            {
              key: 'economy',
              time_filtered: { recent_engagement: { value: 3200 } },
              baseline_engagement: { value: 1000 },
              velocity: { value: 160 },
              acceleration: { value: 30 }
            }
          ]
        }
      }
    });

    // Act
    const results = await trendingService.getTrendingTopics(request);

    // Assert
    expect(results).toBeDefined();
    expect(results).toHaveLength(3);
    
    // Verify the top trending topic
    const topTopic = results[0];
    expect(topTopic.text).toBe('brexit');
    expect(topTopic.type).toBe('news');
    expect(topTopic.score).toBeGreaterThan(0);
    expect(topTopic.engagementBaseline).toBe(1500);
    expect(topTopic.currentEngagement).toBe(8000);
    expect(topTopic.velocity).toBe(400);
    expect(topTopic.acceleration).toBe(70);
    expect(topTopic.scope).toBe('region');
    expect(topTopic.region).toBe('eu');
    expect(topTopic.timeWindowScores).toBeDefined();
    expect(Object.keys(topTopic.timeWindowScores || {})).toHaveLength(3);
    
    // Verify time window scores
    const timeWindowScores = topTopic.timeWindowScores;
    if (timeWindowScores) {
      expect(timeWindowScores[1]).toBeGreaterThan(0);
      expect(timeWindowScores[6]).toBeGreaterThan(0);
      expect(timeWindowScores[24]).toBeGreaterThan(0);
    }
    
    // Verify that Elasticsearch was called for each time window
    expect(mockElasticsearch.search).toHaveBeenCalledTimes(3);
  });

  it('should handle trending flow with global scope and custom threshold', async () => {
    // Arrange
    const request: TrendingRequest = {
      scope: 'global',
      engagementThreshold: 4.0,
      limit: 5
    };

    // Mock Elasticsearch search
    const mockElasticsearch: any = (Client as jest.Mock).mock.results[0].value;
    mockElasticsearch.search.mockResolvedValueOnce({
      aggregations: {
        trending_topics: {
          buckets: [
            {
              key: 'viral-video',
              time_filtered: { recent_engagement: { value: 10000 } },
              baseline_engagement: { value: 2000 }, // 5x baseline, above 4.0 threshold
              velocity: { value: 500 },
              acceleration: { value: 100 }
            },
            {
              key: 'regular-topic',
              time_filtered: { recent_engagement: { value: 1500 } },
              baseline_engagement: { value: 500 }, // 3x baseline, below 4.0 threshold
              velocity: { value: 50 },
              acceleration: { value: 10 }
            }
          ]
        }
      }
    });

    // Act
    const results = await trendingService.getTrendingTopics(request);

    // Assert
    expect(results).toBeDefined();
    expect(results).toHaveLength(1);
    expect(results[0].text).toBe('viral-video');
    expect(results[0].scope).toBe('global');
    expect(results[0].region).toBeUndefined();
  });

  it('should handle trending flow with type filtering', async () => {
    // Arrange
    const request: TrendingRequest = {
      scope: 'global',
      type: 'videos',
      limit: 3
    };

    // Mock Elasticsearch search
    const mockElasticsearch: any = (Client as jest.Mock).mock.results[0].value;
    mockElasticsearch.search.mockResolvedValueOnce({
      aggregations: {
        trending_topics: {
          buckets: [
            {
              key: 'tech-review',
              time_filtered: { recent_engagement: { value: 2500 } },
              baseline_engagement: { value: 500 },
              velocity: { value: 150 },
              acceleration: { value: 25 }
            },
            {
              key: 'cooking-show',
              time_filtered: { recent_engagement: { value: 1800 } },
              baseline_engagement: { value: 400 },
              velocity: { value: 100 },
              acceleration: { value: 18 }
            }
          ]
        }
      }
    });

    // Act
    const results = await trendingService.getTrendingTopics(request);

    // Assert
    expect(results).toBeDefined();
    expect(results).toHaveLength(2);
    expect(results[0].type).toBe('videos');
    expect(results[1].type).toBe('videos');
  });

  it('should handle trending flow with empty results', async () => {
    // Arrange
    const request: TrendingRequest = {
      scope: 'region',
      region: 'apac',
      engagementThreshold: 10.0 // Very high threshold
    };

    // Mock Elasticsearch search with no trending topics
    const mockElasticsearch: any = (Client as jest.Mock).mock.results[0].value;
    mockElasticsearch.search.mockResolvedValueOnce({
      aggregations: {
        trending_topics: {
          buckets: [
            {
              key: 'normal-topic',
              time_filtered: { recent_engagement: { value: 100 } },
              baseline_engagement: { value: 50 }, // 2x baseline, below 10.0 threshold
              velocity: { value: 5 },
              acceleration: { value: 1 }
            }
          ]
        }
      }
    });

    // Act
    const results = await trendingService.getTrendingTopics(request);

    // Assert
    expect(results).toBeDefined();
    expect(results).toHaveLength(0);
  });

  it('should handle trending flow with backward compatibility (no time windows)', async () => {
    // Arrange
    const request: TrendingRequest = {
      scope: 'global',
      limit: 2
    };

    // Mock Elasticsearch search
    const mockElasticsearch: any = (Client as jest.Mock).mock.results[0].value;
    mockElasticsearch.search.mockResolvedValueOnce({
      aggregations: {
        trending_topics: {
          buckets: [
            {
              key: 'breaking-news',
              time_filtered: { recent_engagement: { value: 5000 } },
              baseline_engagement: { value: 1000 },
              velocity: { value: 300 },
              acceleration: { value: 50 }
            }
          ]
        }
      }
    });

    // Act
    const results = await trendingService.getTrendingTopics(request);

    // Assert
    expect(results).toBeDefined();
    expect(results).toHaveLength(1);
    expect(results[0].text).toBe('breaking-news');
    expect(results[0].timeWindowScores).toBeUndefined(); // Should be undefined for backward compatibility
  });
});