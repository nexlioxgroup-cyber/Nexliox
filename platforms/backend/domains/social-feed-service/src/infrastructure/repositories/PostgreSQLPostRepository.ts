import { PostRepository } from '../../domain/repositories/PostRepository';
import { Post } from '../../domain/models/Post';
import { Pool, QueryResult } from 'pg';

export class PostgreSQLPostRepository implements PostRepository {
  private pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async create(post: Omit<Post, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt' | 'likesCount' | 'commentsCount' | 'sharesCount'>): Promise<Post> {
    const query = `
      INSERT INTO posts (user_id, content, media_urls, visibility, tags)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *;
    `;
    
    const values = [
      post.userId,
      post.content,
      post.mediaUrls ? JSON.stringify(post.mediaUrls) : null,
      post.visibility || 'public',
      post.tags ? JSON.stringify(post.tags) : null
    ];
    
    const result: QueryResult = await this.pool.query(query, values);
    return this.mapRowToPost(result.rows[0]);
  }

  async findById(id: string): Promise<Post | null> {
    const query = 'SELECT * FROM posts WHERE id = $1 AND deleted_at IS NULL;';
    const result: QueryResult = await this.pool.query(query, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapRowToPost(result.rows[0]);
  }

  async findByUserId(userId: string): Promise<Post[]> {
    const query = 'SELECT * FROM posts WHERE user_id = $1 AND deleted_at IS NULL ORDER BY created_at DESC;';
    const result: QueryResult = await this.pool.query(query, [userId]);
    return result.rows.map((row: any) => this.mapRowToPost(row));
  }

  async findByUserIdWithPagination(userId: string, limit: number, offset: number): Promise<Post[]> {
    const query = 'SELECT * FROM posts WHERE user_id = $1 AND deleted_at IS NULL ORDER BY created_at DESC LIMIT $2 OFFSET $3;';
    const result: QueryResult = await this.pool.query(query, [userId, limit, offset]);
    return result.rows.map((row: any) => this.mapRowToPost(row));
  }

  async update(id: string, updates: Partial<Post>): Promise<Post> {
    const fields: string[] = [];
    const values: any[] = [];
    let index = 1;

    // Build dynamic update query
    Object.keys(updates).forEach(key => {
      if (key !== 'id' && key !== 'createdAt' && key !== 'updatedAt' && key !== 'deletedAt') {
        fields.push(`${key} = $${index}`);
        values.push(
          key === 'mediaUrls' || key === 'tags' 
            ? JSON.stringify((updates as any)[key]) 
            : (updates as any)[key]
        );
        index++;
      }
    });

    if (fields.length === 0) {
      throw new Error('No valid fields to update');
    }

    values.push(id); // Add ID for WHERE clause
    const query = `
      UPDATE posts 
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${index}
      RETURNING *;
    `;

    const result: QueryResult = await this.pool.query(query, values);
    
    if (result.rows.length === 0) {
      throw new Error('Post not found');
    }
    
    return this.mapRowToPost(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const query = 'UPDATE posts SET deleted_at = CURRENT_TIMESTAMP WHERE id = $1;';
    await this.pool.query(query, [id]);
  }

  async findAll(limit: number, offset: number): Promise<Post[]> {
    const query = 'SELECT * FROM posts WHERE deleted_at IS NULL ORDER BY created_at DESC LIMIT $1 OFFSET $2;';
    const result: QueryResult = await this.pool.query(query, [limit, offset]);
    return result.rows.map((row: any) => this.mapRowToPost(row));
  }

  async findByTag(tag: string): Promise<Post[]> {
    const query = 'SELECT * FROM posts WHERE tags ? $1 AND deleted_at IS NULL ORDER BY created_at DESC;';
    const result: QueryResult = await this.pool.query(query, [tag]);
    return result.rows.map((row: any) => this.mapRowToPost(row));
  }

  async incrementLikesCount(id: string): Promise<void> {
    const query = 'UPDATE posts SET likes_count = likes_count + 1 WHERE id = $1;';
    await this.pool.query(query, [id]);
  }

  async decrementLikesCount(id: string): Promise<void> {
    const query = 'UPDATE posts SET likes_count = GREATEST(likes_count - 1, 0) WHERE id = $1;';
    await this.pool.query(query, [id]);
  }

  async incrementCommentsCount(id: string): Promise<void> {
    const query = 'UPDATE posts SET comments_count = comments_count + 1 WHERE id = $1;';
    await this.pool.query(query, [id]);
  }

  async decrementCommentsCount(id: string): Promise<void> {
    const query = 'UPDATE posts SET comments_count = GREATEST(comments_count - 1, 0) WHERE id = $1;';
    await this.pool.query(query, [id]);
  }

  async incrementSharesCount(id: string): Promise<void> {
    const query = 'UPDATE posts SET shares_count = shares_count + 1 WHERE id = $1;';
    await this.pool.query(query, [id]);
  }

  async decrementSharesCount(id: string): Promise<void> {
    const query = 'UPDATE posts SET shares_count = GREATEST(shares_count - 1, 0) WHERE id = $1;';
    await this.pool.query(query, [id]);
  }

  private mapRowToPost(row: any): Post {
    return {
      id: row.id,
      userId: row.user_id,
      content: row.content,
      mediaUrls: row.media_urls,
      visibility: row.visibility,
      tags: row.tags,
      likesCount: row.likes_count,
      commentsCount: row.comments_count,
      sharesCount: row.shares_count,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      deletedAt: row.deleted_at
    };
  }
}