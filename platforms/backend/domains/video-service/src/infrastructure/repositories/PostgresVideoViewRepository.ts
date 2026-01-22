import { Pool } from 'pg';
import { VideoViewRepository } from '../../domain/repositories/VideoViewRepository';
import { VideoView } from '../../domain/models/VideoView';

export class PostgresVideoViewRepository implements VideoViewRepository {
  constructor(private dbPool: Pool) {}

  async create(view: VideoView): Promise<VideoView> {
    const query = `
      INSERT INTO video_views (id, video_id, user_id, playback_position, viewport_fraction, counted, ip_address, user_agent, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *;
    `;
    
    const values = [
      view.id,
      view.videoId,
      view.userId,
      view.playbackPosition,
      view.viewportFraction,
      view.counted,
      view.ipAddress || null,
      view.userAgent || null,
      view.createdAt
    ];
    
    const result = await this.dbPool.query(query, values);
    return this.mapRowToVideoView(result.rows[0]);
  }

  async findById(id: string): Promise<VideoView | null> {
    const query = 'SELECT * FROM video_views WHERE id = $1';
    const result = await this.dbPool.query(query, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapRowToVideoView(result.rows[0]);
  }

  async findByVideoId(videoId: string, limit: number, offset: number): Promise<VideoView[]> {
    const query = 'SELECT * FROM video_views WHERE video_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3';
    const result = await this.dbPool.query(query, [videoId, limit, offset]);
    
    return result.rows.map(row => this.mapRowToVideoView(row));
  }

  async findByUserId(userId: string, limit: number, offset: number): Promise<VideoView[]> {
    const query = 'SELECT * FROM video_views WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3';
    const result = await this.dbPool.query(query, [userId, limit, offset]);
    
    return result.rows.map(row => this.mapRowToVideoView(row));
  }


  async delete(id: string): Promise<void> {
    const query = 'DELETE FROM video_views WHERE id = $1';
    await this.dbPool.query(query, [id]);
  }

  async getCreditedViewCount(videoId: string): Promise<number> {
    const query = 'SELECT COUNT(*) FROM video_views WHERE video_id = $1 AND counted = true';
    const result = await this.dbPool.query(query, [videoId]);
    return parseInt(result.rows[0].count);
  }

  async getViewCount(videoId: string): Promise<number> {
    const query = 'SELECT COUNT(*) FROM video_views WHERE video_id = $1';
    const result = await this.dbPool.query(query, [videoId]);
    return parseInt(result.rows[0].count);
  }

  /**
   * Find recent views for fraud detection
   * @param since Date to find views created since
   */
  async findRecentViews(since: Date): Promise<VideoView[]> {
    const query = `
      SELECT * FROM video_views 
      WHERE created_at >= $1
      ORDER BY created_at DESC
      LIMIT 10000
    `;
    
    const result = await this.dbPool.query(query, [since]);
    return result.rows.map(row => this.mapRowToVideoView(row));
  }

  /**
   * Delete views older than the specified date for data retention
   * @param cutoffDate Date to delete views older than
   */
  async deleteViewsOlderThan(cutoffDate: Date): Promise<number> {
    const query = `DELETE FROM video_views WHERE created_at < $1`;
    const result = await this.dbPool.query(query, [cutoffDate]);
    return result.rowCount || 0;
  }

  private mapRowToVideoView(row: any): VideoView {
    return {
      id: row.id,
      videoId: row.video_id,
      userId: row.user_id,
      playbackPosition: row.playback_position,
      viewportFraction: row.viewport_fraction,
      counted: row.counted,
      ipAddress: row.ip_address || undefined,
      userAgent: row.user_agent || undefined,
      createdAt: row.created_at
    };
  }
}
