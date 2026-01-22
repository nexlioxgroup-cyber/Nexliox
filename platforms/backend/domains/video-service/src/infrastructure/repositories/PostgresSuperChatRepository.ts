import { Pool } from 'pg';
import { SuperChatRepository } from '../../domain/repositories/SuperChatRepository';
import { SuperChat } from '../../domain/models/SuperChat';

export class PostgresSuperChatRepository implements SuperChatRepository {
  constructor(private readonly pool: Pool) {}

  async create(superChat: Omit<SuperChat, 'id' | 'createdAt' | 'updatedAt'>): Promise<SuperChat> {
    const query = `
      INSERT INTO super_chats (
        video_id, user_id, amount, currency, message, 
        is_sticker, sticker_id, payment_intent_id, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;
    
    const values = [
      superChat.videoId,
      superChat.userId,
      superChat.amount,
      superChat.currency,
      superChat.message,
      superChat.isSticker,
      superChat.stickerId,
      superChat.paymentIntentId,
      superChat.status
    ];
    
    const result = await this.pool.query(query, values);
    return result.rows[0];
  }

  async findById(id: string): Promise<SuperChat | null> {
    const query = 'SELECT * FROM super_chats WHERE id = $1';
    const result = await this.pool.query(query, [id]);
    return result.rows.length > 0 ? result.rows[0] : null;
  }

  async findByVideoId(videoId: string, limit: number, offset: number): Promise<SuperChat[]> {
    const query = `
      SELECT * FROM super_chats 
      WHERE video_id = $1 
      ORDER BY created_at DESC 
      LIMIT $2 OFFSET $3
    `;
    const result = await this.pool.query(query, [videoId, limit, offset]);
    return result.rows;
  }

  async findByUserId(userId: string, limit: number, offset: number): Promise<SuperChat[]> {
    const query = `
      SELECT * FROM super_chats 
      WHERE user_id = $1 
      ORDER BY created_at DESC 
      LIMIT $2 OFFSET $3
    `;
    const result = await this.pool.query(query, [userId, limit, offset]);
    return result.rows;
  }

  async update(id: string, updates: Partial<Omit<SuperChat, 'id' | 'createdAt' | 'updatedAt'>>): Promise<SuperChat> {
    const updateFields: string[] = [];
    const updateValues: any[] = [];
    let paramCounter = 1;
    
    if (updates.videoId !== undefined) {
      updateFields.push(`video_id = $${paramCounter++}`);
      updateValues.push(updates.videoId);
    }
    
    if (updates.userId !== undefined) {
      updateFields.push(`user_id = $${paramCounter++}`);
      updateValues.push(updates.userId);
    }
    
    if (updates.amount !== undefined) {
      updateFields.push(`amount = $${paramCounter++}`);
      updateValues.push(updates.amount);
    }
    
    if (updates.currency !== undefined) {
      updateFields.push(`currency = $${paramCounter++}`);
      updateValues.push(updates.currency);
    }
    
    if (updates.message !== undefined) {
      updateFields.push(`message = $${paramCounter++}`);
      updateValues.push(updates.message);
    }
    
    if (updates.isSticker !== undefined) {
      updateFields.push(`is_sticker = $${paramCounter++}`);
      updateValues.push(updates.isSticker);
    }
    
    if (updates.stickerId !== undefined) {
      updateFields.push(`sticker_id = $${paramCounter++}`);
      updateValues.push(updates.stickerId);
    }
    
    if (updates.paymentIntentId !== undefined) {
      updateFields.push(`payment_intent_id = $${paramCounter++}`);
      updateValues.push(updates.paymentIntentId);
    }
    
    if (updates.status !== undefined) {
      updateFields.push(`status = $${paramCounter++}`);
      updateValues.push(updates.status);
    }
    
    if (updateFields.length === 0) {
      return await this.findById(id) as SuperChat;
    }
    
    updateValues.push(id);
    const query = `
      UPDATE super_chats 
      SET ${updateFields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${paramCounter}
      RETURNING *
    `;
    
    const result = await this.pool.query(query, updateValues);
    return result.rows[0];
  }

  async delete(id: string): Promise<void> {
    const query = 'DELETE FROM super_chats WHERE id = $1';
    await this.pool.query(query, [id]);
  }

  async getTotalAmountForVideo(videoId: string): Promise<number> {
    const query = `
      SELECT COALESCE(SUM(amount), 0) as total_amount 
      FROM super_chats 
      WHERE video_id = $1 AND status = 'completed'
    `;
    const result = await this.pool.query(query, [videoId]);
    return parseFloat(result.rows[0].total_amount) || 0;
  }
}