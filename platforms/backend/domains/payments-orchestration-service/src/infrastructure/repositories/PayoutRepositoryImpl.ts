import { Pool } from 'pg';
import { Payout } from '@domain/models/Payout';
import { PayoutRepository } from '@domain/repositories/PayoutRepository';
import { getConfig } from '@bootstrap/config';

export class PayoutRepositoryImpl implements PayoutRepository {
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

  async save(payout: Payout): Promise<void> {
    const query = `
      INSERT INTO payouts (
        id, user_id, payout_ref, status, scheduled_at, completed_at, amount, currency, risk_level, created_at, updated_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      ON CONFLICT (id) DO UPDATE SET
        status = EXCLUDED.status,
        completed_at = EXCLUDED.completed_at,
        updated_at = EXCLUDED.updated_at
    `;
    
    const values = [
      payout.id,
      payout.userId,
      payout.payoutRef,
      payout.status,
      payout.scheduledAt,
      payout.completedAt,
      payout.amount,
      payout.currency,
      payout.riskLevel,
      payout.createdAt,
      payout.updatedAt,
    ];
    
    await this.pool.query(query, values);
  }

  async findById(id: string): Promise<Payout | null> {
    const query = 'SELECT * FROM payouts WHERE id = $1';
    const values = [id];
    const result = await this.pool.query(query, values);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return result.rows[0];
  }

  async findByUserId(userId: string): Promise<Payout[]> {
    const query = 'SELECT * FROM payouts WHERE user_id = $1 ORDER BY created_at DESC';
    const values = [userId];
    const result = await this.pool.query(query, values);
    return result.rows;
  }

  async findByStatus(status: string): Promise<Payout[]> {
    const query = 'SELECT * FROM payouts WHERE status = $1 ORDER BY created_at DESC';
    const values = [status];
    const result = await this.pool.query(query, values);
    return result.rows;
  }

  async findUpdatedAfter(timestamp: Date): Promise<Payout[]> {
    const query = 'SELECT * FROM payouts WHERE updated_at > $1 ORDER BY updated_at ASC';
    const values = [timestamp];
    const result = await this.pool.query(query, values);
    return result.rows;
  }

  async deleteById(id: string): Promise<void> {
    const query = 'DELETE FROM payouts WHERE id = $1';
    const values = [id];
    await this.pool.query(query, values);
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}