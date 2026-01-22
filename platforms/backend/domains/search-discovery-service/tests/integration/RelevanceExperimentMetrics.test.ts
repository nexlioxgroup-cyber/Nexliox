import fastify from 'fastify';
import { SearchController } from '../../src/presentation/controllers/SearchController';
import { SearchService } from '../../src/application/services/SearchService';
import { RelevanceExperimentService } from '../../src/application/experiments/RelevanceExperimentService';
import { Client } from '@elastic/elasticsearch';
import { Pool } from 'pg';
import { createClient } from 'redis';

// Mock external dependencies
jest.mock('@elastic/elasticsearch');
jest.mock('pg');
jest.mock('redis');

describe('Relevance Experiment Metrics Integration', () => {
  let app: any;
  let searchController: SearchController;
  let searchService: SearchService;
  let relevanceExperimentService: RelevanceExperimentService;

  beforeAll(() => {
    app = fastify({ logger: true });
  });

  beforeEach(() => {
    // Reset all mocks
    jest.clearAllMocks();

    // Create service instances
    searchService = new SearchService();
    searchController = new SearchController();
    
    // Manually set the searchService for testing
    (searchController as any).searchService = searchService;

    // Register routes
    searchController.registerRoutes(app);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Full-text Search with A/B Testing', () => {
    it('should record experiment metrics when user interacts with search results', async () => {
      // Mock the experiment service to assign user to a variant
      const mockExperimentService = {
        assignUserToExperiment: jest.fn().mockResolvedValue('variant_a'),
        getExperiment: jest.fn().mockResolvedValue({
          id: 'relevance-ranking-v1',
          name: 'Relevance Ranking Experiment',
          description: 'Test different relevance ranking algorithms',
          enabled: true,
          variants: [
            {
              id: 'variant_a',
              name: 'High Semantic Weight',
              weight: 0.5,
              config: {
                lexicalWeight: 0.5,
                semanticWeight: 0.5,
                popularityBoost: 1.2,
                freshnessDecay: 0.1,
                personalizationWeight: 0.5,
              }
            }
          ],
          startDate: new Date(),
        }),
        getUserVariant: jest.fn().mockResolvedValue('variant_a'),
        recordResult: jest.fn().mockResolvedValue(undefined),
      };

      // Replace the experiment service instance in the relevance experiment service
      (searchService as any).relevanceExperimentService = new RelevanceExperimentService({} as Pool);
      (searchService as any).relevanceExperimentService['experimentService'] = mockExperimentService;

      // Mock Elasticsearch search response
      const mockElasticsearch = {
        search: jest.fn().mockResolvedValue({
          body: {
            hits: {
              hits: [
                {
                  _id: '1',
                  _source: {
                    canonicalId: 'canonical-1',
                    type: 'article',
                    text: 'Sample text',
                    title: 'Sample Title',
                    description: 'Sample Description',
                    privacyFlags: {
                      searchVisibility: true
                    }
                  },
                  _score: 1.0
                }
              ],
              total: { value: 1 }
            },
            aggregations: {}
          }
        }),
        mget: jest.fn().mockResolvedValue({
          docs: []
        })
      };

      // Replace the elasticsearch client
      (searchService as any).elasticsearch = mockElasticsearch;

      // Mock Redis
      const mockRedis = {
        get: jest.fn().mockResolvedValue(null),
        setEx: jest.fn().mockResolvedValue('OK'),
        connect: jest.fn().mockResolvedValue(undefined),
      };
      (searchService as any).redis = mockRedis;

      // Mock Audit Service
      const mockAuditService = {
        logSearchQuery: jest.fn().mockResolvedValue(undefined)
      };
      (searchService as any).auditService = mockAuditService;

      // Make a search request with a user ID to trigger A/B testing
      const response = await app.inject({
        method: 'GET',
        url: '/search?q=test&userId=user123'
      });

      // Verify the search was successful
      expect(response.statusCode).toBe(200);
      expect(mockElasticsearch.search).toHaveBeenCalled();

      // Verify that the user was assigned to an experiment variant
      expect(mockExperimentService.assignUserToExperiment).toHaveBeenCalledWith(
        'user123',
        'relevance-ranking-v1'
      );

      // Simulate user interaction (click) with a search result
      const interactionResponse = await app.inject({
        method: 'POST',
        url: '/search/experiment/metric',
        payload: {
          userId: 'user123',
          metricName: 'click_through_rate',
          value: 1.0
        }
      });

      // Verify the interaction was recorded
      expect(interactionResponse.statusCode).toBe(200);
      expect(mockExperimentService.recordResult).toHaveBeenCalledWith({
        experimentId: 'relevance-ranking-v1',
        variantId: 'variant_a',
        metricName: 'click_through_rate',
        value: 1.0,
        timestamp: expect.any(Date)
      });
    });

    it('should handle multiple metrics for comprehensive analysis', async () => {
      // Mock the experiment service
      const mockExperimentService = {
        assignUserToExperiment: jest.fn().mockResolvedValue('variant_b'),
        getExperiment: jest.fn().mockResolvedValue({
          id: 'relevance-ranking-v1',
          name: 'Relevance Ranking Experiment',
          description: 'Test different relevance ranking algorithms',
          enabled: true,
          variants: [
            {
              id: 'variant_b',
              name: 'High Popularity Boost',
              weight: 0.5,
              config: {
                lexicalWeight: 0.7,
                semanticWeight: 0.3,
                popularityBoost: 1.5,
                freshnessDecay: 0.1,
                personalizationWeight: 0.5,
              }
            }
          ],
          startDate: new Date(),
        }),
        getUserVariant: jest.fn().mockResolvedValue('variant_b'),
        recordResult: jest.fn().mockResolvedValue(undefined),
      };

      // Replace the experiment service instance
      (searchService as any).relevanceExperimentService = new RelevanceExperimentService({} as Pool);
      (searchService as any).relevanceExperimentService['experimentService'] = mockExperimentService;

      // Mock Elasticsearch
      const mockElasticsearch = {
        search: jest.fn().mockResolvedValue({
          body: {
            hits: {
              hits: [
                {
                  _id: '1',
                  _source: {
                    canonicalId: 'canonical-1',
                    type: 'article',
                    text: 'Sample text',
                    title: 'Sample Title',
                    description: 'Sample Description',
                    privacyFlags: {
                      searchVisibility: true
                    }
                  },
                  _score: 1.0
                },
                {
                  _id: '2',
                  _source: {
                    canonicalId: 'canonical-2',
                    type: 'article',
                    text: 'Another sample text',
                    title: 'Another Sample Title',
                    description: 'Another Sample Description',
                    privacyFlags: {
                      searchVisibility: true
                    }
                  },
                  _score: 0.8
                }
              ],
              total: { value: 2 }
            },
            aggregations: {}
          }
        }),
        mget: jest.fn().mockResolvedValue({
          docs: []
        })
      };

      // Replace the elasticsearch client
      (searchService as any).elasticsearch = mockElasticsearch;

      // Mock Redis
      const mockRedis = {
        get: jest.fn().mockResolvedValue(null),
        setEx: jest.fn().mockResolvedValue('OK'),
        connect: jest.fn().mockResolvedValue(undefined),
      };
      (searchService as any).redis = mockRedis;

      // Make a search request
      const searchResponse = await app.inject({
        method: 'GET',
        url: '/search?q=test&userId=user456'
      });

      expect(searchResponse.statusCode).toBe(200);

      // Record multiple metrics for comprehensive analysis
      const metrics = [
        { name: 'click_through_rate', value: 0.5 }, // Clicked on 1 out of 2 results
        { name: 'dwell_time', value: 120 }, // Spent 120 seconds on results
        { name: 'conversion', value: 1 }, // Converted on the search
        { name: 'bounce_rate', value: 0 } // Did not bounce
      ];

      // Record each metric
      for (const metric of metrics) {
        const metricResponse = await app.inject({
          method: 'POST',
          url: '/search/experiment/metric',
          payload: {
            userId: 'user456',
            metricName: metric.name,
            value: metric.value
          }
        });

        expect(metricResponse.statusCode).toBe(200);
      }

      // Verify all metrics were recorded
      expect(mockExperimentService.recordResult).toHaveBeenCalledTimes(4);
      expect(mockExperimentService.recordResult).toHaveBeenCalledWith({
        experimentId: 'relevance-ranking-v1',
        variantId: 'variant_b',
        metricName: 'click_through_rate',
        value: 0.5,
        timestamp: expect.any(Date)
      });
      expect(mockExperimentService.recordResult).toHaveBeenCalledWith({
        experimentId: 'relevance-ranking-v1',
        variantId: 'variant_b',
        metricName: 'dwell_time',
        value: 120,
        timestamp: expect.any(Date)
      });
      expect(mockExperimentService.recordResult).toHaveBeenCalledWith({
        experimentId: 'relevance-ranking-v1',
        variantId: 'variant_b',
        metricName: 'conversion',
        value: 1,
        timestamp: expect.any(Date)
      });
      expect(mockExperimentService.recordResult).toHaveBeenCalledWith({
        experimentId: 'relevance-ranking-v1',
        variantId: 'variant_b',
        metricName: 'bounce_rate',
        value: 0,
        timestamp: expect.any(Date)
      });
    });
  });
});