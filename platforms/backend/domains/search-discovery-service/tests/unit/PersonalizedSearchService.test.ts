import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { PersonalizedSearchService } from '../../src/application/services/PersonalizedSearchService';

// Mock external dependencies
jest.mock('@elastic/elasticsearch');
jest.mock('pg');
jest.mock('../../src/bootstrap/config', () => ({
  getConfig: () => ({
    elasticsearchHost: 'localhost',
    elasticsearchPort: 9200,
    postgresHost: 'localhost',
    postgresPort: 5432,
    postgresUser: 'test',
    postgresPassword: 'test',
    postgresDatabase: 'test'
  })
}));

describe('PersonalizedSearchService', () => {
  let personalizedSearchService: PersonalizedSearchService;

  beforeEach(() => {
    personalizedSearchService = new PersonalizedSearchService();
  });

  it('should create instance without errors', () => {
    expect(personalizedSearchService).toBeDefined();
  });

  it('should calculate preference boost correctly', () => {
    // Access private method through reflection for testing
    const preferences = { technology: 0.8, sports: 0.5 };
    const query = 'latest tech news';
    
    // @ts-ignore - accessing private method for testing
    const boost = personalizedSearchService.calculatePreferenceBoost(preferences, query);
    
    expect(boost).toBeGreaterThanOrEqual(0);
    expect(boost).toBeLessThanOrEqual(1);
  });

  it('should calculate recency boost correctly', () => {
    // Access private method through reflection for testing
    const interactions = [
      {
        contentId: 'content-1',
        interactionType: 'view',
        timestamp: new Date(Date.now() - 3600000), // 1 hour ago
        score: 1.0
      },
      {
        contentId: 'content-2',
        interactionType: 'like',
        timestamp: new Date(Date.now() - 7200000), // 2 hours ago
        score: 2.0
      }
    ];
    
    // @ts-ignore - accessing private method for testing
    const boost = personalizedSearchService.calculateRecencyBoost(interactions);
    
    expect(boost).toBeGreaterThanOrEqual(0);
    expect(boost).toBeLessThanOrEqual(1);
  });

  it('should calculate interaction boost correctly', () => {
    // Access private method through reflection for testing
    const interactions = [
      {
        contentId: 'content-1',
        interactionType: 'view',
        timestamp: new Date(),
        score: 1.0
      },
      {
        contentId: 'content-2',
        interactionType: 'like',
        timestamp: new Date(),
        score: 2.0
      },
      {
        contentId: 'content-3',
        interactionType: 'share',
        timestamp: new Date(),
        score: 3.0
      }
    ];
    
    // @ts-ignore - accessing private method for testing
    const boost = personalizedSearchService.calculateInteractionBoost(interactions);
    
    expect(boost).toBeGreaterThanOrEqual(0);
    expect(boost).toBeLessThanOrEqual(1);
  });

  it('should calculate query similarity boost correctly', () => {
    // Access private method through reflection for testing
    const searchHistory = [
      {
        query: 'technology news',
        timestamp: new Date(),
        clickedResults: ['content-1', 'content-2']
      },
      {
        query: 'sports updates',
        timestamp: new Date(),
        clickedResults: ['content-3']
      }
    ];
    const query = 'latest technology news';
    
    // @ts-ignore - accessing private method for testing
    const boost = personalizedSearchService.calculateQuerySimilarityBoost(searchHistory, query);
    
    expect(boost).toBeGreaterThanOrEqual(0);
    expect(boost).toBeLessThanOrEqual(1);
  });

  it('should calculate demographic boost correctly', () => {
    // Access private method through reflection for testing
    const demographics = {
      ageGroup: '25-34',
      location: 'US',
      language: 'en'
    };
    
    // @ts-ignore - accessing private method for testing
    const boost = personalizedSearchService.calculateDemographicBoost(demographics);
    
    expect(boost).toBeGreaterThanOrEqual(0);
    expect(boost).toBeLessThanOrEqual(1);
  });

  it('should calculate freshness score correctly', () => {
    // Access private method through reflection for testing
    const updatedAt = new Date(Date.now() - 86400000); // 1 day ago
    
    // @ts-ignore - accessing private method for testing
    const score = personalizedSearchService.calculateFreshnessScore(updatedAt);
    
    expect(score).toBeGreaterThanOrEqual(0);
    expect(score).toBeLessThanOrEqual(1);
  });

  it('should get index name correctly', () => {
    // Access private method through reflection for testing
    // @ts-ignore - accessing private method for testing
    const indexName1 = personalizedSearchService.getIndexName('posts');
    // @ts-ignore - accessing private method for testing
    const indexName2 = personalizedSearchService.getIndexName();
    // @ts-ignore - accessing private method for testing
    const indexName3 = personalizedSearchService.getIndexName('all');
    
    expect(indexName1).toBe('posts_index');
    expect(indexName2).toBe('content_index');
    expect(indexName3).toBe('content_index');
  });

  it('should build base search query correctly', () => {
    // Access private method through reflection for testing
    const request = {
      query: 'test query',
      userId: 'user-1'
    };
    
    // @ts-ignore - accessing private method for testing
    const query = personalizedSearchService.buildBaseSearchQuery(request);
    
    expect(query).toBeDefined();
    expect(query.query).toBeDefined();
    expect(query.query.bool).toBeDefined();
    expect(query.query.bool.must).toBeDefined();
    expect(query.highlight).toBeDefined();
  });

  it('should process search results correctly', () => {
    // Access private method through reflection for testing
    const response = {
      hits: {
        hits: [
          {
            _id: 'content-1',
            _score: 1.5,
            _source: {
              timestamps: {
                updatedAt: new Date().toISOString()
              },
              popularitySignals: {
                viewCount: 100
              }
            }
          }
        ]
      }
    };
    
    const personalizationFactors = {
      preferenceBoost: 0.5,
      recencyBoost: 0.3,
      interactionBoost: 0.4,
      querySimilarityBoost: 0.2,
      demographicBoost: 0.1
    };
    
    // @ts-ignore - accessing private method for testing
    const results = personalizedSearchService.processSearchResults(response, personalizationFactors);
    
    expect(results).toHaveLength(1);
    expect(results[0]).toHaveProperty('id');
    expect(results[0]).toHaveProperty('score');
    expect(results[0]).toHaveProperty('personalizationBoost');
    expect(results[0]).toHaveProperty('relevanceScore');
    expect(results[0]).toHaveProperty('freshnessScore');
    expect(results[0]).toHaveProperty('popularityScore');
  });
});