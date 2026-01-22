import { Pool, QueryResult } from 'pg';
import { FeedConfiguration } from '../models';
import { config } from '../config';
import { logger } from '../utils/logger';

export class FeedConfigurationRepository {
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

  async createFeedConfiguration(configData: Omit<FeedConfiguration, 'id' | 'createdAt' | 'updatedAt'>): Promise<FeedConfiguration> {
    const { userId, personaId, feedType, moodSettings, contentPreferences } = configData;
    
    const query = `
      INSERT INTO feed_configurations (user_id, persona_id, feed_type, mood_settings, content_preferences, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
      RETURNING id, user_id, persona_id, feed_type, mood_settings, content_preferences, created_at, updated_at
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [
        userId, personaId, feedType, JSON.stringify(moodSettings), JSON.stringify(contentPreferences)
      ]);
      
      const feedConfig = result.rows[0];
      return {
        id: feedConfig.id,
        userId: feedConfig.user_id,
        personaId: feedConfig.persona_id,
        feedType: feedConfig.feed_type,
        moodSettings: feedConfig.mood_settings,
        contentPreferences: feedConfig.content_preferences,
        createdAt: feedConfig.created_at,
        updatedAt: feedConfig.updated_at,
      };
    } catch (error) {
      logger.error('Error creating feed configuration', { error, userId, personaId });
      throw error;
    }
  }

  async findFeedConfigurationByUserIdAndPersonaId(userId: string, personaId: string): Promise<FeedConfiguration | null> {
    const query = `
      SELECT id, user_id, persona_id, feed_type, mood_settings, content_preferences, created_at, updated_at
      FROM feed_configurations
      WHERE user_id = $1 AND persona_id = $2
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [userId, personaId]);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      const feedConfig = result.rows[0];
      return {
        id: feedConfig.id,
        userId: feedConfig.user_id,
        personaId: feedConfig.persona_id,
        feedType: feedConfig.feed_type,
        moodSettings: feedConfig.mood_settings,
        contentPreferences: feedConfig.content_preferences,
        createdAt: feedConfig.created_at,
        updatedAt: feedConfig.updated_at,
      };
    } catch (error) {
      logger.error('Error finding feed configuration by user and persona ID', { error, userId, personaId });
      throw error;
    }
  }

  async updateFeedConfiguration(userId: string, personaId: string, updateData: Partial<FeedConfiguration>): Promise<FeedConfiguration | null> {
    const { feedType, moodSettings, contentPreferences } = updateData;
    
    // Build dynamic query based on provided fields
    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 3; // $1 is for userId, $2 is for personaId
    
    if (feedType !== undefined) {
      fields.push(`feed_type = $${paramIndex}`);
      values.push(feedType);
      paramIndex++;
    }
    
    if (moodSettings !== undefined) {
      fields.push(`mood_settings = $${paramIndex}`);
      values.push(JSON.stringify(moodSettings));
      paramIndex++;
    }
    
    if (contentPreferences !== undefined) {
      fields.push(`content_preferences = $${paramIndex}`);
      values.push(JSON.stringify(contentPreferences));
      paramIndex++;
    }
    
    // Always update updated_at
    fields.push(`updated_at = NOW()`);
    
    if (fields.length === 1) { // Only updated_at was updated
      return await this.findFeedConfigurationByUserIdAndPersonaId(userId, personaId);
    }
    
    const query = `
      UPDATE feed_configurations
      SET ${fields.join(', ')}
      WHERE user_id = $1 AND persona_id = $2
      RETURNING id, user_id, persona_id, feed_type, mood_settings, content_preferences, created_at, updated_at
    `;
    
    try {
      values.unshift(userId, personaId); // Add userId and personaId as first parameters
      const result: QueryResult = await this.pool.query(query, values);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      const feedConfig = result.rows[0];
      return {
        id: feedConfig.id,
        userId: feedConfig.user_id,
        personaId: feedConfig.persona_id,
        feedType: feedConfig.feed_type,
        moodSettings: feedConfig.mood_settings,
        contentPreferences: feedConfig.content_preferences,
        createdAt: feedConfig.created_at,
        updatedAt: feedConfig.updated_at,
      };
    } catch (error) {
      logger.error('Error updating feed configuration', { error, userId, personaId });
      throw error;
    }
  }

  async deleteFeedConfiguration(userId: string, personaId: string): Promise<boolean> {
    const query = `
      DELETE FROM feed_configurations
      WHERE user_id = $1 AND persona_id = $2
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [userId, personaId]);
      return result.rowCount !== null && result.rowCount > 0;
    } catch (error) {
      logger.error('Error deleting feed configuration', { error, userId, personaId });
      throw error;
    }
  }
}