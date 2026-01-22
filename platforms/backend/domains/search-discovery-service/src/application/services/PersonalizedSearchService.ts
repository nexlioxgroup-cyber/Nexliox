import { Client } from '@elastic/elasticsearch';
import { getConfig } from '@bootstrap/config';
import { Pool } from 'pg';

export interface UserBehaviorData {
  userId: string;
  preferences: Record<string, number>; // Category/interest weights
  recentInteractions: Array<{
    contentId: string;
    interactionType: 'view' | 'like' | 'share' | 'comment' | 'skip';
    timestamp: Date;
    score: number;
  }>;
  searchHistory: Array<{
    query: string;
    timestamp: Date;
    clickedResults: string[];
  }>;
  demographics: {
    ageGroup?: string;
    location?: string;
    language?: string;
  };
}

export interface PersonalizedSearchRequest {
  query: string;
  userId: string;
  type?: string;
  filters?: Record<string, any>;
  page?: number;
  size?: number;
}

export interface PersonalizedSearchResult {
  id: string;
  score: number;
  personalizationBoost: number;
  relevanceScore: number;
  freshnessScore: number;
  popularityScore: number;
}

export class PersonalizedSearchService {
  private elasticsearch: Client;
  private dbPool: Pool;

  constructor() {
    const config = getConfig();
    this.elasticsearch = new Client({
      node: `http://${config.elasticsearchHost}:${config.elasticsearchPort}`,
    });
    this.dbPool = new Pool({
      host: config.postgresHost,
      port: config.postgresPort,
      user: config.postgresUser,
      password: config.postgresPassword,
      database: config.postgresDatabase,
    });
  }

  /**
   * Perform personalized search based on user behavior and preferences
   * @param request Personalized search request
   * @returns Personalized search results
   */
  async personalizedSearch(request: PersonalizedSearchRequest): Promise<PersonalizedSearchResult[]> {
    try {
      // Get user behavior data
      const userBehavior = await this.getUserBehaviorData(request.userId);
      
      // Calculate personalization factors
      const personalizationFactors = this.calculatePersonalizationFactors(userBehavior, request.query);
      
      // Build base Elasticsearch query
      const baseQuery = this.buildBaseSearchQuery(request);
      
      // Apply personalization boosts
      const personalizedQuery = this.applyPersonalizationBoosts(baseQuery, personalizationFactors, userBehavior);
      
      // Execute search
      const response: any = await this.elasticsearch.search({
        index: this.getIndexName(request.type),
        body: personalizedQuery,
      });
      
      // Process and return results
      return this.processSearchResults(response, personalizationFactors);
    } catch (error) {
      console.error('Personalized search failed:', error);
      throw new Error(`Personalized search failed: ${error}`);
    }
  }

  /**
   * Get user behavior data from various sources
   * @param userId User ID
   * @returns User behavior data
   */
  private async getUserBehaviorData(userId: string): Promise<UserBehaviorData> {
    try {
      // Get user preferences from database
      const preferences = await this.getUserPreferences(userId);
      
      // Get recent interactions from database
      const recentInteractions = await this.getRecentUserInteractions(userId);
      
      // Get search history from database
      const searchHistory = await this.getUserSearchHistory(userId);
      
      // Get demographics from database
      const demographics = await this.getUserDemographics(userId);
      
      return {
        userId,
        preferences,
        recentInteractions,
        searchHistory,
        demographics,
      };
    } catch (error) {
      console.warn('Failed to get user behavior data, using default values:', error);
      return {
        userId,
        preferences: {},
        recentInteractions: [],
        searchHistory: [],
        demographics: {},
      };
    }
  }

