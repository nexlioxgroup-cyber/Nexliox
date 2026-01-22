import { Pool } from 'pg';
import { StoryRepository } from '../../domain/repositories';
import { Story, StoryType, StoryVisibility, ModerationStatus, CreatorTier, StoryMode } from '../../domain/models';

export class StoryRepositoryImpl implements StoryRepository {
  constructor(private dbPool: Pool) {}

  async create(story: Omit<Story, 'id' | 'createdAt'>): Promise<Story> {
    const query = `
      INSERT INTO stories (user_id, media_refs, type, interactive_elements, visibility, moderation_status, creator_tier, expires_at,
                        mode, view_once, view_count, is_evolving, parent_story_id, is_status_update, status_update_type, story_format, story_effects, is_archived)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)
      RETURNING *
    `;
    
    const values = [
      story.userId,
      JSON.stringify(story.mediaRefs),
      story.type,
      story.interactiveElements ? JSON.stringify(story.interactiveElements) : null,
      story.visibility,
      story.moderationStatus,
      story.creatorTier || CreatorTier.STANDARD,
      story.expiresAt,
      story.mode,
      story.viewOnce,
      story.viewCount || 0,
      story.isEvolving,
      story.parentStoryId,
      story.isStatusUpdate,
      story.statusUpdateType,
      story.storyFormat,
      story.storyEffects ? JSON.stringify(story.storyEffects) : null,
      story.isArchived
    ];
    
    const result = await this.dbPool.query(query, values);
    return this.mapRowToStory(result.rows[0]);
  }

  async findById(id: string): Promise<Story | null> {
    const query = 'SELECT * FROM stories WHERE id = $1';
    const result = await this.dbPool.query(query, [id]);
    return result.rows.length > 0 ? this.mapRowToStory(result.rows[0]) : null;
  }

  async findByUserId(userId: string): Promise<Story[]> {
    const query = 'SELECT * FROM stories WHERE user_id = $1 AND expires_at > NOW() ORDER BY created_at DESC';
    const result = await this.dbPool.query(query, [userId]);
    return result.rows.map(row => this.mapRowToStory(row));
  }

