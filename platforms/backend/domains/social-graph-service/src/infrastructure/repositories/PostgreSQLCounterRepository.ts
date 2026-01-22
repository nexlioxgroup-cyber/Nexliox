import { Pool, QueryResult } from 'pg';
import { CounterRepository } from '../../domain/repositories/CounterRepository';
import { Counter } from '../../domain/models/Counter';

export class PostgreSQLCounterRepository implements CounterRepository {
  constructor(private dbPool: Pool) {}

  async create(counter: Omit<Counter, 'updatedAt'>): Promise<Counter> {
    const now = new Date();

    const query = `
      INSERT INTO counters (user_id, followers_count, following_count, blocked_count, updated_at)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *`;

    const values = [
      counter.userId,
      counter.followersCount,
      counter.followingCount,
      counter.blockedCount,
      now
    ];

    const result: QueryResult = await this.dbPool.query(query, values);
    return this.mapRowToCounter(result.rows[0]);
  }

  async findByUserId(userId: string): Promise<Counter | null> {
    const query = 'SELECT * FROM counters WHERE user_id = $1';
    const values = [userId];
    const result: QueryResult = await this.dbPool.query(query, values);

    if (result.rows.length === 0) {
      return null;
    }

    return this.mapRowToCounter(result.rows[0]);
  }

  async update(userId: string, updates: Partial<Counter>): Promise<Counter> {
    const fields: string[] = [];
    const values: any[] = [];
    let index = 1;

    if (updates.followersCount !== undefined) {
      fields.push(`followers_count = $${index++}`);
      values.push(updates.followersCount);
    }

    if (updates.followingCount !== undefined) {
      fields.push(`following_count = $${index++}`);
      values.push(updates.followingCount);
    }

    if (updates.blockedCount !== undefined) {
      fields.push(`blocked_count = $${index++}`);
      values.push(updates.blockedCount);
    }

    fields.push(`updated_at = $${index++}`);
    values.push(new Date());

    values.push(userId);

    const query = `
      UPDATE counters 
      SET ${fields.join(', ')}
      WHERE user_id = $${index}
      RETURNING *`;

    const result: QueryResult = await this.dbPool.query(query, values);
    
    if (result.rows.length === 0) {
      // If counter doesn't exist, create it
      return await this.create({
        userId,
        followersCount: updates.followersCount || 0,
        followingCount: updates.followingCount || 0,
        blockedCount: updates.blockedCount || 0
      });
    }

    return this.mapRowToCounter(result.rows[0]);
  }

  async incrementFollowers(userId: string): Promise<Counter> {
    const query = `
      INSERT INTO counters (user_id, followers_count, following_count, blocked_count, updated_at)
      VALUES ($1, 1, 0, 0, $2)
      ON CONFLICT (user_id) 
      DO UPDATE SET followers_count = counters.followers_count + 1, updated_at = $2
      RETURNING *`;

    const values = [userId, new Date()];
    const result: QueryResult = await this.dbPool.query(query, values);
    return this.mapRowToCounter(result.rows[0]);
  }

  async decrementFollowers(userId: string): Promise<Counter> {
    const query = `
      INSERT INTO counters (user_id, followers_count, following_count, blocked_count, updated_at)
      VALUES ($1, 0, 0, 0, $2)
      ON CONFLICT (user_id) 
      DO UPDATE SET followers_count = GREATEST(counters.followers_count - 1, 0), updated_at = $2
      RETURNING *`;

    const values = [userId, new Date()];
    const result: QueryResult = await this.dbPool.query(query, values);
    return this.mapRowToCounter(result.rows[0]);
  }

  async incrementFollowing(userId: string): Promise<Counter> {
    const query = `
      INSERT INTO counters (user_id, followers_count, following_count, blocked_count, updated_at)
      VALUES ($1, 0, 1, 0, $2)
      ON CONFLICT (user_id) 
      DO UPDATE SET following_count = counters.following_count + 1, updated_at = $2
      RETURNING *`;

    const values = [userId, new Date()];
    const result: QueryResult = await this.dbPool.query(query, values);
    return this.mapRowToCounter(result.rows[0]);
  }

  async decrementFollowing(userId: string): Promise<Counter> {
    const query = `
      INSERT INTO counters (user_id, followers_count, following_count, blocked_count, updated_at)
      VALUES ($1, 0, 0, 0, $2)
      ON CONFLICT (user_id) 
      DO UPDATE SET following_count = GREATEST(counters.following_count - 1, 0), updated_at = $2
      RETURNING *`;

    const values = [userId, new Date()];
    const result: QueryResult = await this.dbPool.query(query, values);
    return this.mapRowToCounter(result.rows[0]);
  }

  async incrementBlocked(userId: string): Promise<Counter> {
    const query = `
      INSERT INTO counters (user_id, followers_count, following_count, blocked_count, updated_at)
      VALUES ($1, 0, 0, 1, $2)
      ON CONFLICT (user_id) 
      DO UPDATE SET blocked_count = counters.blocked_count + 1, updated_at = $2
      RETURNING *`;

    const values = [userId, new Date()];
    const result: QueryResult = await this.dbPool.query(query, values);
    return this.mapRowToCounter(result.rows[0]);
  }

  async decrementBlocked(userId: string): Promise<Counter> {
    const query = `
      INSERT INTO counters (user_id, followers_count, following_count, blocked_count, updated_at)
      VALUES ($1, 0, 0, 0, $2)
      ON CONFLICT (user_id) 
      DO UPDATE SET blocked_count = GREATEST(counters.blocked_count - 1, 0), updated_at = $2
      RETURNING *`;

    const values = [userId, new Date()];
    const result: QueryResult = await this.dbPool.query(query, values);
    return this.mapRowToCounter(result.rows[0]);
  }

  private mapRowToCounter(row: any): Counter {
    return {
      userId: row.user_id,
      followersCount: row.followers_count,
      followingCount: row.following_count,
      blockedCount: row.blocked_count,
      updatedAt: row.updated_at
    };
  }
}