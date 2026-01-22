import { Pool } from 'pg';
import { Escrow } from '@domain/models/Escrow';
import { EscrowRepository } from '@domain/repositories/EscrowRepository';
import { getConfig } from '@bootstrap/config';

export class EscrowRepositoryImpl implements EscrowRepository {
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

  async save(escrow: Escrow): Promise<void> {
    const query = `
      INSERT INTO escrows (
        id, payment_intent_id, payer_id, payee_id, amount, currency, status, 
        release_conditions, dispute_id, created_at, updated_at, release_after
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      ON CONFLICT (id) DO UPDATE SET
        status = EXCLUDED.status,
        dispute_id = EXCLUDED.dispute_id,
        updated_at = EXCLUDED.updated_at,
        release_after = EXCLUDED.release_after
    `;
    
    const values = [
      escrow.id,
      escrow.paymentIntentId,
      escrow.payerId,
      escrow.payeeId,
      escrow.amount,
      escrow.currency,
      escrow.status,
      JSON.stringify(escrow.releaseConditions),
      escrow.disputeId,
      escrow.createdAt,
      escrow.updatedAt,
      escrow.releaseAfter,
    ];
    
    await this.pool.query(query, values);
  }

  async findById(id: string): Promise<Escrow | null> {
    const query = 'SELECT * FROM escrows WHERE id = $1';
    const values = [id];
    const result = await this.pool.query(query, values);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    const row = result.rows[0];
    return {
      id: row.id,
      paymentIntentId: row.payment_intent_id,
      payerId: row.payer_id,
      payeeId: row.payee_id,
      amount: row.amount,
      currency: row.currency,
      status: row.status,
      releaseConditions: JSON.parse(row.release_conditions),
      disputeId: row.dispute_id,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      releaseAfter: row.release_after,
    };
  }

  async findByPaymentIntentId(paymentIntentId: string): Promise<Escrow | null> {
    const query = 'SELECT * FROM escrows WHERE payment_intent_id = $1';
    const values = [paymentIntentId];
    const result = await this.pool.query(query, values);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    const row = result.rows[0];
    return {
      id: row.id,
      paymentIntentId: row.payment_intent_id,
      payerId: row.payer_id,
      payeeId: row.payee_id,
      amount: row.amount,
      currency: row.currency,
      status: row.status,
      releaseConditions: JSON.parse(row.release_conditions),
      disputeId: row.dispute_id,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      releaseAfter: row.release_after,
    };
  }

  async findByPayerId(payerId: string): Promise<Escrow[]> {
    const query = 'SELECT * FROM escrows WHERE payer_id = $1 ORDER BY created_at DESC';
    const values = [payerId];
    const result = await this.pool.query(query, values);
    
    return result.rows.map(row => ({
      id: row.id,
      paymentIntentId: row.payment_intent_id,
      payerId: row.payer_id,
      payeeId: row.payee_id,
      amount: row.amount,
      currency: row.currency,
      status: row.status,
      releaseConditions: JSON.parse(row.release_conditions),
      disputeId: row.dispute_id,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      releaseAfter: row.release_after,
    }));
  }

  async findByPayeeId(payeeId: string): Promise<Escrow[]> {
    const query = 'SELECT * FROM escrows WHERE payee_id = $1 ORDER BY created_at DESC';
    const values = [payeeId];
    const result = await this.pool.query(query, values);
    
    return result.rows.map(row => ({
      id: row.id,
      paymentIntentId: row.payment_intent_id,
      payerId: row.payer_id,
      payeeId: row.payee_id,
      amount: row.amount,
      currency: row.currency,
      status: row.status,
      releaseConditions: JSON.parse(row.release_conditions),
      disputeId: row.dispute_id,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      releaseAfter: row.release_after,
    }));
  }

  async findByStatus(status: string): Promise<Escrow[]> {
    const query = 'SELECT * FROM escrows WHERE status = $1 ORDER BY created_at DESC';
    const values = [status];
    const result = await this.pool.query(query, values);
    
    return result.rows.map(row => ({
      id: row.id,
      paymentIntentId: row.payment_intent_id,
      payerId: row.payer_id,
      payeeId: row.payee_id,
      amount: row.amount,
      currency: row.currency,
      status: row.status,
      releaseConditions: JSON.parse(row.release_conditions),
      disputeId: row.dispute_id,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      releaseAfter: row.release_after,
    }));
  }

  async findPendingAutoReleases(): Promise<Escrow[]> {
    const query = `
      SELECT * FROM escrows 
      WHERE status = 'pending' 
      AND release_after IS NOT NULL 
      AND release_after <= NOW()
      ORDER BY release_after ASC
    `;
    const result = await this.pool.query(query);
    
    return result.rows.map(row => ({
      id: row.id,
      paymentIntentId: row.payment_intent_id,
      payerId: row.payer_id,
      payeeId: row.payee_id,
      amount: row.amount,
      currency: row.currency,
      status: row.status,
      releaseConditions: JSON.parse(row.release_conditions),
      disputeId: row.dispute_id,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      releaseAfter: row.release_after,
    }));
  }

  async deleteById(id: string): Promise<void> {
    const query = 'DELETE FROM escrows WHERE id = $1';
    const values = [id];
    await this.pool.query(query, values);
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}