  /**
   * Get user preferences from database
   * @param userId User ID
   * @returns User preferences
   */
  private async getUserPreferences(userId: string): Promise<Record<string, number>> {
    try {
      const result = await this.dbPool.query(
        'SELECT category, weight FROM user_preferences WHERE user_id = $1',
        [userId]
      );
      
      const preferences: Record<string, number> = {};
      for (const row of result.rows) {
        preferences[row.category] = parseFloat(row.weight);
      }
      
      return preferences;
    } catch (error) {
      console.warn('Failed to get user preferences:', error);
      return {};
    }
  }

  /**
   * Get recent user interactions from database
   * @param userId User ID
   * @returns Recent interactions
   */
  private async getRecentUserInteractions(userId: string): Promise<UserBehaviorData['recentInteractions']> {
    try {
      const result = await this.dbPool.query(
        `SELECT content_id, interaction_type, timestamp, score 
         FROM user_interactions 
         WHERE user_id = $1 
         AND timestamp > NOW() - INTERVAL '30 days'
         ORDER BY timestamp DESC 
         LIMIT 100`,
        [userId]
      );
      
      return result.rows.map(row => ({
        contentId: row.content_id,
        interactionType: row.interaction_type,
        timestamp: new Date(row.timestamp),
        score: parseFloat(row.score),
      }));
    } catch (error) {
      console.warn('Failed to get recent user interactions:', error);
      return [];
    }
  }

  /**
   * Get user search history from database
   * @param userId User ID
   * @returns Search history
   */
  private async getUserSearchHistory(userId: string): Promise<UserBehaviorData['searchHistory']> {
    try {
      const result = await this.dbPool.query(
        `SELECT query, timestamp, clicked_results 
         FROM search_history 
         WHERE user_id = $1 
         AND timestamp > NOW() - INTERVAL '30 days'
         ORDER BY timestamp DESC 
         LIMIT 50`,
        [userId]
      );
      
      return result.rows.map(row => ({
        query: row.query,
        timestamp: new Date(row.timestamp),
        clickedResults: row.clicked_results ? JSON.parse(row.clicked_results) : [],
      }));
    } catch (error) {
      console.warn('Failed to get user search history:', error);
      return [];
    }
  }

  /**
   * Get user demographics from database
   * @param userId User ID
   * @returns User demographics
   */
  private async getUserDemographics(userId: string): Promise<UserBehaviorData['demographics']> {
    try {
      const result = await this.dbPool.query(
        `SELECT age_group, location, language 
         FROM user_profiles 
         WHERE user_id = $1`,
        [userId]
      );
      
      if (result.rows.length > 0) {
        const row = result.rows[0];
        return {
          ageGroup: row.age_group,
          location: row.location,
          language: row.language,
        };
      }
      
      return {};
    } catch (error) {
      console.warn('Failed to get user demographics:', error);
      return {};
    }
  }

  /**
   * Calculate personalization factors based on user behavior
   * @param userBehavior User behavior data
   * @param query Search query
   * @returns Personalization factors
   */
  private calculatePersonalizationFactors(
    userBehavior: UserBehaviorData,
    query: string
  ): {
    preferenceBoost: number;
    recencyBoost: number;
    interactionBoost: number;
    querySimilarityBoost: number;
    demographicBoost: number;
  } {
    // Calculate preference boost based on user preferences
    const preferenceBoost = this.calculatePreferenceBoost(userBehavior.preferences, query);
    
    // Calculate recency boost based on recent interactions
    const recencyBoost = this.calculateRecencyBoost(userBehavior.recentInteractions);
    
    // Calculate interaction boost based on interaction types and scores
    const interactionBoost = this.calculateInteractionBoost(userBehavior.recentInteractions);
    
    // Calculate query similarity boost based on search history
    const querySimilarityBoost = this.calculateQuerySimilarityBoost(userBehavior.searchHistory, query);
    
    // Calculate demographic boost
    const demographicBoost = this.calculateDemographicBoost(userBehavior.demographics);
    
    return {
      preferenceBoost,
      recencyBoost,
      interactionBoost,
      querySimilarityBoost,
      demographicBoost,
    };
  }

