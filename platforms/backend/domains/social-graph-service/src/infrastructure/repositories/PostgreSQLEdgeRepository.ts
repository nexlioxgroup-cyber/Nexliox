import { Pool, QueryResult } from 'pg';
import { EdgeRepository } from '../../domain/repositories/EdgeRepository';
import { Edge } from '../../domain/models/Edge';
import { v4 as uuidv4 } from 'uuid';

export class PostgreSQLEdgeRepository implements EdgeRepository {
  constructor(private dbPool: Pool) {}

  async create(edge: Omit<Edge, 'id' | 'createdAt' | 'updatedAt'>): Promise<Edge> {
    const id = uuidv4();
    const now = new Date();

    const query = `
      INSERT INTO edges (id, from_user_id, to_user_id, type, metadata, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *`;

    const values = [
      id,
      edge.fromUserId,
      edge.toUserId,
      edge.type,
      edge.metadata || {},
      now,
      now
    ];

    const result: QueryResult = await this.dbPool.query(query, values);
    return this.mapRowToEdge(result.rows[0]);
  }

  async findByUsers(fromUserId: string, toUserId: string): Promise<Edge | null> {
    const query = `
      SELECT * FROM edges 
      WHERE from_user_id = $1 AND to_user_id = $2`;

    const values = [fromUserId, toUserId];
    const result: QueryResult = await this.dbPool.query(query, values);

    if (result.rows.length === 0) {
      return null;
    }

    return this.mapRowToEdge(result.rows[0]);
  }

  async findByUserAndType(userId: string, type: string, limit: number, offset: number): Promise<Edge[]> {
    const query = `
      SELECT * FROM edges 
      WHERE from_user_id = $1 AND type = $2
      ORDER BY created_at DESC
      LIMIT $3 OFFSET $4`;

    const values = [userId, type, limit, offset];
    const result: QueryResult = await this.dbPool.query(query, values);

    return result.rows.map(row => this.mapRowToEdge(row));
  }

  async delete(id: string): Promise<void> {
    const query = 'DELETE FROM edges WHERE id = $1';
    const values = [id];
    await this.dbPool.query(query, values);
  }

  async update(id: string, updates: Partial<Edge>): Promise<Edge> {
    const fields: string[] = [];
    const values: any[] = [];
    let index = 1;

    if (updates.type !== undefined) {
      fields.push(`type = $${index++}`);
      values.push(updates.type);
    }

    if (updates.metadata !== undefined) {
      fields.push(`metadata = $${index++}`);
      values.push(updates.metadata);
    }

    fields.push(`updated_at = $${index++}`);
    values.push(new Date());

    values.push(id);

    const query = `
      UPDATE edges 
      SET ${fields.join(', ')}
      WHERE id = $${index}
      RETURNING *`;

    const result: QueryResult = await this.dbPool.query(query, values);
    
    if (result.rows.length === 0) {
      throw new Error('Edge not found');
    }

    return this.mapRowToEdge(result.rows[0]);
  }

  async exists(fromUserId: string, toUserId: string, type: string): Promise<boolean> {
    const query = `
      SELECT 1 FROM edges 
      WHERE from_user_id = $1 AND to_user_id = $2 AND type = $3`;

    const values = [fromUserId, toUserId, type];
    const result: QueryResult = await this.dbPool.query(query, values);

    return result.rows.length > 0;
  }

  async getFollowers(userId: string, limit: number, offset: number): Promise<Edge[]> {
    const query = `
      SELECT * FROM edges 
      WHERE to_user_id = $1 AND type = 'follow'
      ORDER BY created_at DESC
      LIMIT $2 OFFSET $3`;

    const values = [userId, limit, offset];
    const result: QueryResult = await this.dbPool.query(query, values);

    return result.rows.map(row => this.mapRowToEdge(row));
  }

  async getFollowing(userId: string, limit: number, offset: number): Promise<Edge[]> {
    const query = `
      SELECT * FROM edges 
      WHERE from_user_id = $1 AND type = 'follow'
      ORDER BY created_at DESC
      LIMIT $2 OFFSET $3`;

    const values = [userId, limit, offset];
    const result: QueryResult = await this.dbPool.query(query, values);

    return result.rows.map(row => this.mapRowToEdge(row));
  }

  async getMutuals(userId: string, limit: number, offset: number): Promise<Edge[]> {
    // This query finds users that follow the given user AND that the given user follows back
    const query = `
      SELECT e1.* FROM edges e1
      INNER JOIN edges e2 ON e1.from_user_id = e2.to_user_id AND e1.to_user_id = e2.from_user_id
      WHERE e1.from_user_id = $1 AND e1.type = 'follow' AND e2.type = 'follow'
      ORDER BY e1.created_at DESC
      LIMIT $2 OFFSET $3`;

    const values = [userId, limit, offset];
    const result: QueryResult = await this.dbPool.query(query, values);

    return result.rows.map(row => this.mapRowToEdge(row));
  }

  async getRecentFollowing(userId: string, since: Date): Promise<Edge[]> {
    const query = `
      SELECT * FROM edges 
      WHERE from_user_id = $1 AND type = 'follow' AND created_at > $2
      ORDER BY created_at DESC`;

    const values = [userId, since];
    const result: QueryResult = await this.dbPool.query(query, values);

    return result.rows.map(row => this.mapRowToEdge(row));
  }

  private mapRowToEdge(row: any): Edge {
    return {
      id: row.id,
      fromUserId: row.from_user_id,
      toUserId: row.to_user_id,
      type: row.type,
      metadata: row.metadata,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }
}