import { Pool, QueryResult } from 'pg';
import { InteractiveStory, StoryChapter } from '../models';
import { config } from '../config';
import { logger } from '../utils/logger';

export class StoryRepository {
  private pool: Pool;

  constructor() {
    this.pool = new Pool({
      connectionString: config.DATABASE_URL,
      ssl: config.DATABASE_SSL ? { rejectUnauthorized: false } : false,
    });

    // Test the connection
    this.pool.on('connect', () => {
      logger.info('Connected to PostgreSQL database for stories');
    });

    this.pool.on('error', (err) => {
      logger.error('Database connection error for stories', err);
    });
  }

  async createStory(storyData: Omit<InteractiveStory, 'id' | 'createdAt' | 'updatedAt'>): Promise<InteractiveStory> {
    const { 
      title, 
      authorId, 
      authorPersonaId, 
      chapters, 
      contributors, 
      isActive 
    } = storyData;
    
    const query = `
      INSERT INTO interactive_stories (
        title, 
        author_id, 
        author_persona_id, 
        chapters, 
        contributors, 
        is_active, 
        created_at, 
        updated_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
      RETURNING 
        id, 
        title, 
        author_id, 
        author_persona_id, 
        chapters, 
        contributors, 
        is_active, 
        created_at, 
        updated_at
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [
        title, 
        authorId, 
        authorPersonaId, 
        chapters, 
        contributors, 
        isActive
      ]);
      
      const story = result.rows[0];
      return {
        id: story.id,
        title: story.title,
        authorId: story.author_id,
        authorPersonaId: story.author_persona_id,
        chapters: story.chapters,
        contributors: story.contributors,
        isActive: story.is_active,
        createdAt: story.created_at,
        updatedAt: story.updated_at,
      };
    } catch (error) {
      logger.error('Error creating story', { error, authorId, title });
      throw error;
    }
  }

  async findStoryById(id: string): Promise<InteractiveStory | null> {
    const query = `
      SELECT 
        id, 
        title, 
        author_id, 
        author_persona_id, 
        chapters, 
        contributors, 
        is_active, 
        created_at, 
        updated_at
      FROM interactive_stories
      WHERE id = $1
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [id]);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      const story = result.rows[0];
      return {
        id: story.id,
        title: story.title,
        authorId: story.author_id,
        authorPersonaId: story.author_persona_id,
        chapters: story.chapters,
        contributors: story.contributors,
        isActive: story.is_active,
        createdAt: story.created_at,
        updatedAt: story.updated_at,
      };
    } catch (error) {
      logger.error('Error finding story by ID', { error, id });
      throw error;
    }
  }

  async findStoriesByAuthorId(authorId: string, limit: number = 20, offset: number = 0): Promise<InteractiveStory[]> {
    const query = `
      SELECT 
        id, 
        title, 
        author_id, 
        author_persona_id, 
        chapters, 
        contributors, 
        is_active, 
        created_at, 
        updated_at
      FROM interactive_stories
      WHERE author_id = $1
      ORDER BY created_at DESC
      LIMIT $2 OFFSET $3
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [authorId, limit, offset]);
      
      return result.rows.map(story => ({
        id: story.id,
        title: story.title,
        authorId: story.author_id,
        authorPersonaId: story.author_persona_id,
        chapters: story.chapters,
        contributors: story.contributors,
        isActive: story.is_active,
        createdAt: story.created_at,
        updatedAt: story.updated_at,
      }));
    } catch (error) {
      logger.error('Error finding stories by author ID', { error, authorId });
      throw error;
    }
  }

  async updateStory(id: string, updateData: Partial<InteractiveStory>): Promise<InteractiveStory | null> {
    const { 
      title, 
      chapters, 
      contributors, 
      isActive 
    } = updateData;
    
    // Build dynamic query based on provided fields
    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 2; // $1 is for the ID
    
    if (title !== undefined) {
      fields.push(`title = $${paramIndex}`);
      values.push(title);
      paramIndex++;
    }
    
    if (chapters !== undefined) {
      fields.push(`chapters = $${paramIndex}`);
      values.push(chapters);
      paramIndex++;
    }
    
    if (contributors !== undefined) {
      fields.push(`contributors = $${paramIndex}`);
      values.push(contributors);
      paramIndex++;
    }
    
    if (isActive !== undefined) {
      fields.push(`is_active = $${paramIndex}`);
      values.push(isActive);
      paramIndex++;
    }
    
    // Always update updated_at
    fields.push(`updated_at = NOW()`);
    
    if (fields.length === 1) { // Only updated_at was updated
      return await this.findStoryById(id);
    }
    
    const query = `
      UPDATE interactive_stories
      SET ${fields.join(', ')}
      WHERE id = $1
      RETURNING 
        id, 
        title, 
        author_id, 
        author_persona_id, 
        chapters, 
        contributors, 
        is_active, 
        created_at, 
        updated_at
    `;
    
    try {
      values.unshift(id); // Add ID as first parameter
      const result: QueryResult = await this.pool.query(query, values);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      const story = result.rows[0];
      return {
        id: story.id,
        title: story.title,
        authorId: story.author_id,
        authorPersonaId: story.author_persona_id,
        chapters: story.chapters,
        contributors: story.contributors,
        isActive: story.is_active,
        createdAt: story.created_at,
        updatedAt: story.updated_at,
      };
    } catch (error) {
      logger.error('Error updating story', { error, id });
      throw error;
    }
  }

  async deleteStory(id: string): Promise<boolean> {
    const query = `
      DELETE FROM interactive_stories
      WHERE id = $1
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [id]);
      return result.rowCount !== null && result.rowCount > 0;
    } catch (error) {
      logger.error('Error deleting story', { error, id });
      throw error;
    }
  }
}

