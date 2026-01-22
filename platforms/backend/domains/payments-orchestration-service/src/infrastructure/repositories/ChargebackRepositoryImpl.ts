import { Pool } from 'pg';
import { Chargeback, UserChargebackRate } from '@domain/models/Chargeback';
import { ChargebackRepository } from '@domain/repositories/ChargebackRepository';
import { getConfig } from '@bootstrap/config';

export class ChargebackRepositoryImpl implements ChargebackRepository {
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

  async save(chargeback: Chargeback): Promise<void> {
    const query = `
      INSERT INTO chargebacks (
        id, user_id, payment_intent_id, dispute_id, amount, currency, reason, status, created_at, updated_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      ON CONFLICT (id) DO UPDATE SET
        status = EXCLUDED.status,
        updated_at = EXCLUDED.updated_at
    `;
    
    const values = [
      chargeback.id,
      chargeback.userId,
      chargeback.paymentIntentId,
      chargeback.disputeId,
      chargeback.amount,
      chargeback.currency,
      chargeback.reason,
      chargeback.status,
      chargeback.createdAt,
      chargeback.updatedAt,
    ];
    
    await this.pool.query(query, values);
  }

  async findById(id: string): Promise<Chargeback | null> {
    const query = 'SELECT * FROM chargebacks WHERE id = $1';
    const values = [id];
    const result = await this.pool.query(query, values);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return result.rows[0];
  }

  async findByUserId(userId: string): Promise<Chargeback[]> {
    const query = 'SELECT * FROM chargebacks WHERE user_id = $1 ORDER BY created_at DESC';
    const values = [userId];
    const result = await this.pool.query(query, values);
    return result.rows;
  }

  async findByStatus(status: string): Promise<Chargeback[]> {
    const query = 'SELECT * FROM chargebacks WHERE status = $1 ORDER BY created_at DESC';
    const values = [status];
    const result = await this.pool.query(query, values);
    return result.rows;
  }

  async findRecentChargebacks(userId: string, days: number): Promise<Chargeback[]> {
    const query = `
      SELECT * FROM chargebacks 
      WHERE user_id = $1 
      AND created_at >= NOW() - INTERVAL '${days} days'
      ORDER BY created_at DESC
    `;
    const values = [userId];
    const result = await this.pool.query(query, values);
    return result.rows;
  }

  async calculateUserChargebackRate(userId: string, days: number): Promise<UserChargebackRate> {
    // First, get the total number of transactions for this user in the time period
    const transactionQuery = `
      SELECT COUNT(*) as total_transactions
      FROM payment_intents
      WHERE payer_id = $1
      AND created_at >= NOW() - INTERVAL '${days} days'
    `;
    const transactionValues = [userId];
    const transactionResult = await this.pool.query(transactionQuery, transactionValues);
    const totalTransactions = parseInt(transactionResult.rows[0].total_transactions) || 0;

    // Then, get the total number of chargebacks for this user in the time period
    const chargebackQuery = `
      SELECT COUNT(*) as total_chargebacks
      FROM chargebacks
      WHERE user_id = $1
      AND created_at >= NOW() - INTERVAL '${days} days'
      AND status IN ('lost', 'resolved')
    `;
    const chargebackValues = [userId];
    const chargebackResult = await this.pool.query(chargebackQuery, chargebackValues);
    const totalChargebacks = parseInt(chargebackResult.rows[0].total_chargebacks) || 0;

    // Calculate the chargeback rate
    const chargebackRate = totalTransactions > 0 ? totalChargebacks / totalTransactions : 0;
    
    // Determine if the user should be flagged (chargeback rate > 1%)
    const isFlagged = chargebackRate > 0.01;

    return {
      userId,
      totalTransactions,
      totalChargebacks,
      chargebackRate,
      lastCalculatedAt: new Date(),
      isFlagged
    };
  }

  async findHighRiskUsers(threshold: number, days: number): Promise<UserChargebackRate[]> {
    const query = `
      WITH user_transactions AS (
        SELECT 
          payer_id as user_id,
          COUNT(*) as total_transactions
        FROM payment_intents
        WHERE created_at >= NOW() - INTERVAL '${days} days'
        GROUP BY payer_id
      ),
      user_chargebacks AS (
        SELECT 
          user_id,
          COUNT(*) as total_chargebacks
        FROM chargebacks
        WHERE created_at >= NOW() - INTERVAL '${days} days'
        AND status IN ('lost', 'resolved')
        GROUP BY user_id
      ),
      user_rates AS (
        SELECT 
          ut.user_id,
          ut.total_transactions,
          COALESCE(uc.total_chargebacks, 0) as total_chargebacks,
          CASE 
            WHEN ut.total_transactions > 0 
            THEN COALESCE(uc.total_chargebacks, 0)::float / ut.total_transactions 
            ELSE 0 
          END as chargeback_rate
        FROM user_transactions ut
        LEFT JOIN user_chargebacks uc ON ut.user_id = uc.user_id
      )
      SELECT 
        user_id,
        total_transactions,
        total_chargebacks,
        chargeback_rate,
        NOW() as last_calculated_at,
        chargeback_rate > $1 as is_flagged
      FROM user_rates
      WHERE chargeback_rate > $1
      ORDER BY chargeback_rate DESC
    `;
    
    const values = [threshold];
    const result = await this.pool.query(query, values);
    
    return result.rows.map(row => ({
      userId: row.user_id,
      totalTransactions: parseInt(row.total_transactions),
      totalChargebacks: parseInt(row.total_chargebacks),
      chargebackRate: parseFloat(row.chargeback_rate),
      lastCalculatedAt: row.last_calculated_at,
      isFlagged: row.is_flagged
    }));
  }

  async deleteById(id: string): Promise<void> {
    const query = 'DELETE FROM chargebacks WHERE id = $1';
    const values = [id];
    await this.pool.query(query, values);
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}