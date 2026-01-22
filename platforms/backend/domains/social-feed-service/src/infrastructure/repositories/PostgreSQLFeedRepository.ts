import { FeedRepository } from '../../domain/repositories/FeedRepository';
import { Feed } from '../../domain/models/Feed';

// Type definitions for pg module
interface Pool {
  query: (queryText: string, values?: any[]) => Promise<any>;
}

interface QueryResult {
  rows: any[];
  rowCount: number;
}

export class PostgreSQLFeedRepository implements FeedRepository {
  private pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async create(feed: Omit<Feed, 'id' | 'lastUpdated'>): Promise<Feed> {
    const query = `
      INSERT INTO feeds (user_id, feed_type, post_ids)
      VALUES ($1, $2, $3)
      RETURNING *;
    `;
    
    const values = [
      feed.userId,
      feed.feedType,
      JSON.stringify(feed.postIds)
    ];
    
    const result: QueryResult = await this.pool.query(query, values);
    return this.mapRowToFeed(result.rows[0]);
  }

  async findByUserIdAndType(userId: string, feedType: string): Promise<Feed | null> {
    const query = 'SELECT * FROM feeds WHERE user_id = $1 AND feed_type = $2;';
    const result: QueryResult = await this.pool.query(query, [userId, feedType]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapRowToFeed(result.rows[0]);
  }

  async update(id: string, updates: Partial<Feed>): Promise<Feed> {
    const fields: string[] = [];
    const values: any[] = [];
    let index = 1;

    // Build dynamic update query
    Object.keys(updates).forEach(key => {
      if (key !== 'id' && key !== 'lastUpdated') {
        fields.push(`${key} = $${index}`);
        values.push(
          key === 'postIds' 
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
      UPDATE feeds 
      SET ${fields.join(', ')}, last_updated = CURRENT_TIMESTAMP
      WHERE id = $${index}
      RETURNING *;
    `;

    const result: QueryResult = await this.pool.query(query, values);
    
    if (result.rows.length === 0) {
      throw new Error('Feed not found');
    }
    
    return this.mapRowToFeed(result.rows[0]);
  }

  async updatePostIds(id: string, postIds: string[]): Promise<Feed> {
    const query = 'UPDATE feeds SET post_ids = $1, last_updated = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *;';
    const result: QueryResult = await this.pool.query(query, [JSON.stringify(postIds), id]);
    
    if (result.rows.length === 0) {
      throw new Error('Feed not found');
    }
    
    return this.mapRowToFeed(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const query = 'DELETE FROM feeds WHERE id = $1;';
    await this.pool.query(query, [id]);
  }

  private mapRowToFeed(row: any): Feed {
    return {
      id: row.id,
      userId: row.user_id,
      feedType: row.feed_type,
      postIds: row.post_ids,
      lastUpdated: row.last_updated
    };
  }
}