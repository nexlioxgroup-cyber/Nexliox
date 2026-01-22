import { Pool } from 'pg';
import { VideoRepository } from '../../domain/repositories/VideoRepository';
import { Video } from '../../domain/models/Video';

export class PostgresVideoRepository implements VideoRepository {
  constructor(private dbPool: Pool) {}

  async create(video: Video): Promise<Video> {
    const query = `
      INSERT INTO videos (id, user_id, title, description, duration, storage_refs, captions_ref, view_counts, status, visibility, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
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
      video.createdAt,
      video.updatedAt
    ];
    
    const result = await this.dbPool.query(query, values);
    return this.mapRowToVideo(result.rows[0]);
  }

  async findById(id: string): Promise<Video | null> {
    const query = 'SELECT * FROM videos WHERE id = $1';
    const result = await this.dbPool.query(query, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapRowToVideo(result.rows[0]);
  }

  async findByUserId(userId: string, limit: number, offset: number): Promise<Video[]> {
    const query = 'SELECT * FROM videos WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3';
    const result = await this.dbPool.query(query, [userId, limit, offset]);
    
    return result.rows.map(row => this.mapRowToVideo(row));
  }

  async update(id: string, updates: Partial<Video>): Promise<Video> {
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
    
    fields.push(`updated_at = $${index++}`);
    values.push(new Date());
    
    values.push(id);
    
    const query = `UPDATE videos SET ${fields.join(', ')} WHERE id = $${index} RETURNING *`;
    const result = await this.dbPool.query(query, values);
    
    if (result.rows.length === 0) {
      throw new Error('Video not found');
    }
    
    return this.mapRowToVideo(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const query = 'DELETE FROM videos WHERE id = $1';
    await this.dbPool.query(query, [id]);
  }

  async updateViewCounts(videoId: string, total: number, credited: number): Promise<void> {
    const query = `
      UPDATE videos 
      SET view_counts = jsonb_set(
        jsonb_set(view_counts, '{total}', $2::jsonb), 
        '{credited}', $3::jsonb
      )
      WHERE id = $1
    `;
    
    await this.dbPool.query(query, [
      videoId,
      JSON.stringify(total),
      JSON.stringify(credited)
    ]);
  }

  private mapRowToVideo(row: any): Video {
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
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  // Data retention methods
  async deleteVideosOlderThan(cutoffDate: Date): Promise<number> {
    // Delete videos that were created before the cutoff date and are in deleted status
    const query = `
      DELETE FROM videos 
      WHERE status = 'deleted' 
      AND created_at < $1
    `;
    
    const result = await this.dbPool.query(query, [cutoffDate]);
    return result.rowCount || 0;
  }

  async anonymizeVideosOlderThan(cutoffDate: Date): Promise<number> {
    // Anonymize videos that were created before the cutoff date and are in deleted status
    // This removes user-specific information while preserving metadata
    const query = `
      UPDATE videos 
      SET user_id = 'anonymous',
          title = 'Deleted Video',
          description = 'This video has been deleted',
          storage_refs = jsonb_set(storage_refs, '{original}', '"deleted"', true),
          captions_ref = NULL,
          updated_at = $2
      WHERE status = 'deleted' 
      AND created_at < $1
      AND user_id != 'anonymous'
    `;
    
    const result = await this.dbPool.query(query, [cutoffDate, new Date()]);
    return result.rowCount || 0;
  }

  async archiveVideosOlderThan(cutoffDate: Date): Promise<number> {
    // Mark videos as archived if they were created before the cutoff date
    // In a real implementation, this would move video data to long-term storage
    const query = `
      UPDATE videos 
      SET status = 'archived',
          updated_at = $2
      WHERE status = 'published' 
      AND created_at < $1
    `;
    
    const result = await this.dbPool.query(query, [cutoffDate, new Date()]);
    return result.rowCount || 0;
  }

  /**
   * Find videos that need thumbnail and waveform generation
   * @param since Date to find videos updated since
   */
  async findVideosNeedingAssets(since: Date): Promise<Video[]> {
    // Find videos that are published but don't have thumbnails
    const query = `
      SELECT * FROM videos 
      WHERE status = 'published' 
      AND (storage_refs->>'thumbnail' IS NULL OR storage_refs->>'thumbnail' = '')
      AND updated_at >= $1
      ORDER BY updated_at ASC
      LIMIT 50
    `;
    
    const result = await this.dbPool.query(query, [since]);
    return result.rows.map(row => this.mapRowToVideo(row));
  }

  /**
   * Find videos that need AI content analysis
   * @param since Date to find videos updated since
   */
  async findVideosNeedingAnalysis(since: Date): Promise<Video[]> {
    // Find videos that are published but haven't been analyzed recently
    const query = `
      SELECT * FROM videos 
      WHERE status = 'published' 
      AND updated_at >= $1
      ORDER BY updated_at ASC
      LIMIT 20
    `;
    
    const result = await this.dbPool.query(query, [since]);
    return result.rows.map(row => this.mapRowToVideo(row));
  }

  /**
   * Find videos that need captioning
   * @param since Date to find videos updated since
   */
  async findVideosNeedingCaptioning(since: Date): Promise<Video[]> {
    // Find videos that are published but don't have captions
    const query = `
      SELECT * FROM videos 
      WHERE status = 'published' 
      AND (captions_ref IS NULL OR captions_ref = '')
      AND updated_at >= $1
      ORDER BY updated_at ASC
      LIMIT 20
    `;
    
    const result = await this.dbPool.query(query, [since]);
    return result.rows.map(row => this.mapRowToVideo(row));
  }

  /**
   * Find videos that need DRM enforcement
   * @param since Date to find videos updated since
   */
  async findVideosNeedingDRM(since: Date): Promise<Video[]> {
    // Find videos that are published and have private or followers_only visibility
    // These videos should have DRM enabled
    const query = `
      SELECT * FROM videos 
      WHERE status = 'published' 
      AND (visibility = 'private' OR visibility = 'followers_only')
      AND updated_at >= $1
      ORDER BY updated_at ASC
      LIMIT 50
    `;
    
    const result = await this.dbPool.query(query, [since]);
    return result.rows.map(row => this.mapRowToVideo(row));
  }
}
