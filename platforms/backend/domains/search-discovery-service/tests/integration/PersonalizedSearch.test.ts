import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import { Client } from '@elastic/elasticsearch';
import { getConfig } from '../../src/bootstrap/config';
import { PersonalizedSearchService } from '../../src/application/services/PersonalizedSearchService';
import { Pool } from 'pg';

describe('PersonalizedSearch', () => {
  let personalizedSearchService: PersonalizedSearchService;
  let dbPool: Pool;
  let elasticsearch: Client;

  beforeAll(async () => {
    // Initialize services
    const config = getConfig();
    
    elasticsearch = new Client({
      node: `http://${config.elasticsearchHost}:${config.elasticsearchPort}`,
    });
    
    dbPool = new Pool({
      host: config.postgresHost,
      port: config.postgresPort,
      user: config.postgresUser,
      password: config.postgresPassword,
      database: config.postgresDatabase,
    });
    
    personalizedSearchService = new PersonalizedSearchService();
    
    // Create test tables if they don't exist
    await dbPool.query(`
      CREATE TABLE IF NOT EXISTS user_preferences (
        user_id VARCHAR(255),
        category VARCHAR(255),
        weight NUMERIC,
        PRIMARY KEY (user_id, category)
      )
    `);
    
    await dbPool.query(`
      CREATE TABLE IF NOT EXISTS user_interactions (
        user_id VARCHAR(255),
        content_id VARCHAR(255),
        interaction_type VARCHAR(50),
        score NUMERIC,
        timestamp TIMESTAMP,
        PRIMARY KEY (user_id, content_id, interaction_type)
      )
    `);
    
    await dbPool.query(`
      CREATE TABLE IF NOT EXISTS user_profiles (
        user_id VARCHAR(255) PRIMARY KEY,
        age_group VARCHAR(50),
        location VARCHAR(255),
        language VARCHAR(50)
      )
    `);
    
    await dbPool.query(`
      CREATE TABLE IF NOT EXISTS search_history (
        user_id VARCHAR(255),
        query VARCHAR(255),
        timestamp TIMESTAMP,
        clicked_results TEXT,
        PRIMARY KEY (user_id, query, timestamp)
      )
    `);
    
    // Create test index
    try {
      await elasticsearch.indices.create({
        index: 'content_index',
        body: {
          mappings: {
            properties: {
              text: { type: 'text' },
              title: { type: 'text' },
              description: { type: 'text' },
              categories: { type: 'keyword' },
              privacyFlags: {
                properties: {
                  searchVisibility: { type: 'boolean' }
                }
              },
              timestamps: {
                properties: {
                  createdAt: { type: 'date' },
                  updatedAt: { type: 'date' }
                }
              },
              popularitySignals: {
                properties: {
                  viewCount: { type: 'integer' },
                  likeCount: { type: 'integer' },
                  shareCount: { type: 'integer' }
                }
              },
              ownerId: { type: 'keyword' },
              location: {
                type: 'geo_point'
              }
            }
          }
        }
      });
    } catch (error) {
      // Index might already exist
    }
    
    // Insert test data
    await elasticsearch.index({
      index: 'content_index',
      id: 'content-1',
      body: {
        text: 'Technology news and updates',
        title: 'Latest Tech News',
        categories: ['technology', 'news'],
        privacyFlags: { searchVisibility: true },
        timestamps: { createdAt: new Date(), updatedAt: new Date() },
        popularitySignals: { viewCount: 100, likeCount: 20, shareCount: 5 },
        ownerId: 'user-1'
      }
    });
    
    await elasticsearch.index({
      index: 'content_index',
      id: 'content-2',
      body: {
        text: 'Sports news and highlights',
        title: 'Sports Today',
        categories: ['sports', 'news'],
        privacyFlags: { searchVisibility: true },
        timestamps: { createdAt: new Date(), updatedAt: new Date() },
        popularitySignals: { viewCount: 150, likeCount: 30, shareCount: 10 },
        ownerId: 'user-2'
      }
    });
    
    await elasticsearch.indices.refresh({ index: 'content_index' });
  });

  afterAll(async () => {
    // Clean up test data
    try {
      await elasticsearch.deleteByQuery({
        index: 'content_index',
        body: {
          query: {
            ids: {
              values: ['content-1', 'content-2']
            }
          }
        }
      });
      
      await elasticsearch.indices.refresh({ index: 'content_index' });
    } catch (error) {
      // Ignore cleanup errors
    }
    
    await dbPool.end();
  });

  it('should perform personalized search', async () => {
    // Arrange
    const userId = 'test-user-1';
    
    // Set up user preferences
    await personalizedSearchService.updateUserPreferences(userId, 'technology', 0.8);
    
    // Set up user interactions
    await personalizedSearchService.updateUserInteraction(userId, 'content-1', 'view', 1.0);
    
    // Act
    const results = await personalizedSearchService.personalizedSearch({
      query: 'tech',
      userId,
      size: 10
    });

    // Assert
    expect(results).toBeDefined();
    expect(Array.isArray(results)).toBe(true);
    // We should get results, but exact ordering depends on personalization factors
  });

  it('should update user interaction', async () => {
    // Arrange
    const userId = 'test-user-2';
    const contentId = 'content-1';
    const interactionType = 'like';
    const score = 2.0;

    // Act & Assert
    await expect(
      personalizedSearchService.updateUserInteraction(userId, contentId, interactionType, score)
    ).resolves.not.toThrow();
  });

  it('should update user preferences', async () => {
    // Arrange
    const userId = 'test-user-3';
    const category = 'sports';
    const weight = 0.9;

    // Act & Assert
    await expect(
      personalizedSearchService.updateUserPreferences(userId, category, weight)
    ).resolves.not.toThrow();
  });

  it('should get personalized recommendations', async () => {
    // Arrange
    const userId = 'test-user-4';
    
    // Set up user preferences
    await personalizedSearchService.updateUserPreferences(userId, 'sports', 0.7);
    
    // Set up user interactions
    await personalizedSearchService.updateUserInteraction(userId, 'content-2', 'view', 1.0);

    // Act
    const recommendations = await personalizedSearchService.getPersonalizedRecommendations(userId, 5);

    // Assert
    expect(recommendations).toBeDefined();
    expect(Array.isArray(recommendations)).toBe(true);
  });

  it('should handle empty user behavior gracefully', async () => {
    // Arrange
    const userId = 'non-existent-user';

    // Act
    const results = await personalizedSearchService.personalizedSearch({
      query: 'test',
      userId,
      size: 10
    });

    // Assert
    expect(results).toBeDefined();
    expect(Array.isArray(results)).toBe(true);
  });
});