export class StoryChapterRepository {
  private pool: Pool;

  constructor() {
    this.pool = new Pool({
      connectionString: config.DATABASE_URL,
      ssl: config.DATABASE_SSL ? { rejectUnauthorized: false } : false,
    });

    // Test the connection
    this.pool.on('connect', () => {
      logger.info('Connected to PostgreSQL database for story chapters');
    });

    this.pool.on('error', (err) => {
      logger.error('Database connection error for story chapters', err);
    });
  }

  async createChapter(chapterData: Omit<StoryChapter, 'id' | 'createdAt'>): Promise<StoryChapter> {
    const { 
      storyId, 
      contentId, 
      authorId, 
      authorPersonaId, 
      sequence 
    } = chapterData;
    
    const query = `
      INSERT INTO story_chapters (
        story_id, 
        content_id, 
        author_id, 
        author_persona_id, 
        sequence, 
        created_at
      )
      VALUES ($1, $2, $3, $4, $5, NOW())
      RETURNING 
        id, 
        story_id, 
        content_id, 
        author_id, 
        author_persona_id, 
        sequence, 
        created_at
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [
        storyId, 
        contentId, 
        authorId, 
        authorPersonaId, 
        sequence
      ]);
      
      const chapter = result.rows[0];
      return {
        id: chapter.id,
        storyId: chapter.story_id,
        contentId: chapter.content_id,
        authorId: chapter.author_id,
        authorPersonaId: chapter.author_persona_id,
        sequence: chapter.sequence,
        createdAt: chapter.created_at,
      };
    } catch (error) {
      logger.error('Error creating story chapter', { error, storyId, contentId });
      throw error;
    }
  }

  async findChaptersByStoryId(storyId: string): Promise<StoryChapter[]> {
    const query = `
      SELECT 
        id, 
        story_id, 
        content_id, 
        author_id, 
        author_persona_id, 
        sequence, 
        created_at
      FROM story_chapters
      WHERE story_id = $1
      ORDER BY sequence ASC
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [storyId]);
      
      return result.rows.map(chapter => ({
        id: chapter.id,
        storyId: chapter.story_id,
        contentId: chapter.content_id,
        authorId: chapter.author_id,
        authorPersonaId: chapter.author_persona_id,
        sequence: chapter.sequence,
        createdAt: chapter.created_at,
      }));
    } catch (error) {
      logger.error('Error finding story chapters by story ID', { error, storyId });
      throw error;
    }
  }

  async findChapterById(id: string): Promise<StoryChapter | null> {
    const query = `
      SELECT 
        id, 
        story_id, 
        content_id, 
        author_id, 
        author_persona_id, 
        sequence, 
        created_at
      FROM story_chapters
      WHERE id = $1
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [id]);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      const chapter = result.rows[0];
      return {
        id: chapter.id,
        storyId: chapter.story_id,
        contentId: chapter.content_id,
        authorId: chapter.author_id,
        authorPersonaId: chapter.author_persona_id,
        sequence: chapter.sequence,
        createdAt: chapter.created_at,
      };
    } catch (error) {
      logger.error('Error finding story chapter by ID', { error, id });
      throw error;
    }
  }

  async deleteChapter(id: string): Promise<boolean> {
    const query = `
      DELETE FROM story_chapters
      WHERE id = $1
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [id]);
      return result.rowCount !== null && result.rowCount > 0;
    } catch (error) {
      logger.error('Error deleting story chapter', { error, id });
      throw error;
    }
  }
}