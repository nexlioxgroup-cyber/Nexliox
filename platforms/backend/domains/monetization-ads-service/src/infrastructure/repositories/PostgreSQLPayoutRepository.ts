import { Pool } from 'pg';
import { Payout } from '../../domain/models';
import { PayoutRepository } from '../../domain/repositories/PayoutRepository';

export class PostgreSQLPayoutRepository implements PayoutRepository {
  constructor(private dbPool: Pool) {}

  async create(payout: Omit<Payout, 'id' | 'requestedAt' | 'createdAt' | 'updatedAt'>): Promise<Payout> {
    const query = `
      INSERT INTO payouts (
        user_id, amount, currency, payout_method, payout_method_details, status
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    
    const values = [
      payout.userId,
      payout.amount,
      payout.currency,
      payout.payoutMethod,
      payout.payoutMethodDetails ? JSON.stringify(payout.payoutMethodDetails) : null,
      payout.status
    ];
    
    const result = await this.dbPool.query(query, values);
    const row = result.rows[0];
    
    return {
      ...row,
      requestedAt: new Date(row.requested_at),
      processedAt: row.processed_at ? new Date(row.processed_at) : undefined,
      completedAt: row.completed_at ? new Date(row.completed_at) : undefined,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
      failureReason: row.failure_reason
    };
  }

  async findById(id: string): Promise<Payout | null> {
    const query = 'SELECT * FROM payouts WHERE id = $1';
    const result = await this.dbPool.query(query, [id]);
    const row = result.rows[0];
    
    if (!row) return null;
    
    return {
      ...row,
      requestedAt: new Date(row.requested_at),
      processedAt: row.processed_at ? new Date(row.processed_at) : undefined,
      completedAt: row.completed_at ? new Date(row.completed_at) : undefined,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
      failureReason: row.failure_reason
    };
  }

  async findByUserId(userId: string): Promise<Payout[]> {
    const query = `
      SELECT * FROM payouts 
      WHERE user_id = $1 
      ORDER BY requested_at DESC
    `;
    const result = await this.dbPool.query(query, [userId]);
    
    return result.rows.map(row => ({
      ...row,
      requestedAt: new Date(row.requested_at),
      processedAt: row.processed_at ? new Date(row.processed_at) : undefined,
      completedAt: row.completed_at ? new Date(row.completed_at) : undefined,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
      failureReason: row.failure_reason
    }));
  }

  async update(id: string, updates: Partial<Payout>): Promise<Payout> {
    const fields = [];
    const values = [];
    let index = 1;

    if (updates.amount !== undefined) {
      fields.push(`amount = $${index++}`);
      values.push(updates.amount);
    }
    
    if (updates.currency !== undefined) {
      fields.push(`currency = $${index++}`);
      values.push(updates.currency);
    }
    
    if (updates.payoutMethod !== undefined) {
      fields.push(`payout_method = $${index++}`);
      values.push(updates.payoutMethod);
    }
    
    if (updates.payoutMethodDetails !== undefined) {
      fields.push(`payout_method_details = $${index++}`);
      values.push(updates.payoutMethodDetails ? JSON.stringify(updates.payoutMethodDetails) : null);
    }
    
    if (updates.status !== undefined) {
      fields.push(`status = $${index++}`);
      values.push(updates.status);
    }
    
    if (updates.transactionId !== undefined) {
      fields.push(`transaction_id = $${index++}`);
      values.push(updates.transactionId);
    }
    
    if (updates.processedAt !== undefined) {
      fields.push(`processed_at = $${index++}`);
      values.push(updates.processedAt);
    }
    
    if (updates.completedAt !== undefined) {
      fields.push(`completed_at = $${index++}`);
      values.push(updates.completedAt);
    }
    
    if (updates.failureReason !== undefined) {
      fields.push(`failure_reason = $${index++}`);
      values.push(updates.failureReason);
    }

    if (fields.length === 0) {
      return this.findById(id) as Promise<Payout>;
    }

    values.push(id);
    const query = `
      UPDATE payouts 
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${index}
      RETURNING *
    `;

    const result = await this.dbPool.query(query, values);
    const row = result.rows[0];
    
    return {
      ...row,
      requestedAt: new Date(row.requested_at),
      processedAt: row.processed_at ? new Date(row.processed_at) : undefined,
      completedAt: row.completed_at ? new Date(row.completed_at) : undefined,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
      failureReason: row.failure_reason
    };
  }

  async delete(id: string): Promise<void> {
    const query = 'DELETE FROM payouts WHERE id = $1';
    await this.dbPool.query(query, [id]);
  }
}