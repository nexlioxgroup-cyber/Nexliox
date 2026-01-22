import { Pool } from 'pg';
import { DsrDeletionRequest } from '../../domain/models/DsrDeletionRequest';
import { DsrDeletionRequestRepository } from '../../domain/repositories/DsrDeletionRequestRepository';
import { getConfig } from '../../bootstrap/config';

export class DsrDeletionRequestRepositoryImpl implements DsrDeletionRequestRepository {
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

  async save(request: DsrDeletionRequest): Promise<void> {
    const query = `
      INSERT INTO dsr_deletion_requests (id, user_id, status, deleted_data, created_at, completed_at)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (id) DO UPDATE SET
        status = EXCLUDED.status,
        deleted_data = EXCLUDED.deleted_data,
        completed_at = EXCLUDED.completed_at
    `;
    
    const values = [
      request.id,
      request.userId,
      request.status,
      JSON.stringify(request.deletedData),
      request.createdAt,
      request.completedAt,
    ];
    
    await this.pool.query(query, values);
  }

  async findById(id: string): Promise<DsrDeletionRequest | null> {
    const query = 'SELECT * FROM dsr_deletion_requests WHERE id = $1';
    const values = [id];
    const result = await this.pool.query(query, values);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return result.rows[0];
  }

  async findByUserId(userId: string): Promise<DsrDeletionRequest[]> {
    const query = 'SELECT * FROM dsr_deletion_requests WHERE user_id = $1 ORDER BY created_at DESC';
    const values = [userId];
    const result = await this.pool.query(query, values);
    return result.rows;
  }

  async findByStatus(status: string): Promise<DsrDeletionRequest[]> {
    const query = 'SELECT * FROM dsr_deletion_requests WHERE status = $1 ORDER BY created_at DESC';
    const values = [status];
    const result = await this.pool.query(query, values);
    return result.rows;
  }

  async deleteById(id: string): Promise<void> {
    const query = 'DELETE FROM dsr_deletion_requests WHERE id = $1';
    const values = [id];
    await this.pool.query(query, values);
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}