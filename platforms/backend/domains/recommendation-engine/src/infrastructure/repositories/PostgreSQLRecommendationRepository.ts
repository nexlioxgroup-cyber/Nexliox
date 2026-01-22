import { Pool } from 'pg';
import { Recommendation } from '../../domain/models/Recommendation';
import { RecommendationRepository } from '../../domain/repositories/RecommendationRepository';

export class PostgreSQLRecommendationRepository implements RecommendationRepository {
  constructor(private readonly db: Pool) {}

  async findById(id: string): Promise<Recommendation | null> {
    const query = `
      SELECT id, user_id, candidates, context, model_version, algorithm_type, confidence_score, created_at, served_at, expires_at
      FROM recommend_requests
      WHERE id = $1
    `;
    
    const result = await this.db.query(query, [id]);
    if (result.rows.length === 0) {
      return null;
    }
    
    const row: any = result.rows[0];
    return {
      id: row.id,
      userId: row.user_id,
      candidates: row.candidates,
      context: row.context,
      createdAt: new Date(row.created_at),
      servedAt: row.served_at ? new Date(row.served_at) : undefined
    };
  }

  async findByUserId(userId: string): Promise<Recommendation[]> {
    const query = `
      SELECT id, user_id, candidates, context, model_version, algorithm_type, confidence_score, created_at, served_at, expires_at
      FROM recommend_requests
      WHERE user_id = $1
      ORDER BY created_at DESC
    `;
    
    const result = await this.db.query(query, [userId]);
    return result.rows.map((row: any) => ({
      id: row.id,
      userId: row.user_id,
      candidates: row.candidates,
      context: row.context,
      createdAt: new Date(row.created_at),
      servedAt: row.served_at ? new Date(row.served_at) : undefined
    }));
  }

  async findByUserIdAndContentId(userId: string, contentId: string): Promise<Recommendation | null> {
    const query = `
      SELECT id, user_id, candidates, context, model_version, algorithm_type, confidence_score, created_at, served_at, expires_at
      FROM recommend_requests
      WHERE user_id = $1 AND candidates @> $2
      LIMIT 1
    `;
    
    const result = await this.db.query(query, [userId, JSON.stringify({id: contentId})]);
    if (result.rows.length === 0) {
      return null;
    }
    
    const row: any = result.rows[0];
    return {
      id: row.id,
      userId: row.user_id,
      candidates: row.candidates,
      context: row.context,
      createdAt: new Date(row.created_at),
      servedAt: row.served_at ? new Date(row.served_at) : undefined
    };
  }

  async findRecentByUserId(userId: string, limit: number): Promise<Recommendation[]> {
    const query = `
      SELECT id, user_id, candidates, context, model_version, algorithm_type, confidence_score, created_at, served_at, expires_at
      FROM recommend_requests
      WHERE user_id = $1 AND (expires_at IS NULL OR expires_at > NOW())
      ORDER BY created_at DESC
      LIMIT $2
    `;
    
    const result = await this.db.query(query, [userId, limit]);
    return result.rows.map((row: any) => ({
      id: row.id,
      userId: row.user_id,
      candidates: row.candidates,
      context: row.context,
      createdAt: new Date(row.created_at),
      servedAt: row.served_at ? new Date(row.served_at) : undefined
    }));
  }

  async save(recommendation: Recommendation): Promise<Recommendation> {
    const query = `
      INSERT INTO recommend_requests (id, user_id, candidates, context, model_version, algorithm_type, confidence_score, created_at, served_at, expires_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING id, user_id, candidates, context, model_version, algorithm_type, confidence_score, created_at, served_at, expires_at
    `;
    
    const result = await this.db.query(query, [
      recommendation.id,
      recommendation.userId,
      JSON.stringify(recommendation.candidates),
      JSON.stringify(recommendation.context),
      'default', // model_version
      'default', // algorithm_type
      0.0, // confidence_score
      recommendation.createdAt,
      recommendation.servedAt,
      null // expires_at
    ]);
    
    const row = result.rows[0];
    return {
      id: row.id,
      userId: row.user_id,
      candidates: row.candidates,
      context: row.context,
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
          INSERT INTO recommend_requests (id, user_id, candidates, context, model_version, algorithm_type, confidence_score, created_at, served_at, expires_at)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
          RETURNING id, user_id, candidates, context, model_version, algorithm_type, confidence_score, created_at, served_at, expires_at
        `;
        
        const result = await client.query(query, [
          recommendation.id,
          recommendation.userId,
          JSON.stringify(recommendation.candidates),
          JSON.stringify(recommendation.context),
          'default', // model_version
          'default', // algorithm_type
          0.0, // confidence_score
          recommendation.createdAt,
          recommendation.servedAt,
          null // expires_at
        ]);
        
        const row: any = result.rows[0];
        savedRecommendations.push({
          id: row.id,
          userId: row.user_id,
          candidates: row.candidates,
          context: row.context,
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
      UPDATE recommend_requests
      SET candidates = $2, context = $3, served_at = $4
      WHERE id = $1
      RETURNING id, user_id, candidates, context, model_version, algorithm_type, confidence_score, created_at, served_at, expires_at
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
      candidates: row.candidates,
      context: row.context,
      createdAt: new Date(row.created_at),
      servedAt: row.served_at ? new Date(row.served_at) : undefined
    };
  }

  async delete(id: string): Promise<void> {
    const query = 'DELETE FROM recommend_requests WHERE id = $1';
    await this.db.query(query, [id]);
  }

  async deleteExpired(): Promise<number> {
    const query = 'DELETE FROM recommend_requests WHERE expires_at < NOW()';
    const result = await this.db.query(query);
    return result.rowCount || 0;
  }

  async recordFeedback(feedback: any): Promise<void> {
    const query = `
      INSERT INTO recommend_metrics (recommendation_id, candidate_id, feedback, model_version, metric_type, metric_value, context, timestamp)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    `;
    
    await this.db.query(query, [
      feedback.recommendationId,
      feedback.candidateId,
      feedback.feedback,
      'default', // model_version
      'feedback', // metric_type
      1.0, // metric_value
      '{}', // context
      feedback.timestamp
    ]);
  }
}