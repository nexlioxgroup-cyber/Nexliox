import { Pool, QueryResult } from 'pg';
import { Comment } from '../../domain/models/Comment';
import { CommentRepository } from '../../domain/repositories/CommentRepository';
import { AdvancedComment } from '../../domain/models/AdvancedComment';

export class PostgreSQLCommentRepository implements CommentRepository {
  private pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async create(comment: Omit<Comment, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt' | 'likesCount' | 'repliesCount'>): Promise<Comment> {
    const query = `
      INSERT INTO comments (post_id, user_id, parent_comment_id, content, like_reason, dislike_reason, opinion)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *;
    `;
    
    const values = [
      comment.postId,
      comment.userId,
      comment.parentCommentId,
      comment.content,
      (comment as any).likeReason || null,
      (comment as any).dislikeReason || null,
      (comment as any).opinion || null
    ];
    
    const result: QueryResult = await this.pool.query(query, values);
    return this.mapRowToComment(result.rows[0]);
  }

  async findById(id: string): Promise<Comment | null> {
    const query = 'SELECT * FROM comments WHERE id = $1 AND deleted_at IS NULL;';
    const result: QueryResult = await this.pool.query(query, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapRowToComment(result.rows[0]);
  }

  async findByPostId(postId: string): Promise<Comment[]> {
    const query = 'SELECT * FROM comments WHERE post_id = $1 AND deleted_at IS NULL ORDER BY created_at ASC;';
    const result: QueryResult = await this.pool.query(query, [postId]);
    return result.rows.map((row: any) => this.mapRowToComment(row));
  }

  async findByUserId(userId: string): Promise<Comment[]> {
    const query = 'SELECT * FROM comments WHERE user_id = $1 AND deleted_at IS NULL ORDER BY created_at DESC;';
    const result: QueryResult = await this.pool.query(query, [userId]);
    return result.rows.map((row: any) => this.mapRowToComment(row));
  }

  async findByParentCommentId(parentCommentId: string): Promise<Comment[]> {
    const query = 'SELECT * FROM comments WHERE parent_comment_id = $1 AND deleted_at IS NULL ORDER BY created_at ASC;';
    const result: QueryResult = await this.pool.query(query, [parentCommentId]);
    return result.rows.map((row: any) => this.mapRowToComment(row));
  }

  async update(id: string, updates: Partial<Comment>): Promise<Comment> {
    const fields: string[] = [];
    const values: any[] = [];
    let index = 1;

    // Build dynamic update query
    Object.keys(updates).forEach(key => {
      if (key !== 'id' && key !== 'createdAt' && key !== 'updatedAt' && key !== 'deletedAt') {
        // Convert camelCase to snake_case for database fields
        const dbField = key.replace(/([A-Z])/g, '_$1').toLowerCase();
        fields.push(`${dbField} = $${index}`);
        values.push((updates as any)[key]);
        index++;
      }
    });

    if (fields.length === 0) {
      throw new Error('No valid fields to update');
    }

    values.push(id); // Add ID for WHERE clause
    const query = `
      UPDATE comments 
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${index}
      RETURNING *;
    `;

    const result: QueryResult = await this.pool.query(query, values);
    
    if (result.rows.length === 0) {
      throw new Error('Comment not found');
    }
    
    return this.mapRowToComment(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const query = 'UPDATE comments SET deleted_at = CURRENT_TIMESTAMP WHERE id = $1;';
    await this.pool.query(query, [id]);
  }

  async incrementLikesCount(id: string): Promise<void> {
    const query = 'UPDATE comments SET likes_count = likes_count + 1 WHERE id = $1;';
    await this.pool.query(query, [id]);
  }

  async decrementLikesCount(id: string): Promise<void> {
    const query = 'UPDATE comments SET likes_count = GREATEST(likes_count - 1, 0) WHERE id = $1;';
    await this.pool.query(query, [id]);
  }

  async incrementRepliesCount(id: string): Promise<void> {
    const query = 'UPDATE comments SET replies_count = replies_count + 1 WHERE id = $1;';
    await this.pool.query(query, [id]);
  }

  async decrementRepliesCount(id: string): Promise<void> {
    const query = 'UPDATE comments SET replies_count = GREATEST(replies_count - 1, 0) WHERE id = $1;';
    await this.pool.query(query, [id]);
  }

  // Advanced comment methods
  async addLikeReason(id: string, reason: string): Promise<AdvancedComment> {
    const query = `
      UPDATE comments 
      SET like_reason = $1, like_reasons_count = like_reasons_count + 1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *;
    `;
    const result: QueryResult = await this.pool.query(query, [reason, id]);
    
    if (result.rows.length === 0) {
      throw new Error('Comment not found');
    }
    
    return this.mapRowToAdvancedComment(result.rows[0]);
  }

  async addDislikeReason(id: string, reason: string): Promise<AdvancedComment> {
    const query = `
      UPDATE comments 
      SET dislike_reason = $1, dislike_reasons_count = dislike_reasons_count + 1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *;
    `;
    const result: QueryResult = await this.pool.query(query, [reason, id]);
    
    if (result.rows.length === 0) {
      throw new Error('Comment not found');
    }
    
    return this.mapRowToAdvancedComment(result.rows[0]);
  }

  async addOpinion(id: string, opinion: string): Promise<AdvancedComment> {
    const query = `
      UPDATE comments 
      SET opinion = $1, opinions_count = opinions_count + 1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *;
    `;
    const result: QueryResult = await this.pool.query(query, [opinion, id]);
    
    if (result.rows.length === 0) {
      throw new Error('Comment not found');
    }
    
    return this.mapRowToAdvancedComment(result.rows[0]);
  }

  async getAdvancedCommentById(id: string): Promise<AdvancedComment | null> {
    const query = 'SELECT * FROM comments WHERE id = $1 AND deleted_at IS NULL;';
    const result: QueryResult = await this.pool.query(query, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapRowToAdvancedComment(result.rows[0]);
  }

  private mapRowToComment(row: any): Comment {
    return {
      id: row.id,
      postId: row.post_id,
      userId: row.user_id,
      parentCommentId: row.parent_comment_id,
      content: row.content,
      likesCount: row.likes_count,
      repliesCount: row.replies_count,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      deletedAt: row.deleted_at
    };
  }

  private mapRowToAdvancedComment(row: any): AdvancedComment {
    return {
      id: row.id,
      postId: row.post_id,
      userId: row.user_id,
      parentCommentId: row.parent_comment_id,
      content: row.content,
      likesCount: row.likes_count,
      repliesCount: row.replies_count,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      deletedAt: row.deleted_at,
      // Advanced comment fields
      likeReason: row.like_reason,
      dislikeReason: row.dislike_reason,
      opinion: row.opinion,
      likeReasonsCount: row.like_reasons_count,
      dislikeReasonsCount: row.dislike_reasons_count,
      opinionsCount: row.opinions_count
    };
  }
}