import { Pool } from 'pg';
import { PaymentIntent } from '@domain/models/PaymentIntent';
import { PaymentIntentRepository } from '@domain/repositories/PaymentIntentRepository';
import { getConfig } from '@bootstrap/config';

export class PaymentIntentRepositoryImpl implements PaymentIntentRepository {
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

  async save(paymentIntent: PaymentIntent): Promise<void> {
    const query = `
      INSERT INTO payment_intents (
        id, method_token, payer_id, amount, currency, status, created_at, updated_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      ON CONFLICT (id) DO UPDATE SET
        status = EXCLUDED.status,
        updated_at = EXCLUDED.updated_at
    `;
    
    const values = [
      paymentIntent.id,
      paymentIntent.methodToken,
      paymentIntent.payerId,
      paymentIntent.amount,
      paymentIntent.currency,
      paymentIntent.status,
      paymentIntent.createdAt,
      paymentIntent.updatedAt,
    ];
    
    await this.pool.query(query, values);
  }

  async findById(id: string): Promise<PaymentIntent | null> {
    const query = 'SELECT * FROM payment_intents WHERE id = $1';
    const values = [id];
    const result = await this.pool.query(query, values);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return result.rows[0];
  }

  async findByPayerId(payerId: string): Promise<PaymentIntent[]> {
    const query = 'SELECT * FROM payment_intents WHERE payer_id = $1 ORDER BY created_at DESC';
    const values = [payerId];
    const result = await this.pool.query(query, values);
    return result.rows;
  }

  async findByStatus(status: string): Promise<PaymentIntent[]> {
    const query = 'SELECT * FROM payment_intents WHERE status = $1 ORDER BY created_at DESC';
    const values = [status];
    const result = await this.pool.query(query, values);
    return result.rows;
  }

  async findUpdatedAfter(timestamp: Date): Promise<PaymentIntent[]> {
    const query = 'SELECT * FROM payment_intents WHERE updated_at > $1 ORDER BY updated_at ASC';
    const values = [timestamp];
    const result = await this.pool.query(query, values);
    return result.rows;
  }

  async deleteById(id: string): Promise<void> {
    const query = 'DELETE FROM payment_intents WHERE id = $1';
    const values = [id];
    await this.pool.query(query, values);
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}