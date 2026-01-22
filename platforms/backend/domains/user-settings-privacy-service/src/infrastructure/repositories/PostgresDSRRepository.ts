/**
 * PostgreSQL implementation of DSR Repository
 */

import { Pool } from 'pg';
import { DSRRequest, DSRType, DSRStatus, DSRScope } from '../../domain/models/DSRRequest';
import { DSRRepository } from '../../domain/models/DSRRepository';

export class PostgresDSRRepository implements DSRRepository {
  constructor(private readonly pool: Pool) {}

  async findById(id: string): Promise<DSRRequest | null> {
    const query = `
      SELECT id, user_id, type, scope, status, requested_at, completed_at, region
      FROM dsr_requests
      WHERE id = $1
    `;

    const result = await this.pool.query(query, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    
    return new DSRRequest(
      row.id,
      row.user_id,
      row.type as DSRType,
      row.scope as DSRScope,
      row.status as DSRStatus,
      row.requested_at,
      row.completed_at,
      row.region
    );
  }

  async findByUserId(userId: string): Promise<DSRRequest[]> {
    const query = `
      SELECT id, user_id, type, scope, status, requested_at, completed_at, region
      FROM dsr_requests
      WHERE user_id = $1
      ORDER BY requested_at DESC
    `;

    const result = await this.pool.query(query, [userId]);
    
    return result.rows.map(row => 
      new DSRRequest(
        row.id,
        row.user_id,
        row.type as DSRType,
        row.scope as DSRScope,
        row.status as DSRStatus,
        row.requested_at,
        row.completed_at,
        row.region
      )
    );
  }

  async create(request: DSRRequest): Promise<DSRRequest> {
    const query = `
      INSERT INTO dsr_requests (
        id, user_id, type, scope, status, requested_at, completed_at, region
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id, user_id, type, scope, status, requested_at, completed_at, region
    `;

    const values = [
      request.id,
      request.user_id,
      request.type,
      request.scope,
      request.status,
      request.requested_at,
      request.completed_at,
      request.region
    ];

    const result = await this.pool.query(query, values);
    const row = result.rows[0];
    
    return new DSRRequest(
      row.id,
      row.user_id,
      row.type as DSRType,
      row.scope as DSRScope,
      row.status as DSRStatus,
      row.requested_at,
      row.completed_at,
      row.region
    );
  }

  async update(request: DSRRequest): Promise<DSRRequest> {
    const query = `
      UPDATE dsr_requests
      SET status = $2, completed_at = $3
      WHERE id = $1
      RETURNING id, user_id, type, scope, status, requested_at, completed_at, region
    `;

    const values = [
      request.id,
      request.status,
      request.completed_at
    ];

    const result = await this.pool.query(query, values);
    const row = result.rows[0];
    
    return new DSRRequest(
      row.id,
      row.user_id,
      row.type as DSRType,
      row.scope as DSRScope,
      row.status as DSRStatus,
      row.requested_at,
      row.completed_at,
      row.region
    );
  }

  async delete(id: string): Promise<void> {
    const query = 'DELETE FROM dsr_requests WHERE id = $1';
    await this.pool.query(query, [id]);
  }
}