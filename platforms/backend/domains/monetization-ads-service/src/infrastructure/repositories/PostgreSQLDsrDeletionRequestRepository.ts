import { Pool } from 'pg';
import { DsrDeletionRequest } from '../../domain/models/DsrDeletionRequest';
import { DsrDeletionRequestRepository } from '../../domain/repositories/DsrDeletionRequestRepository';

export class PostgreSQLDsrDeletionRequestRepository implements DsrDeletionRequestRepository {
  constructor(private dbPool: Pool) {}

  async save(request: DsrDeletionRequest): Promise<void> {
    const query = `
      INSERT INTO dsr_deletion_requests (id, user_id, status, deleted_data, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (id) 
      DO UPDATE SET 
        status = $3,
        deleted_data = $4,
        updated_at = $6
    `;

    await this.dbPool.query(query, [
      request.id,
      request.userId,
      request.status,
      request.deletedData ? JSON.stringify(request.deletedData) : null,
      request.createdAt,
      request.updatedAt
    ]);
  }

  async findById(id: string): Promise<DsrDeletionRequest | null> {
    const query = `
      SELECT id, user_id, status, deleted_data, created_at, updated_at
      FROM dsr_deletion_requests
      WHERE id = $1
    `;

    const result = await this.dbPool.query(query, [id]);
    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      id: row.id,
      userId: row.user_id,
      status: row.status,
      deletedData: row.deleted_data ? JSON.parse(row.deleted_data) : undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  async findByUserId(userId: string): Promise<DsrDeletionRequest[]> {
    const query = `
      SELECT id, user_id, status, deleted_data, created_at, updated_at
      FROM dsr_deletion_requests
      WHERE user_id = $1
      ORDER BY created_at DESC
    `;

    const result = await this.dbPool.query(query, [userId]);
    return result.rows.map(row => ({
      id: row.id,
      userId: row.user_id,
      status: row.status,
      deletedData: row.deleted_data ? JSON.parse(row.deleted_data) : undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    }));
  }

  async deleteById(id: string): Promise<void> {
    const query = 'DELETE FROM dsr_deletion_requests WHERE id = $1';
    await this.dbPool.query(query, [id]);
  }
}