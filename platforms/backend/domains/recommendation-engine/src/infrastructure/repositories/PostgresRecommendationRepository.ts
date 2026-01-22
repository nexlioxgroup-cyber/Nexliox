import { Pool } from 'pg';
import { Recommendation, RecommendationFeedback } from '@domain/models/Recommendation';
import { RecommendationRepository } from '@domain/repositories/RecommendationRepository';

export class PostgresRecommendationRepository implements RecommendationRepository {
  constructor(private readonly db: Pool) {}

  async findById(id: string): Promise<Recommendation | null> {
    const query = `
      SELECT id, user_id, candidates, context, created_at, served_at
      FROM recommendations
      WHERE id = $1
    `;
    
    const result = await this.db.query(query, [id]);
    if (result.rows.length === 0) {
      return null;
    }
    
    const row = result.rows[0];
    return {
      id: row.id,
      userId: row.user_id,
      candidates: JSON.parse(row.candidates),
      context: JSON.parse(row.context),
      createdAt: new Date(row.created_at),
      servedAt: row.served_at ? new Date(row.served_at) : undefined
    };
  }

  async findByUserId(userId: string): Promise<Recommendation[]> {
    const query = `
      SELECT id, user_id, candidates, context, created_at, served_at
      FROM recommendations
      WHERE user_id = $1
      ORDER BY created_at DESC
    `;
    
    const result = await this.db.query(query, [userId]);
    return result.rows.map((row: any) => ({
      id: row.id,
      userId: row.user_id,
      candidates: JSON.parse(row.candidates),
      context: JSON.parse(row.context),
      createdAt: new Date(row.created_at),
      servedAt: row.served_at ? new Date(row.served_at) : undefined
    }));
  }

  async save(recommendation: Recommendation): Promise<Recommendation> {
    const query = `
      INSERT INTO recommendations (id, user_id, candidates, context, created_at, served_at)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (id) DO UPDATE
      SET candidates = $3, context = $4, served_at = $6
      RETURNING id, user_id, candidates, context, created_at, served_at
    `;
    
    const result = await this.db.query(query, [
      recommendation.id,
      recommendation.userId,
      JSON.stringify(recommendation.candidates),
      JSON.stringify(recommendation.context),
      recommendation.createdAt,
      recommendation.servedAt
    ]);
    
    const row = result.rows[0];
    return {
      id: row.id,
      userId: row.user_id,
      candidates: JSON.parse(row.candidates),
      context: JSON.parse(row.context),
      createdAt: new Date(row.created_at),
      servedAt: row.served_at ? new Date(row.served_at) : undefined
    };
  }

  async saveBatch(recommendations: Recommendation[]): Promise<Recommendation[]> {
    const client = await this.db.connect();
    try {
      await client.query('BEGIN');
      
      const savedRecommendations: Recommendation[] = [];
      
      for (const recommendation of recommendations) {
        const query = `
          INSERT INTO recommendations (id, user_id, candidates, context, created_at, served_at)
          VALUES ($1, $2, $3, $4, $5, $6)
          ON CONFLICT (id) DO UPDATE
          SET candidates = $3, context = $4, served_at = $6
          RETURNING id, user_id, candidates, context, created_at, served_at
        `;
        
        const result = await client.query(query, [
          recommendation.id,
          recommendation.userId,
          JSON.stringify(recommendation.candidates),
          JSON.stringify(recommendation.context),
          recommendation.createdAt,
          recommendation.servedAt
        ]);
        
        const row = result.rows[0];
        savedRecommendations.push({
          id: row.id,
          userId: row.user_id,
          candidates: JSON.parse(row.candidates),
          context: JSON.parse(row.context),
          createdAt: new Date(row.created_at),
          servedAt: row.served_at ? new Date(row.served_at) : undefined
        });
      }
      
      await client.query('COMMIT');
      return savedRecommendations;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async update(recommendation: Recommendation): Promise<Recommendation> {
    const query = `
      UPDATE recommendations
      SET candidates = $2, context = $3, served_at = $4
      WHERE id = $1
      RETURNING id, user_id, candidates, context, created_at, served_at
    `;
    
    const result = await this.db.query(query, [
      recommendation.id,
      JSON.stringify(recommendation.candidates),
      JSON.stringify(recommendation.context),
      recommendation.servedAt
    ]);
    
    if (result.rows.length === 0) {
      throw new Error(`Recommendation with id ${recommendation.id} not found`);
    }
    
    const row = result.rows[0];
    return {
      id: row.id,
      userId: row.user_id,
      candidates: JSON.parse(row.candidates),
      context: JSON.parse(row.context),
      createdAt: new Date(row.created_at),
      servedAt: row.served_at ? new Date(row.served_at) : undefined
    };
  }

  async delete(id: string): Promise<void> {
    const query = 'DELETE FROM recommendations WHERE id = $1';
    await this.db.query(query, [id]);
  }

  async recordFeedback(feedback: RecommendationFeedback): Promise<void> {
    const query = `
      INSERT INTO recommendation_feedback (recommendation_id, candidate_id, feedback, timestamp)
      VALUES ($1, $2, $3, $4)
    `;
    
    const values = [
      feedback.recommendationId,
      feedback.candidateId,
      feedback.feedback,
      feedback.timestamp
    ];
    
    await this.db.query(query, values);
  }
}