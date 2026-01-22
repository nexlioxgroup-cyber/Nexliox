import { Pool } from 'pg';
import { DsrExportRequest, DsrExportRequestEntity } from '../../domain/models/DsrExportRequest';
import { DsrExportRequestRepository } from '../../domain/repositories/DsrExportRequestRepository';

export class PostgreSQLDsrExportRequestRepository implements DsrExportRequestRepository {
  constructor(private dbPool: Pool) {}

  async save(request: DsrExportRequest): Promise<void> {
    const query = `
      INSERT INTO dsr_export_requests (id, user_id, status, file_path, expires_at, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      ON CONFLICT (id) 
      DO UPDATE SET 
        status = $3,
        file_path = $4,
        expires_at = $5,
        updated_at = $7
    `;

    await this.dbPool.query(query, [
      request.id,
      request.userId,
      request.status,
      request.filePath,
      request.expiresAt,
      request.createdAt,
      request.updatedAt
    ]);
  }

  async findById(id: string): Promise<DsrExportRequest | null> {
    const query = `
      SELECT id, user_id, status, file_path, expires_at, created_at, updated_at
      FROM dsr_export_requests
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
      filePath: row.file_path,
      expiresAt: row.expires_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  async findByUserId(userId: string): Promise<DsrExportRequest[]> {
    const query = `
      SELECT id, user_id, status, file_path, expires_at, created_at, updated_at
      FROM dsr_export_requests
      WHERE user_id = $1
      ORDER BY created_at DESC
    `;

    const result = await this.dbPool.query(query, [userId]);
    return result.rows.map(row => ({
      id: row.id,
      userId: row.user_id,
      status: row.status,
      filePath: row.file_path,
      expiresAt: row.expires_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    }));
  }

  async deleteById(id: string): Promise<void> {
    const query = 'DELETE FROM dsr_export_requests WHERE id = $1';
    await this.dbPool.query(query, [id]);
  }

  async findExpired(): Promise<DsrExportRequest[]> {
    const query = `
      SELECT id, user_id, status, file_path, expires_at, created_at, updated_at
      FROM dsr_export_requests
      WHERE expires_at < NOW() AND status != 'failed'
    `;

    const result = await this.dbPool.query(query);
    return result.rows.map(row => ({
      id: row.id,
      userId: row.user_id,
      status: row.status,
      filePath: row.file_path,
      expiresAt: row.expires_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    }));
  }
}