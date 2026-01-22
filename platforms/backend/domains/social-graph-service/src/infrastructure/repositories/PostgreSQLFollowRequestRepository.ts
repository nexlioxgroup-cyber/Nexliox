import { Pool, QueryResult } from 'pg';
import { FollowRequestRepository } from '../../domain/repositories/FollowRequestRepository';
import { FollowRequest } from '../../domain/models/FollowRequest';
import { v4 as uuidv4 } from 'uuid';

export class PostgreSQLFollowRequestRepository implements FollowRequestRepository {
  constructor(private dbPool: Pool) {}

  async create(request: Omit<FollowRequest, 'id' | 'createdAt' | 'updatedAt'>): Promise<FollowRequest> {
    const id = uuidv4();
    const now = new Date();

    const query = `
      INSERT INTO follow_requests (id, from_user_id, to_user_id, status, expires_at, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *`;

    const values = [
      id,
      request.fromUserId,
      request.toUserId,
      request.status,
      request.expiresAt,
      now,
      now
    ];

    const result: QueryResult = await this.dbPool.query(query, values);
    return this.mapRowToFollowRequest(result.rows[0]);
  }

  async findById(id: string): Promise<FollowRequest | null> {
    const query = 'SELECT * FROM follow_requests WHERE id = $1';
    const values = [id];
    const result: QueryResult = await this.dbPool.query(query, values);

    if (result.rows.length === 0) {
      return null;
    }

    return this.mapRowToFollowRequest(result.rows[0]);
  }

  async findByUsers(fromUserId: string, toUserId: string): Promise<FollowRequest | null> {
    const query = `
      SELECT * FROM follow_requests 
      WHERE from_user_id = $1 AND to_user_id = $2`;

    const values = [fromUserId, toUserId];
    const result: QueryResult = await this.dbPool.query(query, values);

    if (result.rows.length === 0) {
      return null;
    }

    return this.mapRowToFollowRequest(result.rows[0]);
  }

  async update(id: string, updates: Partial<FollowRequest>): Promise<FollowRequest> {
    const fields: string[] = [];
    const values: any[] = [];
    let index = 1;

    if (updates.status !== undefined) {
      fields.push(`status = $${index++}`);
      values.push(updates.status);
    }

    if (updates.expiresAt !== undefined) {
      fields.push(`expires_at = $${index++}`);
      values.push(updates.expiresAt);
    }

    fields.push(`updated_at = $${index++}`);
    values.push(new Date());

    values.push(id);

    const query = `
      UPDATE follow_requests 
      SET ${fields.join(', ')}
      WHERE id = $${index}
      RETURNING *`;

    const result: QueryResult = await this.dbPool.query(query, values);
    
    if (result.rows.length === 0) {
      throw new Error('Follow request not found');
    }

    return this.mapRowToFollowRequest(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const query = 'DELETE FROM follow_requests WHERE id = $1';
    const values = [id];
    await this.dbPool.query(query, values);
  }

  async findPendingRequests(toUserId: string, limit: number, offset: number): Promise<FollowRequest[]> {
    const query = `
      SELECT * FROM follow_requests 
      WHERE to_user_id = $1 AND status = 'pending'
      ORDER BY created_at DESC
      LIMIT $2 OFFSET $3`;

    const values = [toUserId, limit, offset];
    const result: QueryResult = await this.dbPool.query(query, values);

    return result.rows.map(row => this.mapRowToFollowRequest(row));
  }

  async expireRequests(expiryDate: Date): Promise<number> {
    const query = `
      UPDATE follow_requests 
      SET status = 'expired', updated_at = $1
      WHERE expires_at < $1 AND status = 'pending'
      RETURNING id`;

    const values = [expiryDate];
    const result: QueryResult = await this.dbPool.query(query, values);

    return result.rowCount || 0;
  }

  async getRecentRequests(fromUserId: string, since: Date): Promise<FollowRequest[]> {
    const query = `
      SELECT * FROM follow_requests 
      WHERE from_user_id = $1 AND created_at > $2
      ORDER BY created_at DESC`;

    const values = [fromUserId, since];
    const result: QueryResult = await this.dbPool.query(query, values);

    return result.rows.map(row => this.mapRowToFollowRequest(row));
  }

  private mapRowToFollowRequest(row: any): FollowRequest {
    return {
      id: row.id,
      fromUserId: row.from_user_id,
      toUserId: row.to_user_id,
      status: row.status,
      expiresAt: row.expires_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }
}