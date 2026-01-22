import { Pool } from 'pg';
import { Refund } from '@domain/models/Refund';
import { RefundRepository as IRefundRepository } from '@domain/repositories/RefundRepository';
import { getConfig } from '@bootstrap/config';

export class RefundRepository implements IRefundRepository {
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

  async save(refund: Refund): Promise<void> {
    const query = `
      INSERT INTO refunds (
        id, payment_intent_id, amount, status, reason, created_at, updated_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      ON CONFLICT (id) DO UPDATE SET
        status = EXCLUDED.status,
        updated_at = EXCLUDED.updated_at
    `;
    
    const values = [
      refund.id,
      refund.paymentIntentId,
      refund.amount,
      refund.status,
      refund.reason,
      refund.createdAt,
      refund.updatedAt,
    ];
    
    await this.pool.query(query, values);
  }

  async findById(id: string): Promise<Refund | null> {
    const query = 'SELECT * FROM refunds WHERE id = $1';
    const values = [id];
    const result = await this.pool.query(query, values);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return result.rows[0];
  }

  async findByPaymentIntentId(paymentIntentId: string): Promise<Refund[]> {
    const query = 'SELECT * FROM refunds WHERE payment_intent_id = $1 ORDER BY created_at DESC';
    const values = [paymentIntentId];
    const result = await this.pool.query(query, values);
    return result.rows;
  }

  async findByStatus(status: string): Promise<Refund[]> {
    const query = 'SELECT * FROM refunds WHERE status = $1 ORDER BY created_at DESC';
    const values = [status];
    const result = await this.pool.query(query, values);
    return result.rows;
  }

  async findUpdatedAfter(timestamp: Date): Promise<Refund[]> {
    const query = 'SELECT * FROM refunds WHERE updated_at > $1 ORDER BY updated_at ASC';
    const values = [timestamp];
    const result = await this.pool.query(query, values);
    return result.rows;
  }

  async deleteById(id: string): Promise<void> {
    const query = 'DELETE FROM refunds WHERE id = $1';
    const values = [id];
    await this.pool.query(query, values);
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}