  /**
   * Calculate preference boost
   * @param preferences User preferences
   * @param query Search query
   * @returns Preference boost factor
   */
  private calculatePreferenceBoost(preferences: Record<string, number>, query: string): number {
    // Simple implementation - in a real system, this would use NLP to match query with preferences
    let maxPreference = 0;
    
    for (const [category, weight] of Object.entries(preferences)) {
      if (query.toLowerCase().includes(category.toLowerCase())) {
        maxPreference = Math.max(maxPreference, weight);
      }
    }
    
    return maxPreference;
  }

  /**
   * Calculate recency boost
   * @param interactions Recent interactions
   * @returns Recency boost factor
   */
  private calculateRecencyBoost(interactions: UserBehaviorData['recentInteractions']): number {
    if (interactions.length === 0) return 0;
    
    // Calculate time decay factor for recent interactions
    const now = new Date();
    let totalBoost = 0;
    
    for (const interaction of interactions) {
      const hoursAgo = (now.getTime() - interaction.timestamp.getTime()) / (1000 * 60 * 60);
      // Exponential decay - more recent interactions have higher boost
      const timeDecay = Math.exp(-hoursAgo / 24); // 24-hour half-life
      totalBoost += interaction.score * timeDecay;
    }
    
    return Math.min(1, totalBoost / 10); // Normalize to 0-1 range
  }

  /**
   * Calculate interaction boost
   * @param interactions Recent interactions
   * @returns Interaction boost factor
   */
  private calculateInteractionBoost(interactions: UserBehaviorData['recentInteractions']): number {
    if (interactions.length === 0) return 0;
    
    // Weight different interaction types
    const interactionWeights = {
      'view': 1.0,
      'like': 2.0,
      'share': 3.0,
      'comment': 2.5,
      'skip': -0.5,
    };
    
    let totalBoost = 0;
    
    for (const interaction of interactions) {
      const weight = interactionWeights[interaction.interactionType] || 1.0;
      totalBoost += interaction.score * weight;
    }
    
    return Math.min(1, totalBoost / 20); // Normalize to 0-1 range
  }

  /**
   * Calculate query similarity boost
   * @param searchHistory Search history
   * @param query Current query
   * @returns Query similarity boost factor
   */
  private calculateQuerySimilarityBoost(
    searchHistory: UserBehaviorData['searchHistory'],
    query: string
  ): number {
    if (searchHistory.length === 0) return 0;
    
    // Simple string similarity - in a real system, this would use more sophisticated NLP
    let maxSimilarity = 0;
    
    for (const history of searchHistory) {
      // Calculate simple Jaccard similarity
      const queryWords = new Set(query.toLowerCase().split(/\s+/));
      const historyWords = new Set(history.query.toLowerCase().split(/\s+/));
      
      const intersection = new Set([...queryWords].filter(x => historyWords.has(x)));
      const union = new Set([...queryWords, ...historyWords]);
      
      if (union.size > 0) {
        const similarity = intersection.size / union.size;
        maxSimilarity = Math.max(maxSimilarity, similarity);
      }
    }
    
    return maxSimilarity;
  }

  /**
   * Calculate demographic boost
   * @param demographics User demographics
   * @returns Demographic boost factor
   */
  private calculateDemographicBoost(demographics: UserBehaviorData['demographics']): number {
    // Simple implementation - in a real system, this would use demographic targeting models
    // For now, we'll return a small boost if we have demographic data
    return demographics.ageGroup || demographics.location || demographics.language ? 0.1 : 0;
  }

  /**
   * Build base search query
   * @param request Search request
   * @returns Elasticsearch query
   */
  private buildBaseSearchQuery(request: PersonalizedSearchRequest): any {
    return {
      query: {
        bool: {
          must: [
            {
              multi_match: {
                query: request.query,
                fields: ['text^2', 'title', 'description'],
                type: 'best_fields',
              },
            },
          ],
          filter: [
            {
              term: {
                'privacyFlags.searchVisibility': true,
              },
            },
          ],
        },
      },
      highlight: {
        fields: {
          text: {},
          title: {},
          description: {},
        },
      },
    };
  }

