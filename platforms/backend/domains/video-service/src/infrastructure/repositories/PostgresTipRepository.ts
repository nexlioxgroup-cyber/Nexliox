import { Pool } from 'pg';
import { TipRepository } from '../../domain/repositories/TipRepository';
import { Tip } from '../../domain/models/SuperChat';

export class PostgresTipRepository implements TipRepository {
  constructor(private readonly pool: Pool) {}

  async create(tip: Omit<Tip, 'id' | 'createdAt' | 'updatedAt'>): Promise<Tip> {
    const query = `
      INSERT INTO tips (
        video_id, from_user_id, to_user_id, amount, currency, 
        message, payment_intent_id, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;
    
    const values = [
      tip.videoId,
      tip.fromUserId,
      tip.toUserId,
      tip.amount,
      tip.currency,
      tip.message,
      tip.paymentIntentId,
      tip.status
    ];
    
    const result = await this.pool.query(query, values);
    return result.rows[0];
  }

  async findById(id: string): Promise<Tip | null> {
    const query = 'SELECT * FROM tips WHERE id = $1';
    const result = await this.pool.query(query, [id]);
    return result.rows.length > 0 ? result.rows[0] : null;
  }

  async findByVideoId(videoId: string, limit: number, offset: number): Promise<Tip[]> {
    const query = `
      SELECT * FROM tips 
      WHERE video_id = $1 
      ORDER BY created_at DESC 
      LIMIT $2 OFFSET $3
    `;
    const result = await this.pool.query(query, [videoId, limit, offset]);
    return result.rows;
  }

  async findByFromUserId(fromUserId: string, limit: number, offset: number): Promise<Tip[]> {
    const query = `
      SELECT * FROM tips 
      WHERE from_user_id = $1 
      ORDER BY created_at DESC 
      LIMIT $2 OFFSET $3
    `;
    const result = await this.pool.query(query, [fromUserId, limit, offset]);
    return result.rows;
  }

  async findByToUserId(toUserId: string, limit: number, offset: number): Promise<Tip[]> {
    const query = `
      SELECT * FROM tips 
      WHERE to_user_id = $1 
      ORDER BY created_at DESC 
      LIMIT $2 OFFSET $3
    `;
    const result = await this.pool.query(query, [toUserId, limit, offset]);
    return result.rows;
  }

  async update(id: string, updates: Partial<Omit<Tip, 'id' | 'createdAt' | 'updatedAt'>>): Promise<Tip> {
    const updateFields: string[] = [];
    const updateValues: any[] = [];
    let paramCounter = 1;
    
    if (updates.videoId !== undefined) {
      updateFields.push(`video_id = $${paramCounter++}`);
      updateValues.push(updates.videoId);
    }
    
    if (updates.fromUserId !== undefined) {
      updateFields.push(`from_user_id = $${paramCounter++}`);
      updateValues.push(updates.fromUserId);
    }
    
    if (updates.toUserId !== undefined) {
      updateFields.push(`to_user_id = $${paramCounter++}`);
      updateValues.push(updates.toUserId);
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
    
    if (updates.paymentIntentId !== undefined) {
      updateFields.push(`payment_intent_id = $${paramCounter++}`);
      updateValues.push(updates.paymentIntentId);
    }
    
    if (updates.status !== undefined) {
      updateFields.push(`status = $${paramCounter++}`);
      updateValues.push(updates.status);
    }
    
    if (updateFields.length === 0) {
      return await this.findById(id) as Tip;
    }
    
    updateValues.push(id);
    const query = `
      UPDATE tips 
      SET ${updateFields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${paramCounter}
      RETURNING *
    `;
    
    const result = await this.pool.query(query, updateValues);
    return result.rows[0];
  }

  async delete(id: string): Promise<void> {
    const query = 'DELETE FROM tips WHERE id = $1';
    await this.pool.query(query, [id]);
  }

  async getTotalAmountReceivedByUser(userId: string): Promise<number> {
    const query = `
      SELECT COALESCE(SUM(amount), 0) as total_amount 
      FROM tips 
      WHERE to_user_id = $1 AND status = 'completed'
    `;
    const result = await this.pool.query(query, [userId]);
    return parseFloat(result.rows[0].total_amount) || 0;
  }

  async getTotalAmountSentByUser(userId: string): Promise<number> {
    const query = `
      SELECT COALESCE(SUM(amount), 0) as total_amount 
      FROM tips 
      WHERE from_user_id = $1 AND status = 'completed'
    `;
    const result = await this.pool.query(query, [userId]);
    return parseFloat(result.rows[0].total_amount) || 0;
  }
}