  async update(story: Story): Promise<Story> {
    const fields = [];
    const values = [];
    let index = 1;

    if (story.mediaRefs !== undefined) {
      fields.push(`media_refs = $${index++}`);
      values.push(JSON.stringify(story.mediaRefs));
    }
    
    if (story.type !== undefined) {
      fields.push(`type = $${index++}`);
      values.push(story.type);
    }
    
    if (story.interactiveElements !== undefined) {
      fields.push(`interactive_elements = $${index++}`);
      values.push(story.interactiveElements ? JSON.stringify(story.interactiveElements) : null);
    }
    
    if (story.visibility !== undefined) {
      fields.push(`visibility = $${index++}`);
      values.push(story.visibility);
    }
    
    if (story.moderationStatus !== undefined) {
      fields.push(`moderation_status = $${index++}`);
      values.push(story.moderationStatus);
    }
    
    if (story.creatorTier !== undefined) {
      fields.push(`creator_tier = $${index++}`);
      values.push(story.creatorTier);
    }
    
    if (story.expiresAt !== undefined) {
      fields.push(`expires_at = $${index++}`);
      values.push(story.expiresAt);
    }
    
    if (story.mode !== undefined) {
      fields.push(`mode = $${index++}`);
      values.push(story.mode);
    }
    
    if (story.viewOnce !== undefined) {
      fields.push(`view_once = $${index++}`);
      values.push(story.viewOnce);
    }
    
    if (story.viewCount !== undefined) {
      fields.push(`view_count = $${index++}`);
      values.push(story.viewCount);
    }
    
    if (story.isEvolving !== undefined) {
      fields.push(`is_evolving = $${index++}`);
      values.push(story.isEvolving);
    }
    
    if (story.parentStoryId !== undefined) {
      fields.push(`parent_story_id = $${index++}`);
      values.push(story.parentStoryId);
    }
    
    if (story.isStatusUpdate !== undefined) {
      fields.push(`is_status_update = $${index++}`);
      values.push(story.isStatusUpdate);
    }
    
    if (story.statusUpdateType !== undefined) {
      fields.push(`status_update_type = $${index++}`);
      values.push(story.statusUpdateType);
    }
    
    if (story.storyFormat !== undefined) {
      fields.push(`story_format = $${index++}`);
      values.push(story.storyFormat);
    }
    
    if (story.storyEffects !== undefined) {
      fields.push(`story_effects = $${index++}`);
      values.push(story.storyEffects ? JSON.stringify(story.storyEffects) : null);
    }
    
    if (story.isArchived !== undefined) {
      fields.push(`is_archived = $${index++}`);
      values.push(story.isArchived);
    }
    
    values.push(story.id); // For the WHERE clause
    
    const query = `
      UPDATE stories 
      SET ${fields.join(', ')}
      WHERE id = $${index}
      RETURNING *
    `;
    
    const result = await this.dbPool.query(query, values);
    return this.mapRowToStory(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const query = 'DELETE FROM stories WHERE id = $1';
    await this.dbPool.query(query, [id]);
  }

  async deleteExpired(): Promise<number> {
    const query = 'DELETE FROM stories WHERE expires_at <= NOW()';
    const result = await this.dbPool.query(query);
    return result.rowCount || 0;
  }

  async findExpired(): Promise<Story[]> {
    const query = 'SELECT * FROM stories WHERE expires_at <= NOW()';
    const result = await this.dbPool.query(query);
    return result.rows.map(row => this.mapRowToStory(row));
  }
  
  // Story blocking functionality
  async blockStory(userId: string, storyId: string): Promise<void> {
    if (!userId || !storyId) {
      throw new Error('User ID and Story ID are required');
    }
    
    const query = `
      INSERT INTO blocked_stories (user_id, story_id)
      VALUES ($1, $2)
      ON CONFLICT (user_id, story_id) DO NOTHING
    `;
    
    await this.dbPool.query(query, [userId, storyId]);
  }
  
  async unblockStory(userId: string, storyId: string): Promise<void> {
    if (!userId || !storyId) {
      throw new Error('User ID and Story ID are required');
    }
    
    const query = 'DELETE FROM blocked_stories WHERE user_id = $1 AND story_id = $2';
    await this.dbPool.query(query, [userId, storyId]);
  }
  
  async isStoryBlocked(userId: string, storyId: string): Promise<boolean> {
    if (!userId || !storyId) {
      throw new Error('User ID and Story ID are required');
    }
    
    const query = 'SELECT 1 FROM blocked_stories WHERE user_id = $1 AND story_id = $2';
    const result = await this.dbPool.query(query, [userId, storyId]);
    return result.rows.length > 0;
  }

  // Functional Requirement: FR-C3 - Content Expiry
  async findTemporaryStories(): Promise<Story[]> {
    const query = 'SELECT * FROM stories WHERE mode = $1 ORDER BY created_at DESC';
    const result = await this.dbPool.query(query, [StoryMode.TEMPORARY]);
    return result.rows.map(row => this.mapRowToStory(row));
  }

  // Functional Requirement: FR-C4 - View-Once Mode
  async incrementStoryViewCount(storyId: string): Promise<void> {
    const query = 'UPDATE stories SET view_count = COALESCE(view_count, 0) + 1 WHERE id = $1';
    await this.dbPool.query(query, [storyId]);
  }

  async getStoryViewCount(storyId: string): Promise<number> {
    const query = 'SELECT view_count FROM stories WHERE id = $1';
    const result = await this.dbPool.query(query, [storyId]);
    return result.rows.length > 0 ? result.rows[0].view_count || 0 : 0;
  }

  // Functional Requirement: FR-CF4 - Living Posts
  async findStoryEvolutionHistory(storyId: string): Promise<Story[]> {
    const query = 'SELECT * FROM stories WHERE parent_story_id = $1 OR id = $1 ORDER BY created_at ASC';
    const result = await this.dbPool.query(query, [storyId]);
    return result.rows.map(row => this.mapRowToStory(row));
  }

  // Functional Requirement: FR-PIN1 - Pinglo status updates
  async findStatusUpdates(userId: string, limit?: number): Promise<Story[]> {
    const query = `SELECT * FROM stories WHERE user_id = $1 AND is_status_update = true ORDER BY created_at DESC ${limit ? 'LIMIT $2' : ''}`;
    const values = limit ? [userId, limit] : [userId];
    const result = await this.dbPool.query(query, values);
    return result.rows.map(row => this.mapRowToStory(row));
  }

  // Functional Requirement: FR-PIX1 - Pixora stories features
  async findArchivedStories(userId: string): Promise<Story[]> {
    const query = 'SELECT * FROM stories WHERE user_id = $1 AND is_archived = true ORDER BY created_at DESC';
    const result = await this.dbPool.query(query, [userId]);
    return result.rows.map(row => this.mapRowToStory(row));
  }

  async archiveStory(storyId: string): Promise<void> {
    const query = 'UPDATE stories SET is_archived = true WHERE id = $1';
    await this.dbPool.query(query, [storyId]);
  }

  private mapRowToStory(row: any): Story {
    return {
      id: row.id,
      userId: row.user_id,
      mediaRefs: row.media_refs ? JSON.parse(row.media_refs) : [],
      type: row.type as StoryType,
      interactiveElements: row.interactive_elements ? JSON.parse(row.interactive_elements) : [],
      visibility: row.visibility as StoryVisibility,
      moderationStatus: row.moderation_status as ModerationStatus,
      creatorTier: row.creator_tier as CreatorTier || CreatorTier.STANDARD,
      createdAt: row.created_at,
      expiresAt: row.expires_at,
      mode: row.mode as StoryMode,
      viewOnce: row.view_once,
      viewCount: row.view_count,
      isEvolving: row.is_evolving,
      parentStoryId: row.parent_story_id,
      isStatusUpdate: row.is_status_update,
      statusUpdateType: row.status_update_type,
      storyFormat: row.story_format,
      storyEffects: row.story_effects ? JSON.parse(row.story_effects) : [],
      isArchived: row.is_archived
    };
  }
}