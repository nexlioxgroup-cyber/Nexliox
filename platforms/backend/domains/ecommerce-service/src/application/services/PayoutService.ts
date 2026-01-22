import { DatabaseConnection } from '../../infrastructure/database/DatabaseConnection';
import { DatabaseService } from '../../infrastructure/database/DatabaseService';
import { QueryResult } from 'pg';

export enum PayoutMethod {
  UPI = 'upi',
  Paytm = 'paytm',
  GiftCard = 'gift_card',
  BankTransfer = 'bank_transfer'
}

export enum PayoutStatus {
  Pending = 'pending',
  Processing = 'processing',
  Completed = 'completed',
  Failed = 'failed'
}

export class PayoutService {
  private db: DatabaseService;

  constructor() {
    const dbConnection = DatabaseConnection.getInstance();
    this.db = dbConnection.getDatabaseService();
  }

  /**
   * Initiate a payout to a user
   * @param payoutData The payout data
   */
  async initiatePayout(payoutData: InitiatePayoutRequest): Promise<PayoutTransaction> {
    const payoutId = this.generateId();
    
    const query = `
      INSERT INTO payout_transactions (
        id, user_id, amount, payout_method, payout_reference, status, metadata, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;
    
    const values = [
      payoutId,
      payoutData.userId,
      payoutData.amount,
      payoutData.method,
      payoutData.payoutReference || null,
      PayoutStatus.Pending,
      payoutData.metadata ? JSON.stringify(payoutData.metadata) : null,
      new Date(),
      new Date()
    ];
    
    const result: QueryResult = await this.db.query(query, values);
    
    return this.mapRowToPayoutTransaction(result.rows[0]);
  }

  /**
   * Update payout status
   * @param payoutId The payout ID
   * @param status The new status
   * @param payoutReference Optional payout reference
   */
  async updatePayoutStatus(payoutId: string, status: PayoutStatus, payoutReference?: string): Promise<PayoutTransaction> {
    let query = `UPDATE payout_transactions SET status = $1, updated_at = $2`;
    const values: any[] = [status, new Date()];
    
    if (payoutReference) {
      query += `, payout_reference = $3 WHERE id = $4`;
      values.push(payoutReference, payoutId);
    } else {
      query += ` WHERE id = $1`;
      values.push(payoutId);
    }
    
    await this.db.query(query, values);
    
    return await this.getPayoutById(payoutId);
  }

  /**
   * Get a payout by ID
   * @param payoutId The payout ID
   */
  async getPayoutById(payoutId: string): Promise<PayoutTransaction> {
    const query = 'SELECT * FROM payout_transactions WHERE id = $1';
    const result: QueryResult = await this.db.query(query, [payoutId]);
    
    if (result.rows.length === 0) {
      throw new Error('Payout transaction not found');
    }
    
    return this.mapRowToPayoutTransaction(result.rows[0]);
  }

  /**
   * Get payouts by user ID
   * @param userId The user ID
   */
  async getPayoutsByUser(userId: string): Promise<PayoutTransaction[]> {
    const query = 'SELECT * FROM payout_transactions WHERE user_id = $1 ORDER BY created_at DESC';
    const result: QueryResult = await this.db.query(query, [userId]);
    
    return result.rows.map(row => this.mapRowToPayoutTransaction(row));
  }

  /**
   * Get payouts by status
   * @param status The payout status
   */
  async getPayoutsByStatus(status: PayoutStatus): Promise<PayoutTransaction[]> {
    const query = 'SELECT * FROM payout_transactions WHERE status = $1 ORDER BY created_at DESC';
    const result: QueryResult = await this.db.query(query, [status]);
    
    return result.rows.map(row => this.mapRowToPayoutTransaction(row));
  }

  /**
   * Process pending payouts
   */
  async processPendingPayouts(): Promise<PayoutTransaction[]> {
    const query = 'SELECT * FROM payout_transactions WHERE status = $1 ORDER BY created_at ASC';
    const result: QueryResult = await this.db.query(query, [PayoutStatus.Pending]);
    
    return result.rows.map(row => this.mapRowToPayoutTransaction(row));
  }

  /**
   * Calculate total payout amount for a user
   * @param userId The user ID
   */
  async getTotalPayoutAmount(userId: string): Promise<number> {
    const query = 'SELECT SUM(amount) as total FROM payout_transactions WHERE user_id = $1';
    const result: QueryResult = await this.db.query(query, [userId]);
    
    return parseFloat(result.rows[0].total) || 0;
  }

  /**
   * Generate a unique ID
   * @private
   */
  private generateId(): string {
    return 'pout_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  /**
   * Map database row to PayoutTransaction domain model
   * @param row Database row
   */
  private mapRowToPayoutTransaction(row: any): PayoutTransaction {
    let metadata: Record<string, any> | undefined;
    if (row.metadata) {
      if (typeof row.metadata === 'string') {
        try {
          metadata = JSON.parse(row.metadata);
        } catch (e) {
          metadata = row.metadata;
        }
      } else {
        metadata = row.metadata;
      }
    }
    
    return {
      id: row.id,
      userId: row.user_id,
      amount: parseFloat(row.amount),
      method: row.payout_method,
      payoutReference: row.payout_reference,
      status: row.status,
      metadata: metadata,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }
}

export interface InitiatePayoutRequest {
  userId: string;
  amount: number;
  method: PayoutMethod;
  payoutReference?: string;
  metadata?: Record<string, any>;
}

export interface PayoutTransaction {
  id: string;
  userId: string;
  amount: number;
  method: PayoutMethod;
  payoutReference?: string;
  status: PayoutStatus;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}