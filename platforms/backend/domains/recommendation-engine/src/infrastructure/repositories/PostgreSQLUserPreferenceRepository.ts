import { Pool } from 'pg';
import { UserPreference } from '../../domain/models/UserPreference';
import { UserPreferenceRepository } from '../../domain/repositories/UserPreferenceRepository';

export class PostgreSQLUserPreferenceRepository implements UserPreferenceRepository {
  constructor(private readonly db: Pool) {}

  async findByUserId(userId: string): Promise<UserPreference[]> {
    const query = `
      SELECT id, user_id, category, preference_value, weight, created_at, updated_at
      FROM user_preferences
      WHERE user_id = $1
      ORDER BY updated_at DESC
    `;
    
    const result = await this.db.query(query, [userId]);
    return result.rows.map(row => ({
      id: row.id,
      userId: row.user_id,
      category: row.category,
      preferenceValue: row.preference_value,
      weight: row.weight,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at)
    }));
  }

  async findByUserIdAndCategory(userId: string, category: string): Promise<UserPreference | null> {
    const query = `
      SELECT id, user_id, category, preference_value, weight, created_at, updated_at
      FROM user_preferences
      WHERE user_id = $1 AND category = $2
      LIMIT 1
    `;
    
    const result = await this.db.query(query, [userId, category]);
    if (result.rows.length === 0) {
      return null;
    }
    
    const row = result.rows[0];
    return {
      id: row.id,
      userId: row.user_id,
      category: row.category,
      preferenceValue: row.preference_value,
      weight: row.weight,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at)
    };
  }

  async save(userPreference: UserPreference): Promise<UserPreference> {
    const query = `
      INSERT INTO user_preferences (id, user_id, category, preference_value, weight, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id, user_id, category, preference_value, weight, created_at, updated_at
    `;
    
    const result = await this.db.query(query, [
      userPreference.id,
      userPreference.userId,
      userPreference.category,
      userPreference.preferenceValue,
      userPreference.weight,
      userPreference.createdAt,
      userPreference.updatedAt
    ]);
    
    const row = result.rows[0];
    return {
      id: row.id,
      userId: row.user_id,
      category: row.category,
      preferenceValue: row.preference_value,
      weight: row.weight,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at)
    };
  }

  async update(userPreference: UserPreference): Promise<UserPreference> {
    const query = `
      UPDATE user_preferences
      SET category = $2, preference_value = $3, weight = $4, updated_at = $5
      WHERE id = $1
      RETURNING id, user_id, category, preference_value, weight, created_at, updated_at
    `;
    
    const result = await this.db.query(query, [
      userPreference.id,
      userPreference.category,
      userPreference.preferenceValue,
      userPreference.weight,
      userPreference.updatedAt
    ]);
    
    if (result.rows.length === 0) {
      throw new Error(`UserPreference with id ${userPreference.id} not found`);
    }
    
    const row = result.rows[0];
    return {
      id: row.id,
      userId: row.user_id,
      category: row.category,
      preferenceValue: row.preference_value,
      weight: row.weight,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at)
    };
  }

  async delete(id: string): Promise<void> {
    const query = 'DELETE FROM user_preferences WHERE id = $1';
    await this.db.query(query, [id]);
  }

  async deleteByUserId(userId: string): Promise<void> {
    const query = 'DELETE FROM user_preferences WHERE user_id = $1';
    await this.db.query(query, [userId]);
  }
}