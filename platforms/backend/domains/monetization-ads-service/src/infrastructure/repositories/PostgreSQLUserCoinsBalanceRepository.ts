import { Pool } from 'pg';
import { UserCoinsBalance } from '../../domain/models';
import { UserCoinsBalanceRepository } from '../../domain/repositories/UserCoinsBalanceRepository';

export class PostgreSQLUserCoinsBalanceRepository implements UserCoinsBalanceRepository {
  constructor(private dbPool: Pool) {}

  async create(userCoinsBalance: Omit<UserCoinsBalance, 'id' | 'createdAt' | 'updatedAt'>): Promise<UserCoinsBalance> {
    const query = `
      INSERT INTO user_coins_balance (
        user_id, total_coins, available_coins, locked_coins
      ) VALUES ($1, $2, $3, $4)
      RETURNING *
    `;
    
    const values = [
      userCoinsBalance.userId,
      userCoinsBalance.totalCoins,
      userCoinsBalance.availableCoins,
      userCoinsBalance.lockedCoins
    ];
    
    const result = await this.dbPool.query(query, values);
    const row = result.rows[0];
    
    return {
      ...row,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at)
    };
  }

  async findById(id: string): Promise<UserCoinsBalance | null> {
    const query = 'SELECT * FROM user_coins_balance WHERE id = $1';
    const result = await this.dbPool.query(query, [id]);
    const row = result.rows[0];
    
    if (!row) return null;
    
    return {
      ...row,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at)
    };
  }

  async findByUserId(userId: string): Promise<UserCoinsBalance | null> {
    const query = 'SELECT * FROM user_coins_balance WHERE user_id = $1';
    const result = await this.dbPool.query(query, [userId]);
    const row = result.rows[0];
    
    if (!row) return null;
    
    return {
      ...row,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at)
    };
  }

  async update(id: string, updates: Partial<UserCoinsBalance>): Promise<UserCoinsBalance> {
    const fields = [];
    const values = [];
    let index = 1;

    if (updates.totalCoins !== undefined) {
      fields.push(`total_coins = $${index++}`);
      values.push(updates.totalCoins);
    }
    
    if (updates.availableCoins !== undefined) {
      fields.push(`available_coins = $${index++}`);
      values.push(updates.availableCoins);
    }
    
    if (updates.lockedCoins !== undefined) {
      fields.push(`locked_coins = $${index++}`);
      values.push(updates.lockedCoins);
    }

    if (fields.length === 0) {
      return this.findById(id) as Promise<UserCoinsBalance>;
    }

    values.push(id);
    const query = `
      UPDATE user_coins_balance 
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${index}
      RETURNING *
    `;

    const result = await this.dbPool.query(query, values);
    const row = result.rows[0];
    
    return {
      ...row,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at)
    };
  }

  async delete(id: string): Promise<void> {
    const query = 'DELETE FROM user_coins_balance WHERE id = $1';
    await this.dbPool.query(query, [id]);
  }
}