  /**
   * Apply personalization boosts to the search query
   * @param baseQuery Base Elasticsearch query
   * @param personalizationFactors Personalization factors
   * @param userBehavior User behavior data
   * @returns Personalized Elasticsearch query
   */
  private applyPersonalizationBoosts(
    baseQuery: any,
    personalizationFactors: ReturnType<typeof this.calculatePersonalizationFactors>,
    userBehavior: UserBehaviorData
  ): any {
    // Clone the base query to avoid mutation
    const personalizedQuery = JSON.parse(JSON.stringify(baseQuery));
    
    // Apply preference boost to category/interest matching
    if (personalizationFactors.preferenceBoost > 0) {
      personalizedQuery.query.bool.should = personalizedQuery.query.bool.should || [];
      personalizedQuery.query.bool.should.push({
        function_score: {
          functions: [
            {
              filter: {
                terms: {
                  categories: Object.keys(userBehavior.preferences),
                },
              },
              weight: personalizationFactors.preferenceBoost * 2,
            },
          ],
        },
      });
    }
    
    // Apply demographic boost
    if (personalizationFactors.demographicBoost > 0 && userBehavior.demographics.location) {
      personalizedQuery.query.bool.should = personalizedQuery.query.bool.should || [];
      personalizedQuery.query.bool.should.push({
        function_score: {
          functions: [
            {
              filter: {
                term: {
                  'location.keyword': userBehavior.demographics.location,
                },
              },
              weight: personalizationFactors.demographicBoost * 1.5,
            },
          ],
        },
      });
    }
    
    // Boost recently interacted content
    if (userBehavior.recentInteractions.length > 0) {
      const recentContentIds = userBehavior.recentInteractions
        .slice(0, 20)
        .map(interaction => interaction.contentId);
      
      personalizedQuery.query.bool.should = personalizedQuery.query.bool.should || [];
      personalizedQuery.query.bool.should.push({
        function_score: {
          functions: [
            {
              filter: {
                terms: {
                  _id: recentContentIds,
                },
              },
              weight: personalizationFactors.recencyBoost * 1.8,
            },
          ],
        },
      });
    }
    
    return personalizedQuery;
  }

  /**
   * Process search results and apply personalization scoring
   * @param response Elasticsearch response
   * @param personalizationFactors Personalization factors
   * @returns Personalized search results
   */
  private processSearchResults(
    response: any,
    personalizationFactors: ReturnType<typeof this.calculatePersonalizationFactors>
  ): PersonalizedSearchResult[] {
    const hits = response.hits?.hits || [];
    
    return hits.map((hit: any) => {
      const baseScore = hit._score || 0;
      
      // Calculate personalization boost
      const personalizationBoost = 
        (personalizationFactors.preferenceBoost * 0.3) +
        (personalizationFactors.recencyBoost * 0.25) +
        (personalizationFactors.interactionBoost * 0.25) +
        (personalizationFactors.querySimilarityBoost * 0.15) +
        (personalizationFactors.demographicBoost * 0.05);
      
      // Calculate component scores
      const relevanceScore = baseScore;
      const freshnessScore = hit._source?.timestamps?.updatedAt ? 
        this.calculateFreshnessScore(new Date(hit._source.timestamps.updatedAt)) : 0;
      const popularityScore = hit._source?.popularitySignals?.viewCount || 0;
      
      // Calculate final personalized score
      const finalScore = baseScore * (1 + personalizationBoost);
      
      return {
        id: hit._id,
        score: finalScore,
        personalizationBoost,
        relevanceScore,
        freshnessScore,
        popularityScore,
      };
    });
  }

