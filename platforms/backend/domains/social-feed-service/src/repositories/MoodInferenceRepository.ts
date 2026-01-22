import { Pool, QueryResult } from 'pg';
import { MoodInference } from '../models';
import { config } from '../config';
import { logger } from '../utils/logger';

export class MoodInferenceRepository {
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

  async createMoodInference(moodData: Omit<MoodInference, 'id' | 'createdAt' | 'updatedAt'>): Promise<MoodInference> {
    const { userId, personaId, mood, confidence, interactionPatterns } = moodData;
    
    const query = `
      INSERT INTO mood_inferences (user_id, persona_id, mood, confidence, interaction_patterns, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
      RETURNING id, user_id, persona_id, mood, confidence, interaction_patterns, created_at, updated_at
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [
        userId, personaId, mood, confidence, JSON.stringify(interactionPatterns)
      ]);
      
      const moodInference = result.rows[0];
      return {
        id: moodInference.id,
        userId: moodInference.user_id,
        personaId: moodInference.persona_id,
        mood: moodInference.mood,
        confidence: moodInference.confidence,
        interactionPatterns: moodInference.interaction_patterns,
        createdAt: moodInference.created_at,
        updatedAt: moodInference.updated_at,
      };
    } catch (error) {
      logger.error('Error creating mood inference', { error, userId, personaId, mood });
      throw error;
    }
  }

  async findLatestMoodInferenceByUserIdAndPersonaId(userId: string, personaId: string): Promise<MoodInference | null> {
    const query = `
      SELECT id, user_id, persona_id, mood, confidence, interaction_patterns, created_at, updated_at
      FROM mood_inferences
      WHERE user_id = $1 AND persona_id = $2
      ORDER BY created_at DESC
      LIMIT 1
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [userId, personaId]);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      const moodInference = result.rows[0];
      return {
        id: moodInference.id,
        userId: moodInference.user_id,
        personaId: moodInference.persona_id,
        mood: moodInference.mood,
        confidence: moodInference.confidence,
        interactionPatterns: moodInference.interaction_patterns,
        createdAt: moodInference.created_at,
        updatedAt: moodInference.updated_at,
      };
    } catch (error) {
      logger.error('Error finding latest mood inference by user and persona ID', { error, userId, personaId });
      throw error;
    }
  }

  async findMoodInferencesByUserIdAndPersonaId(userId: string, personaId: string, limit: number = 10): Promise<MoodInference[]> {
    const query = `
      SELECT id, user_id, persona_id, mood, confidence, interaction_patterns, created_at, updated_at
      FROM mood_inferences
      WHERE user_id = $1 AND persona_id = $2
      ORDER BY created_at DESC
      LIMIT $3
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [userId, personaId, limit]);
      
      return result.rows.map(moodInference => ({
        id: moodInference.id,
        userId: moodInference.user_id,
        personaId: moodInference.persona_id,
        mood: moodInference.mood,
        confidence: moodInference.confidence,
        interactionPatterns: moodInference.interaction_patterns,
        createdAt: moodInference.created_at,
        updatedAt: moodInference.updated_at,
      }));
    } catch (error) {
      logger.error('Error finding mood inferences by user and persona ID', { error, userId, personaId, limit });
      throw error;
    }
  }

  async updateMoodInference(id: string, updateData: Partial<MoodInference>): Promise<MoodInference | null> {
    const { mood, confidence, interactionPatterns } = updateData;
    
    // Build dynamic query based on provided fields
    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 2; // $1 is for id
    
    if (mood !== undefined) {
      fields.push(`mood = $${paramIndex}`);
      values.push(mood);
      paramIndex++;
    }
    
    if (confidence !== undefined) {
      fields.push(`confidence = $${paramIndex}`);
      values.push(confidence);
      paramIndex++;
    }
    
    if (interactionPatterns !== undefined) {
      fields.push(`interaction_patterns = $${paramIndex}`);
      values.push(JSON.stringify(interactionPatterns));
      paramIndex++;
    }
    
    // Always update updated_at
    fields.push(`updated_at = NOW()`);
    
    if (fields.length === 1) { // Only updated_at was updated
      return await this.findLatestMoodInferenceByUserIdAndPersonaId(
        updateData.userId || '', 
        updateData.personaId || ''
      );
    }
    
    const query = `
      UPDATE mood_inferences
      SET ${fields.join(', ')}
      WHERE id = $1
      RETURNING id, user_id, persona_id, mood, confidence, interaction_patterns, created_at, updated_at
    `;
    
    try {
      values.unshift(id); // Add ID as first parameter
      const result: QueryResult = await this.pool.query(query, values);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      const moodInference = result.rows[0];
      return {
        id: moodInference.id,
        userId: moodInference.user_id,
        personaId: moodInference.persona_id,
        mood: moodInference.mood,
        confidence: moodInference.confidence,
        interactionPatterns: moodInference.interaction_patterns,
        createdAt: moodInference.created_at,
        updatedAt: moodInference.updated_at,
      };
    } catch (error) {
      logger.error('Error updating mood inference', { error, id });
      throw error;
    }
  }

  async deleteMoodInference(id: string): Promise<boolean> {
    const query = `
      DELETE FROM mood_inferences
      WHERE id = $1
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [id]);
      return result.rowCount !== null && result.rowCount > 0;
    } catch (error) {
      logger.error('Error deleting mood inference', { error, id });
      throw error;
    }
  }

  async getMoodInferenceCount(): Promise<number> {
    const query = `
      SELECT COUNT(*) as count
      FROM mood_inferences
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query);
      return parseInt(result.rows[0].count, 10);
    } catch (error) {
      logger.error('Error getting mood inference count', { error });
      throw error;
    }
  }
}