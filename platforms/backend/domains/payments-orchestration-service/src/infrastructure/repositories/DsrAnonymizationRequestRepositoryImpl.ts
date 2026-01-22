import { Pool } from 'pg';
import { DsrAnonymizationRequest } from '../../domain/models/DsrAnonymizationRequest';
import { DsrAnonymizationRequestRepository } from '../../domain/repositories/DsrAnonymizationRequestRepository';
import { getConfig } from '../../bootstrap/config';

export class DsrAnonymizationRequestRepositoryImpl implements DsrAnonymizationRequestRepository {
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

  async save(request: DsrAnonymizationRequest): Promise<void> {
    const query = `
      INSERT INTO dsr_anonymization_requests (id, user_id, status, anonymized_fields, created_at, completed_at)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (id) DO UPDATE SET
        status = EXCLUDED.status,
        anonymized_fields = EXCLUDED.anonymized_fields,
        completed_at = EXCLUDED.completed_at
    `;
    
    const values = [
      request.id,
      request.userId,
      request.status,
      JSON.stringify(request.anonymizedFields),
      request.createdAt,
      request.completedAt,
    ];
    
    await this.pool.query(query, values);
  }

  async findById(id: string): Promise<DsrAnonymizationRequest | null> {
    const query = 'SELECT * FROM dsr_anonymization_requests WHERE id = $1';
    const values = [id];
    const result = await this.pool.query(query, values);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return result.rows[0];
  }

  async findByUserId(userId: string): Promise<DsrAnonymizationRequest[]> {
    const query = 'SELECT * FROM dsr_anonymization_requests WHERE user_id = $1 ORDER BY created_at DESC';
    const values = [userId];
    const result = await this.pool.query(query, values);
    return result.rows;
  }

  async findByStatus(status: string): Promise<DsrAnonymizationRequest[]> {
    const query = 'SELECT * FROM dsr_anonymization_requests WHERE status = $1 ORDER BY created_at DESC';
    const values = [status];
    const result = await this.pool.query(query, values);
    return result.rows;
  }

  async deleteById(id: string): Promise<void> {
    const query = 'DELETE FROM dsr_anonymization_requests WHERE id = $1';
    const values = [id];
    await this.pool.query(query, values);
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}