  /**
   * Calculate freshness score based on update time
   * @param updatedAt Update timestamp
   * @returns Freshness score (0-1)
   */
  private calculateFreshnessScore(updatedAt: Date): number {
    const now = new Date();
    const hoursAgo = (now.getTime() - updatedAt.getTime()) / (1000 * 60 * 60);
    
    // Exponential decay - fresher content has higher score
    return Math.exp(-hoursAgo / 168); // 168 hours = 1 week half-life
  }

  /**
   * Get index name based on content type
   * @param type Content type
   * @returns Index name
   */
  private getIndexName(type?: string): string {
    if (!type || type === 'all') {
      return 'content_index';
    }
    return `${type}_index`;
  }

  /**
   * Update user interaction data
   * @param userId User ID
   * @param contentId Content ID
   * @param interactionType Type of interaction
   * @param score Interaction score
   */
  async updateUserInteraction(
    userId: string,
    contentId: string,
    interactionType: 'view' | 'like' | 'share' | 'comment' | 'skip',
    score: number = 1
  ): Promise<void> {
    try {
      await this.dbPool.query(
        `INSERT INTO user_interactions (user_id, content_id, interaction_type, score, timestamp)
         VALUES ($1, $2, $3, $4, NOW())
         ON CONFLICT (user_id, content_id, interaction_type)
         DO UPDATE SET score = EXCLUDED.score, timestamp = EXCLUDED.timestamp`,
        [userId, contentId, interactionType, score]
      );
    } catch (error) {
      console.error('Failed to update user interaction:', error);
      throw error;
    }
  }

  /**
   * Update user preferences based on interactions
   * @param userId User ID
   * @param category Content category
   * @param weight Preference weight
   */
  async updateUserPreferences(
    userId: string,
    category: string,
    weight: number
  ): Promise<void> {
    try {
      await this.dbPool.query(
        `INSERT INTO user_preferences (user_id, category, weight)
         VALUES ($1, $2, $3)
         ON CONFLICT (user_id, category)
         DO UPDATE SET weight = EXCLUDED.weight`,
        [userId, category, weight]
      );
    } catch (error) {
      console.error('Failed to update user preferences:', error);
      throw error;
    }
  }

  /**
   * Get personalized search recommendations
   * @param userId User ID
   * @param limit Number of recommendations to return
   * @returns Personalized recommendations
   */
  async getPersonalizedRecommendations(
    userId: string,
    limit: number = 10
  ): Promise<PersonalizedSearchResult[]> {
    try {
      // Get user behavior data
      const userBehavior = await this.getUserBehaviorData(userId);
      
      // Build recommendation query based on user behavior
      const recommendations = await this.elasticsearch.search({
        index: 'content_index',
        body: {
          query: {
            function_score: {
              query: {
                match_all: {}
              },
              functions: [
                // Boost based on user preferences
                {
                  filter: {
                    terms: {
                      categories: Object.keys(userBehavior.preferences)
                    }
                  },
                  weight: 2.0
                },
                // Boost based on recent interactions
                {
                  filter: {
                    terms: {
                      _id: userBehavior.recentInteractions
                        .slice(0, 20)
                        .map(interaction => interaction.contentId)
                    }
                  },
                  weight: 1.5
                },
                // Boost based on popularity
                {
                  field_value_factor: {
                    field: 'popularitySignals.viewCount',
                    factor: 1.2,
                    modifier: 'log1p',
                    missing: 1
                  }
                }
              ],
              score_mode: 'sum',
              boost_mode: 'multiply'
            }
          },
          size: limit
        }
      });
      
      // Process and return results
      return this.processSearchResults(recommendations, {
        preferenceBoost: 1,
        recencyBoost: 1,
        interactionBoost: 1,
        querySimilarityBoost: 1,
        demographicBoost: 1
      });
    } catch (error) {
      console.error('Failed to get personalized recommendations:', error);
      throw new Error(`Personalized recommendations failed: ${error}`);
    }
  }
}
