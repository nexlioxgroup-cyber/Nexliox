import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { TrendingService, TrendingRequest } from '../../src/application/services/TrendingService';

// Mock external dependencies
jest.mock('@elastic/elasticsearch');
jest.mock('@bootstrap/config');

describe('Regional Trending Enhancements', () => {
  let trendingService: TrendingService;

  beforeEach(() => {
    // Clear all mocks
    jest.clearAllMocks();
    
    // Create service instance
    trendingService = new TrendingService();
  });

  it('should handle multi-time window trending analysis', async () => {
    // Arrange
    const request: TrendingRequest = {
      scope: 'global',
      timeWindows: [1, 3, 6, 12, 24],
      engagementThreshold: 2.5
    };

    // Mock Elasticsearch search responses for each time window
    const mockElasticsearch: any = (require('@elastic/elasticsearch').Client as jest.Mock).mock.results[0].value;
    
    // Mock responses for each time window
    mockElasticsearch.search.mockResolvedValueOnce({
      aggregations: {
        trending_topics: {
          buckets: [
            {
              key: 'technology',
              time_filtered: { recent_engagement: { value: 150 } },
              baseline_engagement: { value: 50 },
              velocity: { value: 10 },
              acceleration: { value: 2 }
            }
          ]
        }
      }
    });
    
    mockElasticsearch.search.mockResolvedValueOnce({
      aggregations: {
        trending_topics: {
          buckets: [
            {
              key: 'technology',
              time_filtered: { recent_engagement: { value: 400 } },
              baseline_engagement: { value: 100 },
              velocity: { value: 30 },
              acceleration: { value: 5 }
            },
            {
              key: 'innovation',
              time_filtered: { recent_engagement: { value: 250 } },
              baseline_engagement: { value: 80 },
              velocity: { value: 15 },
              acceleration: { value: 3 }
            }
          ]
        }
      }
    });
    
    mockElasticsearch.search.mockResolvedValueOnce({
      aggregations: {
        trending_topics: {
          buckets: [
            {
              key: 'technology',
              time_filtered: { recent_engagement: { value: 750 } },
              baseline_engagement: { value: 200 },
              velocity: { value: 50 },
              acceleration: { value: 8 }
            },
            {
              key: 'innovation',
              time_filtered: { recent_engagement: { value: 500 } },
              baseline_engagement: { value: 150 },
              velocity: { value: 35 },
              acceleration: { value: 6 }
            },
            {
              key: 'ai',
              time_filtered: { recent_engagement: { value: 300 } },
              baseline_engagement: { value: 100 },
              velocity: { value: 20 },
              acceleration: { value: 4 }
            }
          ]
        }
      }
    });
    
    mockElasticsearch.search.mockResolvedValueOnce({
      aggregations: {
        trending_topics: {
          buckets: [
            {
              key: 'technology',
              time_filtered: { recent_engagement: { value: 1200 } },
              baseline_engagement: { value: 300 },
              velocity: { value: 80 },
              acceleration: { value: 12 }
            }
          ]
        }
      }
    });
    
    mockElasticsearch.search.mockResolvedValueOnce({
      aggregations: {
        trending_topics: {
          buckets: [
            {
              key: 'technology',
              time_filtered: { recent_engagement: { value: 2000 } },
              baseline_engagement: { value: 500 },
              velocity: { value: 120 },
              acceleration: { value: 20 }
            }
          ]
        }
      }
    });

    // Act
    const results = await trendingService.getTrendingTopics(request);

    // Assert
    expect(results).toHaveLength(3);
    expect(results[0].text).toBe('technology');
    expect(results[0].score).toBeGreaterThan(0);
    expect(results[0].timeWindowScores).toBeDefined();
    expect(Object.keys(results[0].timeWindowScores || {})).toHaveLength(5);
    
    // Verify that Elasticsearch was called for each time window
    expect(mockElasticsearch.search).toHaveBeenCalledTimes(5);
  });

  it('should handle regional trending with proper engagement baselines', async () => {
    // Arrange
    const request: TrendingRequest = {
      scope: 'region',
      region: 'us',
      engagementThreshold: 2.0
    };

    // Mock Elasticsearch search
    const mockElasticsearch: any = (require('@elastic/elasticsearch').Client as jest.Mock).mock.results[0].value;
    mockElasticsearch.search.mockResolvedValueOnce({
      aggregations: {
        trending_topics: {
          buckets: [
            {
              key: 'election',
              time_filtered: { recent_engagement: { value: 5000 } },
              baseline_engagement: { value: 1000 },
              velocity: { value: 200 },
              acceleration: { value: 30 }
            },
            {
              key: 'sports',
              time_filtered: { recent_engagement: { value: 3000 } },
              baseline_engagement: { value: 800 },
              velocity: { value: 150 },
              acceleration: { value: 25 }
            }
          ]
        }
      }
    });

    // Act
    const results = await trendingService.getTrendingTopics(request);

    // Assert
    expect(results).toHaveLength(2);
    expect(results[0].text).toBe('election');
    expect(results[0].score).toBeGreaterThan(0);
    expect(results[0].engagementBaseline).toBe(1000);
    expect(results[0].currentEngagement).toBe(5000);
    expect(results[0].velocity).toBe(200);
    expect(results[0].acceleration).toBe(30);
    expect(results[0].scope).toBe('region');
    expect(results[0].region).toBe('us');
  });

  it('should apply custom engagement threshold', async () => {
    // Arrange
    const request: TrendingRequest = {
      scope: 'global',
      engagementThreshold: 5.0 // Higher threshold
    };

    // Mock Elasticsearch search
    const mockElasticsearch: any = (require('@elastic/elasticsearch').Client as jest.Mock).mock.results[0].value;
    mockElasticsearch.search.mockResolvedValueOnce({
      aggregations: {
        trending_topics: {
          buckets: [
            {
              key: 'viral-topic',
              time_filtered: { recent_engagement: { value: 1000 } },
              baseline_engagement: { value: 150 }, // 6.67x baseline, above 5.0 threshold
              velocity: { value: 50 },
              acceleration: { value: 10 }
            },
            {
              key: 'normal-topic',
              time_filtered: { recent_engagement: { value: 200 } },
              baseline_engagement: { value: 100 }, // 2x baseline, below 5.0 threshold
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
    expect(results).toHaveLength(1);
    expect(results[0].text).toBe('viral-topic');
    expect(results[0].score).toBeGreaterThan(0);
  });

  it('should handle trending analysis without time windows (backward compatibility)', async () => {
    // Arrange
    const request: TrendingRequest = {
      scope: 'global',
      limit: 5
    };

    // Mock Elasticsearch search
    const mockElasticsearch: any = (require('@elastic/elasticsearch').Client as jest.Mock).mock.results[0].value;
    mockElasticsearch.search.mockResolvedValueOnce({
      aggregations: {
        trending_topics: {
          buckets: [
            {
              key: 'topic1',
              time_filtered: { recent_engagement: { value: 300 } },
              baseline_engagement: { value: 100 },
              velocity: { value: 20 },
              acceleration: { value: 5 }
            },
            {
              key: 'topic2',
              time_filtered: { recent_engagement: { value: 250 } },
              baseline_engagement: { value: 80 },
              velocity: { value: 15 },
              acceleration: { value: 3 }
            }
          ]
        }
      }
    });

    // Act
    const results = await trendingService.getTrendingTopics(request);

    // Assert
    expect(results).toHaveLength(2);
    expect(results[0].text).toBe('topic1');
    expect(results[0].score).toBeGreaterThan(0);
    // timeWindowScores should be undefined when not using multi-time window analysis
    expect(results[0].timeWindowScores).toBeUndefined();
  });

  it('should sort trending topics by score', async () => {
    // Arrange
    const request: TrendingRequest = {
      scope: 'global'
    };

    // Mock Elasticsearch search
    const mockElasticsearch: any = (require('@elastic/elasticsearch').Client as jest.Mock).mock.results[0].value;
    mockElasticsearch.search.mockResolvedValueOnce({
      aggregations: {
        trending_topics: {
          buckets: [
            {
              key: 'low-score',
              time_filtered: { recent_engagement: { value: 150 } },
              baseline_engagement: { value: 100 },
              velocity: { value: 5 },
              acceleration: { value: 1 }
            },
            {
              key: 'high-score',
              time_filtered: { recent_engagement: { value: 500 } },
              baseline_engagement: { value: 100 },
              velocity: { value: 30 },
              acceleration: { value: 8 }
            },
            {
              key: 'medium-score',
              time_filtered: { recent_engagement: { value: 300 } },
              baseline_engagement: { value: 100 },
              velocity: { value: 15 },
              acceleration: { value: 4 }
            }
          ]
        }
      }
    });

    // Act
    const results = await trendingService.getTrendingTopics(request);

    // Assert
    expect(results).toHaveLength(3);
    // Results should be sorted by score (highest first)
    expect(results[0].text).toBe('high-score');
    expect(results[1].text).toBe('medium-score');
    expect(results[2].text).toBe('low-score');
  });
});