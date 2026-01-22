import { Pool } from 'pg';
import { Dispute } from '@domain/models/Dispute';
import { DisputeRepository } from '@domain/repositories/DisputeRepository';
import { getConfig } from '@bootstrap/config';

export class DisputeRepositoryImpl implements DisputeRepository {
  protected pool: Pool;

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

  async save(dispute: Dispute): Promise<void> {
    const query = `
      INSERT INTO disputes (
        id, payment_intent_id, status, reason, resolution, evidence, created_at, updated_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      ON CONFLICT (id) DO UPDATE SET
        status = EXCLUDED.status,
        resolution = EXCLUDED.resolution,
        updated_at = EXCLUDED.updated_at
    `;
    
    const values = [
      dispute.id,
      dispute.paymentIntentId,
      dispute.status,
      dispute.reason,
      dispute.resolution,
      dispute.evidence,
      dispute.createdAt,
      dispute.updatedAt,
    ];
    
    await this.pool.query(query, values);
  }

  async findById(id: string): Promise<Dispute | null> {
    const query = 'SELECT * FROM disputes WHERE id = $1';
    const values = [id];
    const result = await this.pool.query(query, values);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return result.rows[0];
  }

  async findByPaymentIntentId(paymentIntentId: string): Promise<Dispute[]> {
    const query = 'SELECT * FROM disputes WHERE payment_intent_id = $1 ORDER BY created_at DESC';
    const values = [paymentIntentId];
    const result = await this.pool.query(query, values);
    return result.rows;
  }

  async findByStatus(status: string): Promise<Dispute[]> {
    const query = 'SELECT * FROM disputes WHERE status = $1 ORDER BY created_at DESC';
    const values = [status];
    const result = await this.pool.query(query, values);
    return result.rows;
  }

  async findUpdatedAfter(timestamp: Date): Promise<Dispute[]> {
    const query = 'SELECT * FROM disputes WHERE updated_at > $1 ORDER BY updated_at ASC';
    const values = [timestamp];
    const result = await this.pool.query(query, values);
    return result.rows;
  }

  async deleteById(id: string): Promise<void> {
    const query = 'DELETE FROM disputes WHERE id = $1';
    const values = [id];
    await this.pool.query(query, values);
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}