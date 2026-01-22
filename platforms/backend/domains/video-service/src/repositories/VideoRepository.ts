import { Pool } from 'pg';
import { config } from '../config';
import { logger } from '../utils/logger';
import { Video, VideoProcessingJob, VideoView, VideoEngagement } from '../models';

export class VideoRepository {
  private pool: Pool;

  constructor() {
    this.pool = new Pool({
      connectionString: config.DATABASE_URL,
      ssl: config.DATABASE_SSL ? { rejectUnauthorized: false } : false,
    });

    // Test the connection
    this.pool.on('connect', () => {
      logger.info('Connected to PostgreSQL database');
    });

    this.pool.on('error', (err) => {
      logger.error('Database connection error', err);
    });
  }

  async createVideo(videoData: Omit<Video, 'id' | 'createdAt' | 'updatedAt' | 'viewCount' | 'likeCount' | 'commentCount' | 'isProcessed' | 'processingStatus'>): Promise<Video> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO videos (id, user_id, user_persona_id, title, description, original_video_url, processed_video_urls, thumbnail_urls, duration, size, width, height, format, bitrate, fps, privacy, allow_comments, allow_downloads, allow_sharing, tags, category, created_at, updated_at, published_at, is_processed, processing_status)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, NOW(), NOW(), $22, false, 'uploaded')
        RETURNING id, user_id as "userId", user_persona_id as "userPersonaId", title, description, original_video_url as "originalVideoUrl", processed_video_urls as "processedVideoUrls", thumbnail_urls as "thumbnailUrls", duration, size, width, height, format, bitrate, fps, privacy, allow_comments as "allowComments", allow_downloads as "allowDownloads", allow_sharing as "allowSharing", view_count as "viewCount", like_count as "likeCount", comment_count as "commentCount", is_processed as "isProcessed", processing_status as "processingStatus", processing_error as "processingError", tags, category, created_at as "createdAt", updated_at as "updatedAt", published_at as "publishedAt"
      `;
      const values = [
        require('uuid').v4(),
        videoData.userId,
        videoData.userPersonaId,
        videoData.title,
        videoData.description,
        videoData.originalVideoUrl,
        JSON.stringify(videoData.processedVideoUrls),
        JSON.stringify(videoData.thumbnailUrls),
        videoData.duration,
        videoData.size,
        videoData.width,
        videoData.height,
        videoData.format,
        videoData.bitrate,
        videoData.fps,
        videoData.privacy,
        videoData.allowComments,
        videoData.allowDownloads,
        videoData.allowSharing,
        JSON.stringify(videoData.tags),
        videoData.category,
        videoData.publishedAt || null
      ];

      const result = await client.query(query, values);
      return {
        ...result.rows[0],
        processedVideoUrls: JSON.parse(result.rows[0].processedVideoUrls),
        thumbnailUrls: JSON.parse(result.rows[0].thumbnailUrls),
        tags: JSON.parse(result.rows[0].tags)
      };
    } finally {
      client.release();
    }
  }

  async getVideoById(videoId: string): Promise<Video | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, user_id as "userId", user_persona_id as "userPersonaId", title, description, original_video_url as "originalVideoUrl", processed_video_urls as "processedVideoUrls", thumbnail_urls as "thumbnailUrls", duration, size, width, height, format, bitrate, fps, privacy, allow_comments as "allowComments", allow_downloads as "allowDownloads", allow_sharing as "allowSharing", view_count as "viewCount", like_count as "likeCount", comment_count as "commentCount", is_processed as "isProcessed", processing_status as "processingStatus", processing_error as "processingError", tags, category, created_at as "createdAt", updated_at as "updatedAt", published_at as "publishedAt"
        FROM videos
        WHERE id = $1
      `;
      const result = await client.query(query, [videoId]);
      if (result.rows.length === 0) return null;
      
      const video = result.rows[0];
      return {
        ...video,
        processedVideoUrls: JSON.parse(video.processedVideoUrls),
        thumbnailUrls: JSON.parse(video.thumbnailUrls),
        tags: JSON.parse(video.tags)
      };
    } finally {
      client.release();
    }
  }

  async updateVideo(videoId: string, updateData: Partial<Video>): Promise<Video | null> {
    const client = await this.pool.connect();
    try {
      const updateFields: string[] = [];
      const values: any[] = [];
      let paramIndex = 2;

      if (updateData.title !== undefined) {
        updateFields.push(`title = $${paramIndex}`);
        values.push(updateData.title);
        paramIndex++;
      }
      if (updateData.description !== undefined) {
        updateFields.push(`description = $${paramIndex}`);
        values.push(updateData.description);
        paramIndex++;
      }
      if (updateData.processedVideoUrls !== undefined) {
        updateFields.push(`processed_video_urls = $${paramIndex}`);
        values.push(JSON.stringify(updateData.processedVideoUrls));
        paramIndex++;
      }
      if (updateData.thumbnailUrls !== undefined) {
        updateFields.push(`thumbnail_urls = $${paramIndex}`);
        values.push(JSON.stringify(updateData.thumbnailUrls));
        paramIndex++;
      }
      if (updateData.privacy !== undefined) {
        updateFields.push(`privacy = $${paramIndex}`);
        values.push(updateData.privacy);
        paramIndex++;
      }
      if (updateData.allowComments !== undefined) {
        updateFields.push(`allow_comments = $${paramIndex}`);
        values.push(updateData.allowComments);
        paramIndex++;
      }
      if (updateData.allowDownloads !== undefined) {
        updateFields.push(`allow_downloads = $${paramIndex}`);
        values.push(updateData.allowDownloads);
        paramIndex++;
      }
      if (updateData.allowSharing !== undefined) {
        updateFields.push(`allow_sharing = $${paramIndex}`);
        values.push(updateData.allowSharing);
        paramIndex++;
      }
      if (updateData.tags !== undefined) {
        updateFields.push(`tags = $${paramIndex}`);
        values.push(JSON.stringify(updateData.tags));
        paramIndex++;
      }
      if (updateData.category !== undefined) {
        updateFields.push(`category = $${paramIndex}`);
        values.push(updateData.category);
        paramIndex++;
      }
      if (updateData.isProcessed !== undefined) {
        updateFields.push(`is_processed = $${paramIndex}`);
        values.push(updateData.isProcessed);
        paramIndex++;
      }
      if (updateData.processingStatus !== undefined) {
        updateFields.push(`processing_status = $${paramIndex}`);
        values.push(updateData.processingStatus);
        paramIndex++;
      }
      if (updateData.processingError !== undefined) {
        updateFields.push(`processing_error = $${paramIndex}`);
        values.push(updateData.processingError);
        paramIndex++;
      }

      if (updateFields.length === 0) {
        // If no fields to update, just return the existing video
        return await this.getVideoById(videoId);
      }

      updateFields.push(`updated_at = NOW()`);
      values.unshift(videoId); // First value is the video ID for WHERE clause

      const query = `
        UPDATE videos
        SET ${updateFields.join(', ')}
        WHERE id = $1
        RETURNING id, user_id as "userId", user_persona_id as "userPersonaId", title, description, original_video_url as "originalVideoUrl", processed_video_urls as "processedVideoUrls", thumbnail_urls as "thumbnailUrls", duration, size, width, height, format, bitrate, fps, privacy, allow_comments as "allowComments", allow_downloads as "allowDownloads", allow_sharing as "allowSharing", view_count as "viewCount", like_count as "likeCount", comment_count as "commentCount", is_processed as "isProcessed", processing_status as "processingStatus", processing_error as "processingError", tags, category, created_at as "createdAt", updated_at as "updatedAt", published_at as "publishedAt"
      `;

      const result = await client.query(query, values);
      if (result.rows.length === 0) return null;
      
      const video = result.rows[0];
      return {
        ...video,
        processedVideoUrls: JSON.parse(video.processedVideoUrls),
        thumbnailUrls: JSON.parse(video.thumbnailUrls),
        tags: JSON.parse(video.tags)
      };
    } finally {
      client.release();
    }
  }

  async getVideosByUserId(userId: string, limit: number = 20, offset: number = 0): Promise<Video[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, user_id as "userId", user_persona_id as "userPersonaId", title, description, original_video_url as "originalVideoUrl", processed_video_urls as "processedVideoUrls", thumbnail_urls as "thumbnailUrls", duration, size, width, height, format, bitrate, fps, privacy, allow_comments as "allowComments", allow_downloads as "allowDownloads", allow_sharing as "allowSharing", view_count as "viewCount", like_count as "likeCount", comment_count as "commentCount", is_processed as "isProcessed", processing_status as "processingStatus", processing_error as "processingError", tags, category, created_at as "createdAt", updated_at as "updatedAt", published_at as "publishedAt"
        FROM videos
        WHERE user_id = $1
        ORDER BY created_at DESC
        LIMIT $2 OFFSET $3
      `;
      const result = await client.query(query, [userId, limit, offset]);
      
      return result.rows.map(video => ({
        ...video,
        processedVideoUrls: JSON.parse(video.processedVideoUrls),
        thumbnailUrls: JSON.parse(video.thumbnailUrls),
        tags: JSON.parse(video.tags)
      }));
    } finally {
      client.release();
    }
  }

  async createVideoProcessingJob(jobData: Omit<VideoProcessingJob, 'id' | 'progress' | 'createdAt' | 'updatedAt'>): Promise<VideoProcessingJob> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO video_processing_jobs (id, video_id, user_id, status, progress, task_type, parameters, started_at, completed_at, error, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW(), NOW())
        RETURNING id, video_id as "videoId", user_id as "userId", status, progress, task_type as "taskType", parameters, started_at as "startedAt", completed_at as "completedAt", error, created_at as "createdAt", updated_at as "updatedAt"
      `;
      const values = [
        require('uuid').v4(),
        jobData.videoId,
        jobData.userId,
        jobData.status,
        0, // progress starts at 0
        jobData.taskType,
        JSON.stringify(jobData.parameters),
        jobData.startedAt || null,
        jobData.completedAt || null,
        jobData.error || null
      ];

      const result = await client.query(query, values);
      return {
        ...result.rows[0],
        parameters: JSON.parse(result.rows[0].parameters)
      };
    } finally {
      client.release();
    }
  }

  async getVideoProcessingJobById(jobId: string): Promise<VideoProcessingJob | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, video_id as "videoId", user_id as "userId", status, progress, task_type as "taskType", parameters, started_at as "startedAt", completed_at as "completedAt", error, created_at as "createdAt", updated_at as "updatedAt"
        FROM video_processing_jobs
        WHERE id = $1
      `;
      const result = await client.query(query, [jobId]);
      if (result.rows.length === 0) return null;
      
      return {
        ...result.rows[0],
        parameters: JSON.parse(result.rows[0].parameters)
      };
    } finally {
      client.release();
    }
  }

  async updateVideoProcessingJob(jobId: string, updateData: Partial<VideoProcessingJob>): Promise<VideoProcessingJob | null> {
    const client = await this.pool.connect();
    try {
      const updateFields: string[] = [];
      const values: any[] = [];
      let paramIndex = 2;

      if (updateData.status !== undefined) {
        updateFields.push(`status = $${paramIndex}`);
        values.push(updateData.status);
        paramIndex++;
      }
      if (updateData.progress !== undefined) {
        updateFields.push(`progress = $${paramIndex}`);
        values.push(updateData.progress);
        paramIndex++;
      }
      if (updateData.startedAt !== undefined) {
        updateFields.push(`started_at = $${paramIndex}`);
        values.push(updateData.startedAt);
        paramIndex++;
      }
      if (updateData.completedAt !== undefined) {
        updateFields.push(`completed_at = $${paramIndex}`);
        values.push(updateData.completedAt);
        paramIndex++;
      }
      if (updateData.error !== undefined) {
        updateFields.push(`error = $${paramIndex}`);
        values.push(updateData.error);
        paramIndex++;
      }

      if (updateFields.length === 0) {
        // If no fields to update, just return the existing job
        return await this.getVideoProcessingJobById(jobId);
      }

      updateFields.push(`updated_at = NOW()`);
      values.unshift(jobId); // First value is the job ID for WHERE clause

      const query = `
        UPDATE video_processing_jobs
        SET ${updateFields.join(', ')}
        WHERE id = $1
        RETURNING id, video_id as "videoId", user_id as "userId", status, progress, task_type as "taskType", parameters, started_at as "startedAt", completed_at as "completedAt", error, created_at as "createdAt", updated_at as "updatedAt"
      `;

      const result = await client.query(query, values);
      if (result.rows.length === 0) return null;
      
      return {
        ...result.rows[0],
        parameters: JSON.parse(result.rows[0].parameters)
      };
    } finally {
      client.release();
    }
  }

  async createVideoView(viewData: Omit<VideoView, 'id' | 'createdAt'>): Promise<VideoView> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO video_views (id, video_id, user_id, device_id, session_id, watched_duration, total_duration, progress, is_completed, ip_address, user_agent, country, city, created_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, NOW())
        RETURNING id, video_id as "videoId", user_id as "userId", device_id as "deviceId", session_id as "sessionId", watched_duration as "watchedDuration", total_duration as "totalDuration", progress, is_completed as "isCompleted", ip_address as "ipAddress", user_agent as "userAgent", country, city, created_at as "createdAt"
      `;
      const values = [
        require('uuid').v4(),
        viewData.videoId,
        viewData.userId || null,
        viewData.deviceId || null,
        viewData.sessionId,
        viewData.watchedDuration,
        viewData.totalDuration,
        viewData.progress,
        viewData.isCompleted,
        viewData.ipAddress || null,
        viewData.userAgent || null,
        viewData.country || null,
        viewData.city || null
      ];

      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async createVideoEngagement(engagementData: Omit<VideoEngagement, 'id' | 'createdAt'>): Promise<VideoEngagement> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO video_engagements (id, video_id, user_id, engagement_type, value, created_at)
        VALUES ($1, $2, $3, $4, $5, NOW())
        RETURNING id, video_id as "videoId", user_id as "userId", engagement_type as "engagementType", value, created_at as "createdAt"
      `;
      const values = [
        require('uuid').v4(),
        engagementData.videoId,
        engagementData.userId,
        engagementData.engagementType,
        engagementData.value || null
      ];

      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async incrementVideoViewCount(videoId: string): Promise<boolean> {
    const client = await this.pool.connect();
    try {
      const query = `
        UPDATE videos
        SET view_count = view_count + 1, updated_at = NOW()
        WHERE id = $1
        RETURNING id
      `;
      const result = await client.query(query, [videoId]);
      return result.rows.length > 0;
    } finally {
      client.release();
    }
  }

  async incrementVideoEngagementCount(videoId: string, engagementType: 'like' | 'comment'): Promise<boolean> {
    const client = await this.pool.connect();
    try {
      let field: string;
      switch (engagementType) {
        case 'like':
          field = 'like_count';
          break;
        case 'comment':
          field = 'comment_count';
          break;
        default:
          return false;
      }

      const query = `
        UPDATE videos
        SET ${field} = ${field} + 1, updated_at = NOW()
        WHERE id = $1
        RETURNING id
      `;
      const result = await client.query(query, [videoId]);
      return result.rows.length > 0;
    } finally {
      client.release();
    }
  }
}