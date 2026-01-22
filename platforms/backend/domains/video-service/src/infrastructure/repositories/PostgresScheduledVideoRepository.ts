import { Pool } from 'pg';
import { ScheduledVideoRepository } from '../../domain/repositories/ScheduledVideoRepository';
import { ScheduledVideo } from '../../domain/models/ScheduledVideo';

export class PostgresScheduledVideoRepository implements ScheduledVideoRepository {
  constructor(private dbPool: Pool) {}

  async create(video: ScheduledVideo): Promise<ScheduledVideo> {
    const query = `
      INSERT INTO scheduled_videos (
        id, user_id, title, description, duration, storage_refs, captions_ref, 
        view_counts, status, visibility, scheduled_at, idempotency_token, 
        created_at, updated_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
      RETURNING *;
    `;
    
    const values = [
      video.id,
      video.userId,
      video.title,
      video.description,
      video.duration,
      JSON.stringify(video.storageRefs),
      video.captionsRef,
      JSON.stringify(video.viewCounts),
      video.status,
      video.visibility,
      video.scheduledAt,
      video.idempotencyToken,
      video.createdAt,
      video.updatedAt
    ];
    
    const result = await this.dbPool.query(query, values);
    return this.mapRowToScheduledVideo(result.rows[0]);
  }

  async findById(id: string): Promise<ScheduledVideo | null> {
    const query = 'SELECT * FROM scheduled_videos WHERE id = $1';
    const result = await this.dbPool.query(query, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapRowToScheduledVideo(result.rows[0]);
  }

  async findByUserId(userId: string, limit: number, offset: number): Promise<ScheduledVideo[]> {
    const query = 'SELECT * FROM scheduled_videos WHERE user_id = $1 ORDER BY scheduled_at ASC LIMIT $2 OFFSET $3';
    const result = await this.dbPool.query(query, [userId, limit, offset]);
    
    return result.rows.map(row => this.mapRowToScheduledVideo(row));
  }

  async findScheduledBefore(date: Date): Promise<ScheduledVideo[]> {
    const query = `
      SELECT * FROM scheduled_videos 
      WHERE scheduled_at <= $1 
      AND status = 'scheduled'
      ORDER BY scheduled_at ASC
    `;
    const result = await this.dbPool.query(query, [date]);
    
    return result.rows.map(row => this.mapRowToScheduledVideo(row));
  }

  async update(id: string, updates: Partial<ScheduledVideo>): Promise<ScheduledVideo> {
    const fields: string[] = [];
    const values: any[] = [];
    let index = 1;
    
    if (updates.title !== undefined) {
      fields.push(`title = $${index++}`);
      values.push(updates.title);
    }
    
    if (updates.description !== undefined) {
      fields.push(`description = $${index++}`);
      values.push(updates.description);
    }
    
    if (updates.duration !== undefined) {
      fields.push(`duration = $${index++}`);
      values.push(updates.duration);
    }
    
    if (updates.storageRefs !== undefined) {
      fields.push(`storage_refs = $${index++}`);
      values.push(JSON.stringify(updates.storageRefs));
    }
    
    if (updates.captionsRef !== undefined) {
      fields.push(`captions_ref = $${index++}`);
      values.push(updates.captionsRef);
    }
    
    if (updates.viewCounts !== undefined) {
      fields.push(`view_counts = $${index++}`);
      values.push(JSON.stringify(updates.viewCounts));
    }
    
    if (updates.status !== undefined) {
      fields.push(`status = $${index++}`);
      values.push(updates.status);
    }
    
    if (updates.visibility !== undefined) {
      fields.push(`visibility = $${index++}`);
      values.push(updates.visibility);
    }
    
    if (updates.scheduledAt !== undefined) {
      fields.push(`scheduled_at = $${index++}`);
      values.push(updates.scheduledAt);
    }
    
    if (updates.idempotencyToken !== undefined) {
      fields.push(`idempotency_token = $${index++}`);
      values.push(updates.idempotencyToken);
    }
    
    fields.push(`updated_at = $${index++}`);
    values.push(new Date());
    
    values.push(id);
    
    const query = `UPDATE scheduled_videos SET ${fields.join(', ')} WHERE id = $${index} RETURNING *`;
    const result = await this.dbPool.query(query, values);
    
    if (result.rows.length === 0) {
      throw new Error('ScheduledVideo not found');
    }
    
    return this.mapRowToScheduledVideo(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const query = 'DELETE FROM scheduled_videos WHERE id = $1';
    await this.dbPool.query(query, [id]);
  }

  async cancel(id: string): Promise<ScheduledVideo> {
    const query = `
      UPDATE scheduled_videos 
      SET status = 'cancelled', updated_at = $2 
      WHERE id = $1 
      RETURNING *
    `;
    const result = await this.dbPool.query(query, [id, new Date()]);
    
    if (result.rows.length === 0) {
      throw new Error('ScheduledVideo not found');
    }
    
    return this.mapRowToScheduledVideo(result.rows[0]);
  }

  async findByIdempotencyToken(idempotencyToken: string): Promise<ScheduledVideo | null> {
    const query = 'SELECT * FROM scheduled_videos WHERE idempotency_token = $1';
    const result = await this.dbPool.query(query, [idempotencyToken]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapRowToScheduledVideo(result.rows[0]);
  }

  private mapRowToScheduledVideo(row: any): ScheduledVideo {
    return {
      id: row.id,
      userId: row.user_id,
      title: row.title,
      description: row.description,
      duration: row.duration,
      storageRefs: row.storage_refs,
      captionsRef: row.captions_ref,
      viewCounts: row.view_counts,
      status: row.status,
      visibility: row.visibility,
      scheduledAt: row.scheduled_at,
      idempotencyToken: row.idempotency_token,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }
}