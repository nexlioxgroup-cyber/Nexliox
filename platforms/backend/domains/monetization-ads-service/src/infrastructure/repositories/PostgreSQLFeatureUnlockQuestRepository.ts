import { Pool } from 'pg';
import { FeatureUnlockQuest, UserQuestProgress, QuestRewardType } from '../../domain/models';
import { FeatureUnlockQuestRepository } from '../../domain/repositories/FeatureUnlockQuestRepository';

export class PostgreSQLFeatureUnlockQuestRepository implements FeatureUnlockQuestRepository {
  constructor(private dbPool: Pool) {}

  async createQuest(quest: Omit<FeatureUnlockQuest, 'id' | 'createdAt' | 'updatedAt'>): Promise<FeatureUnlockQuest> {
    const query = `
      INSERT INTO feature_unlock_quests (
        quest_name, description, reward_type, reward_value, required_actions, is_active
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    
    const values = [
      quest.questName,
      quest.description,
      quest.rewardType,
      quest.rewardValue,
      JSON.stringify(quest.requiredActions),
      quest.isActive
    ];
    
    const result = await this.dbPool.query(query, values);
    const row = result.rows[0];
    
    return {
      ...row,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at)
    };
  }

  async findQuestById(id: string): Promise<FeatureUnlockQuest | null> {
    const query = 'SELECT * FROM feature_unlock_quests WHERE id = $1';
    const result = await this.dbPool.query(query, [id]);
    const row = result.rows[0];
    
    if (!row) return null;
    
    return {
      ...row,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at)
    };
  }

  async findActiveQuests(): Promise<FeatureUnlockQuest[]> {
    const query = `
      SELECT * FROM feature_unlock_quests 
      WHERE is_active = true
      ORDER BY created_at DESC
    `;
    const result = await this.dbPool.query(query);
    
    return result.rows.map(row => ({
      ...row,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at)
    }));
  }

  async updateQuest(id: string, updates: Partial<FeatureUnlockQuest>): Promise<FeatureUnlockQuest> {
    const fields = [];
    const values = [];
    let index = 1;

    if (updates.questName !== undefined) {
      fields.push(`quest_name = $${index++}`);
      values.push(updates.questName);
    }
    
    if (updates.description !== undefined) {
      fields.push(`description = $${index++}`);
      values.push(updates.description);
    }
    
    if (updates.rewardType !== undefined) {
      fields.push(`reward_type = $${index++}`);
      values.push(updates.rewardType);
    }
    
    if (updates.rewardValue !== undefined) {
      fields.push(`reward_value = $${index++}`);
      values.push(updates.rewardValue);
    }
    
    if (updates.requiredActions !== undefined) {
      fields.push(`required_actions = $${index++}`);
      values.push(JSON.stringify(updates.requiredActions));
    }
    
    if (updates.isActive !== undefined) {
      fields.push(`is_active = $${index++}`);
      values.push(updates.isActive);
    }

    if (fields.length === 0) {
      return this.findQuestById(id) as Promise<FeatureUnlockQuest>;
    }

    values.push(id);
    const query = `
      UPDATE feature_unlock_quests 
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

  async deleteQuest(id: string): Promise<void> {
    const query = 'DELETE FROM feature_unlock_quests WHERE id = $1';
    await this.dbPool.query(query, [id]);
  }

  async createUserQuestProgress(progress: Omit<UserQuestProgress, 'id' | 'createdAt' | 'updatedAt'>): Promise<UserQuestProgress> {
    const query = `
      INSERT INTO user_quest_progress (
        user_id, quest_id, progress, is_completed, completed_at, is_reward_claimed, reward_claimed_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
    
    const values = [
      progress.userId,
      progress.questId,
      JSON.stringify(progress.progress),
      progress.isCompleted,
      progress.completedAt,
      progress.isRewardClaimed,
      progress.rewardClaimedAt
    ];
    
    const result = await this.dbPool.query(query, values);
    const row = result.rows[0];
    
    return {
      ...row,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
      completedAt: row.completed_at ? new Date(row.completed_at) : undefined,
      rewardClaimedAt: row.reward_claimed_at ? new Date(row.reward_claimed_at) : undefined
    };
  }

  async findUserQuestProgress(userId: string): Promise<UserQuestProgress[]> {
    const query = `
      SELECT * FROM user_quest_progress 
      WHERE user_id = $1 
      ORDER BY created_at DESC
    `;
    const result = await this.dbPool.query(query, [userId]);
    
    return result.rows.map(row => ({
      ...row,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
      completedAt: row.completed_at ? new Date(row.completed_at) : undefined,
      rewardClaimedAt: row.reward_claimed_at ? new Date(row.reward_claimed_at) : undefined
    }));
  }

  async findUserQuestProgressById(id: string): Promise<UserQuestProgress | null> {
    const query = 'SELECT * FROM user_quest_progress WHERE id = $1';
    const result = await this.dbPool.query(query, [id]);
    const row = result.rows[0];
    
    if (!row) return null;
    
    return {
      ...row,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
      completedAt: row.completed_at ? new Date(row.completed_at) : undefined,
      rewardClaimedAt: row.reward_claimed_at ? new Date(row.reward_claimed_at) : undefined
    };
  }

  async findUserQuestProgressByUserAndQuest(userId: string, questId: string): Promise<UserQuestProgress | null> {
    const query = `
      SELECT * FROM user_quest_progress 
      WHERE user_id = $1 AND quest_id = $2
      ORDER BY created_at DESC LIMIT 1
    `;
    const result = await this.dbPool.query(query, [userId, questId]);
    const row = result.rows[0];
    
    if (!row) return null;
    
    return {
      ...row,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
      completedAt: row.completed_at ? new Date(row.completed_at) : undefined,
      rewardClaimedAt: row.reward_claimed_at ? new Date(row.reward_claimed_at) : undefined
    };
  }

  async updateUserQuestProgress(id: string, updates: Partial<UserQuestProgress>): Promise<UserQuestProgress> {
    const fields = [];
    const values = [];
    let index = 1;

    if (updates.progress !== undefined) {
      fields.push(`progress = $${index++}`);
      values.push(JSON.stringify(updates.progress));
    }
    
    if (updates.isCompleted !== undefined) {
      fields.push(`is_completed = $${index++}`);
      values.push(updates.isCompleted);
    }
    
    if (updates.completedAt !== undefined) {
      fields.push(`completed_at = $${index++}`);
      values.push(updates.completedAt);
    }
    
    if (updates.isRewardClaimed !== undefined) {
      fields.push(`is_reward_claimed = $${index++}`);
      values.push(updates.isRewardClaimed);
    }
    
    if (updates.rewardClaimedAt !== undefined) {
      fields.push(`reward_claimed_at = $${index++}`);
      values.push(updates.rewardClaimedAt);
    }

    if (fields.length === 0) {
      return this.findUserQuestProgressById(id) as Promise<UserQuestProgress>;
    }

    values.push(id);
    const query = `
      UPDATE user_quest_progress 
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${index}
      RETURNING *
    `;

    const result = await this.dbPool.query(query, values);
    const row = result.rows[0];
    
    return {
      ...row,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
      completedAt: row.completed_at ? new Date(row.completed_at) : undefined,
      rewardClaimedAt: row.reward_claimed_at ? new Date(row.reward_claimed_at) : undefined
    };
  }

  async deleteUserQuestProgress(id: string): Promise<void> {
    const query = 'DELETE FROM user_quest_progress WHERE id = $1';
    await this.dbPool.query(query, [id]);
  }
}