import { LikeRepository } from '../../domain/repositories/LikeRepository';
import { Like } from '../../domain/models/Like';

// Type definitions for pg module
interface Pool {
  query: (queryText: string, values?: any[]) => Promise<any>;
}

interface QueryResult {
  rows: any[];
  rowCount: number;
}

export class PostgreSQLLikeRepository implements LikeRepository {
  private pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async create(like: Omit<Like, 'id' | 'createdAt'>): Promise<Like> {
    const query = `
      INSERT INTO likes (user_id, target_id, target_type, reaction_type)
      VALUES ($1, $2, $3, $4)
      RETURNING *;
    `;
    
    const values = [
      like.userId,
      like.targetId,
      like.targetType,
      like.reactionType || 'like'
    ];
    
    const result: QueryResult = await this.pool.query(query, values);
    return this.mapRowToLike(result.rows[0]);
  }

  async findByUserIdAndTarget(userId: string, targetId: string, targetType: string): Promise<Like | null> {
    const query = 'SELECT * FROM likes WHERE user_id = $1 AND target_id = $2 AND target_type = $3;';
    const result: QueryResult = await this.pool.query(query, [userId, targetId, targetType]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapRowToLike(result.rows[0]);
  }

  async findByTarget(targetId: string, targetType: string): Promise<Like[]> {
    const query = 'SELECT * FROM likes WHERE target_id = $1 AND target_type = $2 ORDER BY created_at DESC;';
    const result: QueryResult = await this.pool.query(query, [targetId, targetType]);
    return result.rows.map((row: any) => this.mapRowToLike(row));
  }

  async delete(id: string): Promise<void> {
    const query = 'DELETE FROM likes WHERE id = $1;';
    await this.pool.query(query, [id]);
  }

  async deleteByUserAndTarget(userId: string, targetId: string, targetType: string): Promise<void> {
    const query = 'DELETE FROM likes WHERE user_id = $1 AND target_id = $2 AND target_type = $3;';
    await this.pool.query(query, [userId, targetId, targetType]);
  }

  private mapRowToLike(row: any): Like {
    return {
      id: row.id,
      userId: row.user_id,
      targetId: row.target_id,
      targetType: row.target_type,
      reactionType: row.reaction_type,
      createdAt: row.created_at
    };
  }
}