import { Pool } from 'pg';
import { config } from '../config';
import { logger } from '../utils/logger';
import { Recommendation, UserInteraction, UserPreference, RecommendationAlgorithm, ContentSimilarity } from '../models';

export class RecommendationRepository {
  private pool: Pool;

  constructor() {
    this.pool = new Pool({
      connectionString: config.DATABASE_URL,
      ssl: config.DATABASE_SSL ? { rejectUnauthorized: false } : false,
    });

    // Test the connection
    this.pool.on('connect', () => {
      logger.info('Connected to PostgreSQL database');
    });

    this.pool.on('error', (err) => {
      logger.error('Database connection error', err);
    });
  }

  async createRecommendation(recommendationData: Omit<Recommendation, 'id' | 'createdAt' | 'updatedAt'>): Promise<Recommendation> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO recommendations (id, user_id, item_id, item_type, title, description, media_url, score, reason, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW())
        RETURNING id, user_id as "userId", item_id as "itemId", item_type as "itemType", title, description, media_url as "mediaUrl", score, reason, created_at as "createdAt", updated_at as "updatedAt"
      `;
      const values = [
        require('uuid').v4(),
        recommendationData.userId,
        recommendationData.itemId,
        recommendationData.itemType,
        recommendationData.title,
        recommendationData.description,
        recommendationData.mediaUrl,
        recommendationData.score,
        recommendationData.reason
      ];

      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getRecommendationsByUserId(userId: string, limit: number = 20): Promise<Recommendation[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, user_id as "userId", item_id as "itemId", item_type as "itemType", title, description, media_url as "mediaUrl", score, reason, created_at as "createdAt", updated_at as "updatedAt"
        FROM recommendations
        WHERE user_id = $1
        ORDER BY score DESC, created_at DESC
        LIMIT $2
      `;
      const result = await client.query(query, [userId, limit]);
      return result.rows;
    } finally {
      client.release();
    }
  }

  async getRecommendationById(recommendationId: string): Promise<Recommendation | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, user_id as "userId", item_id as "itemId", item_type as "itemType", title, description, media_url as "mediaUrl", score, reason, created_at as "createdAt", updated_at as "updatedAt"
        FROM recommendations
        WHERE id = $1
      `;
      const result = await client.query(query, [recommendationId]);
      return result.rows.length > 0 ? result.rows[0] : null;
    } finally {
      client.release();
    }
  }

  async recordUserInteraction(interactionData: Omit<UserInteraction, 'id' | 'timestamp'>): Promise<UserInteraction> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO user_interactions (id, user_id, item_id, item_type, interaction_type, timestamp, metadata)
        VALUES ($1, $2, $3, $4, $5, NOW(), $6)
        RETURNING id, user_id as "userId", item_id as "itemId", item_type as "itemType", interaction_type as "interactionType", timestamp, metadata
      `;
      const values = [
        require('uuid').v4(),
        interactionData.userId,
        interactionData.itemId,
        interactionData.itemType,
        interactionData.interactionType,
        JSON.stringify(interactionData.metadata)
      ];

      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getUserInteractions(userId: string, interactionType?: string, limit: number = 100): Promise<UserInteraction[]> {
    const client = await this.pool.connect();
    try {
      let query = `
        SELECT id, user_id as "userId", item_id as "itemId", item_type as "itemType", interaction_type as "interactionType", timestamp, metadata
        FROM user_interactions
        WHERE user_id = $1
      `;
      const values: any[] = [userId];
      let paramIndex = 2;

      if (interactionType) {
        query += ` AND interaction_type = $${paramIndex}`;
        values.push(interactionType);
        paramIndex++;
      }

      query += ` ORDER BY timestamp DESC LIMIT $${paramIndex}`;
      values.push(limit);

      const result = await client.query(query, values);
      return result.rows;
    } finally {
      client.release();
    }
  }

  async getUserInteractionsByItem(userId: string, itemId: string): Promise<UserInteraction[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, user_id as "userId", item_id as "itemId", item_type as "itemType", interaction_type as "interactionType", timestamp, metadata
        FROM user_interactions
        WHERE user_id = $1 AND item_id = $2
        ORDER BY timestamp DESC
      `;
      const result = await client.query(query, [userId, itemId]);
      return result.rows;
    } finally {
      client.release();
    }
  }

  async updateUserPreference(preferenceData: Omit<UserPreference, 'id' | 'lastUpdated'>): Promise<UserPreference> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO user_preferences (id, user_id, category, preference_score, last_updated)
        VALUES ($1, $2, $3, $4, NOW())
        ON CONFLICT (user_id, category) 
        DO UPDATE SET 
          preference_score = $4,
          last_updated = NOW()
        RETURNING id, user_id as "userId", category, preference_score as "preferenceScore", last_updated as "lastUpdated"
      `;
      const values = [
        require('uuid').v4(),
        preferenceData.userId,
        preferenceData.category,
        preferenceData.preferenceScore
      ];

      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getUserPreferences(userId: string): Promise<UserPreference[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, user_id as "userId", category, preference_score as "preferenceScore", last_updated as "lastUpdated"
        FROM user_preferences
        WHERE user_id = $1
        ORDER BY preference_score DESC
      `;
      const result = await client.query(query, [userId]);
      return result.rows;
    } finally {
      client.release();
    }
  }

  async getContentSimilarities(itemId: string, limit: number = 10): Promise<ContentSimilarity[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, item_id1 as "itemId1", item_id2 as "itemId2", similarity_score as "similarityScore", algorithm, last_calculated as "lastCalculated"
        FROM content_similarities
        WHERE item_id1 = $1 OR item_id2 = $1
        ORDER BY similarity_score DESC
        LIMIT $2
      `;
      const result = await client.query(query, [itemId, limit]);
      return result.rows;
    } finally {
      client.release();
    }
  }

  async getRecommendationAlgorithm(algorithmName: string): Promise<RecommendationAlgorithm | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, name, parameters, last_trained as "lastTrained", performance_metrics as "performanceMetrics"
        FROM recommendation_algorithms
        WHERE name = $1
      `;
      const result = await client.query(query, [algorithmName]);
      return result.rows.length > 0 ? result.rows[0] : null;
    } finally {
      client.release();
    }
  }

  async updateRecommendationAlgorithm(algorithmData: Omit<RecommendationAlgorithm, 'id' | 'lastTrained'>): Promise<RecommendationAlgorithm> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO recommendation_algorithms (id, name, parameters, last_trained, performance_metrics)
        VALUES ($1, $2, $3, NOW(), $4)
        ON CONFLICT (name) 
        DO UPDATE SET 
          parameters = $3,
          last_trained = NOW(),
          performance_metrics = $4
        RETURNING id, name, parameters, last_trained as "lastTrained", performance_metrics as "performanceMetrics"
      `;
      const values = [
        require('uuid').v4(),
        algorithmData.name,
        JSON.stringify(algorithmData.parameters),
        JSON.stringify(algorithmData.performanceMetrics)
      ];

      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async deleteRecommendation(recommendationId: string, userId: string): Promise<boolean> {
    const client = await this.pool.connect();
    try {
      const query = 'DELETE FROM recommendations WHERE id = $1 AND user_id = $2';
      const result = await client.query(query, [recommendationId, userId]);
      return result.rowCount !== null && result.rowCount > 0;
    } finally {
      client.release();
    }
  }
}