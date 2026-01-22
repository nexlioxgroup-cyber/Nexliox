import { Pool } from 'pg';
import { UserReward } from '../../domain/models';
import { UserRewardRepository } from '../../domain/repositories/UserRewardRepository';

export class PostgreSQLUserRewardRepository implements UserRewardRepository {
  constructor(private dbPool: Pool) {}

  async create(userReward: Omit<UserReward, 'id' | 'createdAt' | 'updatedAt'>): Promise<UserReward> {
    const query = `
      INSERT INTO user_rewards (
        user_id, reward_type, reward_name, reward_description, reward_value, metadata, claimed
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
    
    const values = [
      userReward.userId,
      userReward.rewardType,
      userReward.rewardName,
      userReward.rewardDescription,
      userReward.rewardValue,
      userReward.metadata ? JSON.stringify(userReward.metadata) : null,
      userReward.claimed
    ];
    
    const result = await this.dbPool.query(query, values);
    const row = result.rows[0];
    
    return {
      ...row,
      claimed: row.claimed,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
      claimedAt: row.claimed_at ? new Date(row.claimed_at) : undefined,
      expiresAt: row.expires_at ? new Date(row.expires_at) : undefined
    };
  }

  async findById(id: string): Promise<UserReward | null> {
    const query = 'SELECT * FROM user_rewards WHERE id = $1';
    const result = await this.dbPool.query(query, [id]);
    const row = result.rows[0];
    
    if (!row) return null;
    
    return {
      ...row,
      claimed: row.claimed,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
      claimedAt: row.claimed_at ? new Date(row.claimed_at) : undefined,
      expiresAt: row.expires_at ? new Date(row.expires_at) : undefined
    };
  }

  async findByUserId(userId: string): Promise<UserReward[]> {
    const query = `
      SELECT * FROM user_rewards 
      WHERE user_id = $1 
      ORDER BY created_at DESC
    `;
    const result = await this.dbPool.query(query, [userId]);
    
    return result.rows.map(row => ({
      ...row,
      claimed: row.claimed,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
      claimedAt: row.claimed_at ? new Date(row.claimed_at) : undefined,
      expiresAt: row.expires_at ? new Date(row.expires_at) : undefined
    }));
  }

  async findByUserIdAndClaimStatus(userId: string, claimed: boolean): Promise<UserReward[]> {
    const query = `
      SELECT * FROM user_rewards 
      WHERE user_id = $1 AND claimed = $2
      ORDER BY created_at DESC
    `;
    const result = await this.dbPool.query(query, [userId, claimed]);
    
    return result.rows.map(row => ({
      ...row,
      claimed: row.claimed,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
      claimedAt: row.claimed_at ? new Date(row.claimed_at) : undefined,
      expiresAt: row.expires_at ? new Date(row.expires_at) : undefined
    }));
  }

  async update(id: string, updates: Partial<UserReward>): Promise<UserReward> {
    const fields = [];
    const values = [];
    let index = 1;

    if (updates.rewardType !== undefined) {
      fields.push(`reward_type = $${index++}`);
      values.push(updates.rewardType);
    }
    
    if (updates.rewardName !== undefined) {
      fields.push(`reward_name = $${index++}`);
      values.push(updates.rewardName);
    }
    
    if (updates.rewardDescription !== undefined) {
      fields.push(`reward_description = $${index++}`);
      values.push(updates.rewardDescription);
    }
    
    if (updates.rewardValue !== undefined) {
      fields.push(`reward_value = $${index++}`);
      values.push(updates.rewardValue);
    }
    
    if (updates.metadata !== undefined) {
      fields.push(`metadata = $${index++}`);
      values.push(updates.metadata ? JSON.stringify(updates.metadata) : null);
    }
    
    if (updates.claimed !== undefined) {
      fields.push(`claimed = $${index++}`);
      values.push(updates.claimed);
    }
    
    if (updates.claimedAt !== undefined) {
      fields.push(`claimed_at = $${index++}`);
      values.push(updates.claimedAt);
    }
    
    if (updates.expiresAt !== undefined) {
      fields.push(`expires_at = $${index++}`);
      values.push(updates.expiresAt);
    }

    if (fields.length === 0) {
      return this.findById(id) as Promise<UserReward>;
    }

    values.push(id);
    const query = `
      UPDATE user_rewards 
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${index}
      RETURNING *
    `;

    const result = await this.dbPool.query(query, values);
    const row = result.rows[0];
    
    return {
      ...row,
      claimed: row.claimed,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
      claimedAt: row.claimed_at ? new Date(row.claimed_at) : undefined,
      expiresAt: row.expires_at ? new Date(row.expires_at) : undefined
    };
  }

  async delete(id: string): Promise<void> {
    const query = 'DELETE FROM user_rewards WHERE id = $1';
    await this.dbPool.query(query, [id]);
  }
}