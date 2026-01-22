import { Pool } from 'pg';
import { PaidSkillRoom, UserSkillRoomAccess, AccessType, PurchaseType } from '../../domain/models';
import { PaidSkillRoomRepository } from '../../domain/repositories/PaidSkillRoomRepository';

export class PostgreSQLPaidSkillRoomRepository implements PaidSkillRoomRepository {
  constructor(private dbPool: Pool) {}

  async createSkillRoom(skillRoom: Omit<PaidSkillRoom, 'id' | 'createdAt' | 'updatedAt'>): Promise<PaidSkillRoom> {
    const query = `
      INSERT INTO paid_skill_rooms (
        name, description, price_in_coins, price_in_inr, access_type, duration_minutes, metadata, is_active
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;
    
    const values = [
      skillRoom.name,
      skillRoom.description,
      skillRoom.priceInCoins,
      skillRoom.priceInInr,
      skillRoom.accessType,
      skillRoom.durationMinutes,
      skillRoom.metadata ? JSON.stringify(skillRoom.metadata) : null,
      skillRoom.isActive
    ];
    
    const result = await this.dbPool.query(query, values);
    const row = result.rows[0];
    
    return {
      ...row,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at)
    };
  }

  async findSkillRoomById(id: string): Promise<PaidSkillRoom | null> {
    const query = 'SELECT * FROM paid_skill_rooms WHERE id = $1';
    const result = await this.dbPool.query(query, [id]);
    const row = result.rows[0];
    
    if (!row) return null;
    
    return {
      ...row,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at)
    };
  }

  async findActiveSkillRooms(): Promise<PaidSkillRoom[]> {
    const query = `
      SELECT * FROM paid_skill_rooms 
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

  async updateSkillRoom(id: string, updates: Partial<PaidSkillRoom>): Promise<PaidSkillRoom> {
    const fields = [];
    const values = [];
    let index = 1;

    if (updates.name !== undefined) {
      fields.push(`name = $${index++}`);
      values.push(updates.name);
    }
    
    if (updates.description !== undefined) {
      fields.push(`description = $${index++}`);
      values.push(updates.description);
    }
    
    if (updates.priceInCoins !== undefined) {
      fields.push(`price_in_coins = $${index++}`);
      values.push(updates.priceInCoins);
    }
    
    if (updates.priceInInr !== undefined) {
      fields.push(`price_in_inr = $${index++}`);
      values.push(updates.priceInInr);
    }
    
    if (updates.accessType !== undefined) {
      fields.push(`access_type = $${index++}`);
      values.push(updates.accessType);
    }
    
    if (updates.durationMinutes !== undefined) {
      fields.push(`duration_minutes = $${index++}`);
      values.push(updates.durationMinutes);
    }
    
    if (updates.metadata !== undefined) {
      fields.push(`metadata = $${index++}`);
      values.push(updates.metadata ? JSON.stringify(updates.metadata) : null);
    }
    
    if (updates.isActive !== undefined) {
      fields.push(`is_active = $${index++}`);
      values.push(updates.isActive);
    }

    if (fields.length === 0) {
      return this.findSkillRoomById(id) as Promise<PaidSkillRoom>;
    }

    values.push(id);
    const query = `
      UPDATE paid_skill_rooms 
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

  async deleteSkillRoom(id: string): Promise<void> {
    const query = 'DELETE FROM paid_skill_rooms WHERE id = $1';
    await this.dbPool.query(query, [id]);
  }

  async createUserSkillRoomAccess(access: Omit<UserSkillRoomAccess, 'id' | 'createdAt'>): Promise<UserSkillRoomAccess> {
    const query = `
      INSERT INTO user_skill_room_access (
        user_id, skill_room_id, purchase_type, purchase_amount, coins_spent, access_start, access_end, is_active
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;
    
    const values = [
      access.userId,
      access.skillRoomId,
      access.purchaseType,
      access.purchaseAmount,
      access.coinsSpent,
      access.accessStart,
      access.accessEnd,
      access.isActive
    ];
    
    const result = await this.dbPool.query(query, values);
    const row = result.rows[0];
    
    return {
      ...row,
      createdAt: new Date(row.created_at)
    };
  }

  async findUserSkillRoomAccess(userId: string): Promise<UserSkillRoomAccess[]> {
    const query = `
      SELECT * FROM user_skill_room_access 
      WHERE user_id = $1 
      ORDER BY created_at DESC
    `;
    const result = await this.dbPool.query(query, [userId]);
    
    return result.rows.map(row => ({
      ...row,
      createdAt: new Date(row.created_at),
      accessStart: new Date(row.access_start),
      accessEnd: row.access_end ? new Date(row.access_end) : undefined
    }));
  }

  async findUserSkillRoomAccessById(id: string): Promise<UserSkillRoomAccess | null> {
    const query = 'SELECT * FROM user_skill_room_access WHERE id = $1';
    const result = await this.dbPool.query(query, [id]);
    const row = result.rows[0];
    
    if (!row) return null;
    
    return {
      ...row,
      createdAt: new Date(row.created_at),
      accessStart: new Date(row.access_start),
      accessEnd: row.access_end ? new Date(row.access_end) : undefined
    };
  }

  async findUserAccessToSkillRoom(userId: string, skillRoomId: string): Promise<UserSkillRoomAccess | null> {
    const query = `
      SELECT * FROM user_skill_room_access 
      WHERE user_id = $1 AND skill_room_id = $2 AND is_active = true
      ORDER BY created_at DESC LIMIT 1
    `;
    const result = await this.dbPool.query(query, [userId, skillRoomId]);
    const row = result.rows[0];
    
    if (!row) return null;
    
    return {
      ...row,
      createdAt: new Date(row.created_at),
      accessStart: new Date(row.access_start),
      accessEnd: row.access_end ? new Date(row.access_end) : undefined
    };
  }

  async updateUserSkillRoomAccess(id: string, updates: Partial<UserSkillRoomAccess>): Promise<UserSkillRoomAccess> {
    const fields = [];
    const values = [];
    let index = 1;

    if (updates.purchaseType !== undefined) {
      fields.push(`purchase_type = $${index++}`);
      values.push(updates.purchaseType);
    }
    
    if (updates.purchaseAmount !== undefined) {
      fields.push(`purchase_amount = $${index++}`);
      values.push(updates.purchaseAmount);
    }
    
    if (updates.coinsSpent !== undefined) {
      fields.push(`coins_spent = $${index++}`);
      values.push(updates.coinsSpent);
    }
    
    if (updates.accessStart !== undefined) {
      fields.push(`access_start = $${index++}`);
      values.push(updates.accessStart);
    }
    
    if (updates.accessEnd !== undefined) {
      fields.push(`access_end = $${index++}`);
      values.push(updates.accessEnd);
    }
    
    if (updates.isActive !== undefined) {
      fields.push(`is_active = $${index++}`);
      values.push(updates.isActive);
    }

    if (fields.length === 0) {
      return this.findUserSkillRoomAccessById(id) as Promise<UserSkillRoomAccess>;
    }

    values.push(id);
    const query = `
      UPDATE user_skill_room_access 
      SET ${fields.join(', ')}
      WHERE id = $${index}
      RETURNING *
    `;

    const result = await this.dbPool.query(query, values);
    const row = result.rows[0];
    
    return {
      ...row,
      createdAt: new Date(row.created_at),
      accessStart: new Date(row.access_start),
      accessEnd: row.access_end ? new Date(row.access_end) : undefined
    };
  }

  async deleteUserSkillRoomAccess(id: string): Promise<void> {
    const query = 'DELETE FROM user_skill_room_access WHERE id = $1';
    await this.dbPool.query(query, [id]);
  }
}