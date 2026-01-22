import { Pool } from 'pg';
import { DsrAnonymizationRequest } from '../../domain/models/DsrAnonymizationRequest';
import { DsrAnonymizationRequestRepository } from '../../domain/repositories/DsrAnonymizationRequestRepository';

export class PostgreSQLDsrAnonymizationRequestRepository implements DsrAnonymizationRequestRepository {
  constructor(private dbPool: Pool) {}

  async save(request: DsrAnonymizationRequest): Promise<void> {
    const query = `
      INSERT INTO dsr_anonymization_requests (id, user_id, status, anonymized_fields, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (id) 
      DO UPDATE SET 
        status = $3,
        anonymized_fields = $4,
        updated_at = $6
    `;

    await this.dbPool.query(query, [
      request.id,
      request.userId,
      request.status,
      request.anonymizedFields ? JSON.stringify(request.anonymizedFields) : null,
      request.createdAt,
      request.updatedAt
    ]);
  }

  async findById(id: string): Promise<DsrAnonymizationRequest | null> {
    const query = `
      SELECT id, user_id, status, anonymized_fields, created_at, updated_at
      FROM dsr_anonymization_requests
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
      anonymizedFields: row.anonymized_fields ? JSON.parse(row.anonymized_fields) : undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  async findByUserId(userId: string): Promise<DsrAnonymizationRequest[]> {
    const query = `
      SELECT id, user_id, status, anonymized_fields, created_at, updated_at
      FROM dsr_anonymization_requests
      WHERE user_id = $1
      ORDER BY created_at DESC
    `;

    const result = await this.dbPool.query(query, [userId]);
    return result.rows.map(row => ({
      id: row.id,
      userId: row.user_id,
      status: row.status,
      anonymizedFields: row.anonymized_fields ? JSON.parse(row.anonymized_fields) : undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    }));
  }

  async deleteById(id: string): Promise<void> {
    const query = 'DELETE FROM dsr_anonymization_requests WHERE id = $1';
    await this.dbPool.query(query, [id]);
  }
}