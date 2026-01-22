import { Pool } from 'pg';
import { CoinEarning } from '../../domain/models';
import { CoinEarningRepository } from '../../domain/repositories/CoinEarningRepository';

export class PostgreSQLCoinEarningRepository implements CoinEarningRepository {
  constructor(private dbPool: Pool) {}

  async create(coinEarning: Omit<CoinEarning, 'id' | 'createdAt'>): Promise<CoinEarning> {
    const query = `
      INSERT INTO coin_earnings (
        user_id, amount, reason, source_type, source_id, metadata
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    
    const values = [
      coinEarning.userId,
      coinEarning.amount,
      coinEarning.reason,
      coinEarning.sourceType,
      coinEarning.sourceId,
      coinEarning.metadata ? JSON.stringify(coinEarning.metadata) : null
    ];
    
    const result = await this.dbPool.query(query, values);
    const row = result.rows[0];
    
    return {
      ...row,
      createdAt: new Date(row.created_at)
    };
  }

  async findById(id: string): Promise<CoinEarning | null> {
    const query = 'SELECT * FROM coin_earnings WHERE id = $1';
    const result = await this.dbPool.query(query, [id]);
    const row = result.rows[0];
    
    if (!row) return null;
    
    return {
      ...row,
      createdAt: new Date(row.created_at)
    };
  }

  async findByUserId(userId: string, limit: number = 50, offset: number = 0): Promise<CoinEarning[]> {
    const query = `
      SELECT * FROM coin_earnings 
      WHERE user_id = $1 
      ORDER BY created_at DESC 
      LIMIT $2 OFFSET $3
    `;
    const result = await this.dbPool.query(query, [userId, limit, offset]);
    
    return result.rows.map(row => ({
      ...row,
      createdAt: new Date(row.created_at)
    }));
  }

  async findByUserIdAndSource(userId: string, sourceType: string): Promise<CoinEarning[]> {
    const query = `
      SELECT * FROM coin_earnings 
      WHERE user_id = $1 AND source_type = $2
      ORDER BY created_at DESC
    `;
    const result = await this.dbPool.query(query, [userId, sourceType]);
    
    return result.rows.map(row => ({
      ...row,
      createdAt: new Date(row.created_at)
    }));
  }

  async getTotalEarningsByUserId(userId: string): Promise<number> {
    const query = `
      SELECT SUM(amount) as total FROM coin_earnings 
      WHERE user_id = $1
    `;
    const result = await this.dbPool.query(query, [userId]);
    
    const total = result.rows[0].total;
    return total ? parseInt(total) : 0;
  }

  async findAll(limit: number = 50, offset: number = 0): Promise<CoinEarning[]> {
    const query = `
      SELECT * FROM coin_earnings 
      ORDER BY created_at DESC 
      LIMIT $1 OFFSET $2
    `;
    const result = await this.dbPool.query(query, [limit, offset]);
    
    return result.rows.map(row => ({
      ...row,
      createdAt: new Date(row.created_at)
    }));
  }

  async delete(id: string): Promise<void> {
    const query = 'DELETE FROM coin_earnings WHERE id = $1';
    await this.dbPool.query(query, [id]);
  }
}