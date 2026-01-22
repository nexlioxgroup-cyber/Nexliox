import { Pool } from 'pg';
import { config } from '../config';
import { logger } from '../utils/logger';
import { Story, StoryView, StoryReaction, StoryReply, StoryShare } from '../models';

export class StoryRepository {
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

  async createStory(storyData: Omit<Story, 'id' | 'createdAt' | 'updatedAt' | 'viewCount'>): Promise<Story> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO stories (id, user_id, user_persona_id, type, content, media_urls, caption, expiry, privacy, allow_replies, allow_sharing, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, NOW(), NOW())
        RETURNING id, user_id as "userId", user_persona_id as "userPersonaId", type, content, media_urls as "mediaUrls", caption, 0 as "viewCount", expiry, privacy, allow_replies as "allowReplies", allow_sharing as "allowSharing", created_at as "createdAt", updated_at as "updatedAt"
      `;
      const values = [
        storyData.id,
        storyData.userId,
        storyData.userPersonaId,
        storyData.type,
        storyData.content,
        JSON.stringify(storyData.mediaUrls),
        storyData.caption,
        storyData.expiry,
        storyData.privacy,
        storyData.allowReplies,
        storyData.allowSharing
      ];

      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getStoryById(storyId: string): Promise<Story | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, user_id as "userId", user_persona_id as "userPersonaId", type, content, media_urls as "mediaUrls", caption, view_count as "viewCount", expiry, privacy, allow_replies as "allowReplies", allow_sharing as "allowSharing", created_at as "createdAt", updated_at as "updatedAt"
        FROM stories
        WHERE id = $1 AND expiry > NOW()
      `;
      const result = await client.query(query, [storyId]);
      return result.rows.length > 0 ? result.rows[0] : null;
    } finally {
      client.release();
    }
  }

  async getStoriesByUserId(userId: string, personaId?: string): Promise<Story[]> {
    const client = await this.pool.connect();
    try {
      let query = `
        SELECT id, user_id as "userId", user_persona_id as "userPersonaId", type, content, media_urls as "mediaUrls", caption, view_count as "viewCount", expiry, privacy, allow_replies as "allowReplies", allow_sharing as "allowSharing", created_at as "createdAt", updated_at as "updatedAt"
        FROM stories
        WHERE user_id = $1 AND expiry > NOW()
      `;
      const values: any[] = [userId];
      let paramIndex = 2;

      if (personaId) {
        query += ` AND user_persona_id = $${paramIndex}`;
        values.push(personaId);
        paramIndex++;
      }

      query += ` ORDER BY created_at DESC`;

      const result = await client.query(query, values);
      return result.rows;
    } finally {
      client.release();
    }
  }

  async getStoriesForUser(userId: string, personaId?: string): Promise<Story[]> {
    const client = await this.pool.connect();
    try {
      // This is a simplified version - in a real implementation, you'd need to consider:
      // 1. Stories from users that the current user follows
      // 2. Privacy settings of each story
      // 3. Persona-specific visibility rules
      const query = `
        SELECT s.id, s.user_id as "userId", s.user_persona_id as "userPersonaId", s.type, s.content, s.media_urls as "mediaUrls", s.caption, s.view_count as "viewCount", s.expiry, s.privacy, s.allow_replies as "allowReplies", s.allow_sharing as "allowSharing", s.created_at as "createdAt", s.updated_at as "updatedAt"
        FROM stories s
        JOIN social_connections sc ON s.user_id = sc.followed_user_id
        WHERE sc.follower_user_id = $1 
          AND s.expiry > NOW()
          AND (
            s.privacy = 'public' OR
            (s.privacy = 'friends' AND sc.status = 'accepted') OR
            s.user_id = $1
          )
        ORDER BY s.created_at DESC
      `;
      const result = await client.query(query, [userId]);
      return result.rows;
    } finally {
      client.release();
    }
  }

  async updateStory(storyId: string, updateData: Partial<Story>): Promise<Story | null> {
    const client = await this.pool.connect();
    try {
      const updateFields: string[] = [];
      const values: any[] = [];
      let paramIndex = 2;

      if (updateData.content !== undefined) {
        updateFields.push(`content = $${paramIndex}`);
        values.push(updateData.content);
        paramIndex++;
      }
      if (updateData.caption !== undefined) {
        updateFields.push(`caption = $${paramIndex}`);
        values.push(updateData.caption);
        paramIndex++;
      }
      if (updateData.mediaUrls !== undefined) {
        updateFields.push(`media_urls = $${paramIndex}`);
        values.push(JSON.stringify(updateData.mediaUrls));
        paramIndex++;
      }
      if (updateData.privacy !== undefined) {
        updateFields.push(`privacy = $${paramIndex}`);
        values.push(updateData.privacy);
        paramIndex++;
      }
      if (updateData.allowReplies !== undefined) {
        updateFields.push(`allow_replies = $${paramIndex}`);
        values.push(updateData.allowReplies);
        paramIndex++;
      }
      if (updateData.allowSharing !== undefined) {
        updateFields.push(`allow_sharing = $${paramIndex}`);
        values.push(updateData.allowSharing);
        paramIndex++;
      }

      if (updateFields.length === 0) {
        // If no fields to update, just return the existing story
        return await this.getStoryById(storyId);
      }

      updateFields.push(`updated_at = NOW()`);
      values.unshift(storyId); // First value is the story ID for WHERE clause

      const query = `
        UPDATE stories
        SET ${updateFields.join(', ')}
        WHERE id = $1
        RETURNING id, user_id as "userId", user_persona_id as "userPersonaId", type, content, media_urls as "mediaUrls", caption, view_count as "viewCount", expiry, privacy, allow_replies as "allowReplies", allow_sharing as "allowSharing", created_at as "createdAt", updated_at as "updatedAt"
      `;

      const result = await client.query(query, values);
      return result.rows.length > 0 ? result.rows[0] : null;
    } finally {
      client.release();
    }
  }

  async deleteStory(storyId: string, userId: string): Promise<boolean> {
    const client = await this.pool.connect();
    try {
      const query = 'DELETE FROM stories WHERE id = $1 AND user_id = $2';
      const result = await client.query(query, [storyId, userId]);
      return result.rowCount !== null && result.rowCount > 0;
    } finally {
      client.release();
    }
  }

  async recordStoryView(storyId: string, userId: string): Promise<StoryView> {
    const client = await this.pool.connect();
    try {
      // First, increment the view count in the stories table
      await client.query(
        'UPDATE stories SET view_count = view_count + 1 WHERE id = $1',
        [storyId]
      );

      // Then, record the view in the story_views table
      const query = `
        INSERT INTO story_views (id, story_id, user_id, viewed_at)
        VALUES ($1, $2, $3, NOW())
        ON CONFLICT (story_id, user_id) 
        DO UPDATE SET viewed_at = NOW()
        RETURNING id, story_id as "storyId", user_id as "userId", viewed_at as "viewedAt"
      `;
      const values = [require('uuid').v4(), storyId, userId];
      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async addStoryReaction(storyId: string, userId: string, reactionType: string): Promise<StoryReaction> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO story_reactions (id, story_id, user_id, reaction_type, created_at)
        VALUES ($1, $2, $3, $4, NOW())
        ON CONFLICT (story_id, user_id) 
        DO UPDATE SET reaction_type = $4, created_at = NOW()
        RETURNING id, story_id as "storyId", user_id as "userId", reaction_type as "reactionType", created_at as "createdAt"
      `;
      const values = [require('uuid').v4(), storyId, userId, reactionType];
      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async addStoryReply(storyId: string, userId: string, reply: string): Promise<StoryReply> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO story_replies (id, story_id, user_id, reply, created_at, updated_at)
        VALUES ($1, $2, $3, $4, NOW(), NOW())
        RETURNING id, story_id as "storyId", user_id as "userId", reply, created_at as "createdAt", updated_at as "updatedAt"
      `;
      const values = [require('uuid').v4(), storyId, userId, reply];
      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getStoryReplies(storyId: string): Promise<StoryReply[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, story_id as "storyId", user_id as "userId", reply, created_at as "createdAt", updated_at as "updatedAt"
        FROM story_replies
        WHERE story_id = $1
        ORDER BY created_at DESC
      `;
      const result = await client.query(query, [storyId]);
      return result.rows;
    } finally {
      client.release();
    }
  }

  async getStoryReactions(storyId: string): Promise<StoryReaction[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, story_id as "storyId", user_id as "userId", reaction_type as "reactionType", created_at as "createdAt"
        FROM story_reactions
        WHERE story_id = $1
        ORDER BY created_at DESC
      `;
      const result = await client.query(query, [storyId]);
      return result.rows;
    } finally {
      client.release();
    }
  }

  async deleteExpiredStories(): Promise<number> {
    const client = await this.pool.connect();
    try {
      const query = 'DELETE FROM stories WHERE expiry <= NOW()';
      const result = await client.query(query);
      return result.rowCount || 0;
    } finally {
      client.release();
    }
  }
}