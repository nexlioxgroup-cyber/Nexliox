import { Pool } from 'pg';
import { DsrExportRequest } from '../../domain/models/DsrExportRequest';
import { DsrExportRequestRepository } from '../../domain/repositories/DsrExportRequestRepository';
import { getConfig } from '../../bootstrap/config';

export class DsrExportRequestRepositoryImpl implements DsrExportRequestRepository {
  private pool: Pool;

  constructor() {
    const config = getConfig();
    this.pool = new Pool({
      host: config.postgresHost,
      port: config.postgresPort,
      database: config.postgresDatabase,
      user: config.postgresUser,
      password: config.postgresPassword,
    });
  }

  async save(request: DsrExportRequest): Promise<void> {
    const query = `
      INSERT INTO dsr_export_requests (id, user_id, status, file_path, created_at, completed_at, expires_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      ON CONFLICT (id) DO UPDATE SET
        status = EXCLUDED.status,
        file_path = EXCLUDED.file_path,
        completed_at = EXCLUDED.completed_at,
        expires_at = EXCLUDED.expires_at
    `;
    
    const values = [
      request.id,
      request.userId,
      request.status,
      request.filePath,
      request.createdAt,
      request.completedAt,
      request.expiresAt,
    ];
    
    await this.pool.query(query, values);
  }

  async findById(id: string): Promise<DsrExportRequest | null> {
    const query = 'SELECT * FROM dsr_export_requests WHERE id = $1';
    const values = [id];
    const result = await this.pool.query(query, values);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return result.rows[0];
  }

  async findByUserId(userId: string): Promise<DsrExportRequest[]> {
    const query = 'SELECT * FROM dsr_export_requests WHERE user_id = $1 ORDER BY created_at DESC';
    const values = [userId];
    const result = await this.pool.query(query, values);
    return result.rows;
  }

  async findByStatus(status: string): Promise<DsrExportRequest[]> {
    const query = 'SELECT * FROM dsr_export_requests WHERE status = $1 ORDER BY created_at DESC';
    const values = [status];
    const result = await this.pool.query(query, values);
    return result.rows;
  }

  async deleteById(id: string): Promise<void> {
    const query = 'DELETE FROM dsr_export_requests WHERE id = $1';
    const values = [id];
    await this.pool.query(query, values);
  }

  async deleteExpired(): Promise<number> {
    const query = 'DELETE FROM dsr_export_requests WHERE expires_at <= NOW()';
    const result = await this.pool.query(query);
    return result.rowCount ? result.rowCount : 0;
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}