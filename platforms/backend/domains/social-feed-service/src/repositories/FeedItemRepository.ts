import { Pool, QueryResult } from 'pg';
import { FeedItem } from '../models';
import { config } from '../config';
import { logger } from '../utils/logger';

export class FeedItemRepository {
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

  async createFeedItem(feedItemData: Omit<FeedItem, 'id' | 'createdAt' | 'updatedAt'>): Promise<FeedItem> {
    const { contentId, authorId, authorPersonaId, mood, priority, visibility } = feedItemData;
    
    const query = `
      INSERT INTO feed_items (content_id, author_id, author_persona_id, mood, priority, visibility, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
      RETURNING id, content_id, author_id, author_persona_id, mood, priority, visibility, created_at, updated_at
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [
        contentId, authorId, authorPersonaId, mood, priority, visibility
      ]);
      
      const feedItem = result.rows[0];
      return {
        id: feedItem.id,
        contentId: feedItem.content_id,
        authorId: feedItem.author_id,
        authorPersonaId: feedItem.author_persona_id,
        mood: feedItem.mood,
        priority: feedItem.priority,
        visibility: feedItem.visibility,
        createdAt: feedItem.created_at,
        updatedAt: feedItem.updated_at,
      };
    } catch (error) {
      logger.error('Error creating feed item', { error, contentId, authorId });
      throw error;
    }
  }

  async findFeedItemsByAuthorId(authorId: string, limit: number = config.FEED_PAGE_SIZE, offset: number = 0): Promise<FeedItem[]> {
    const query = `
      SELECT id, content_id, author_id, author_persona_id, mood, priority, visibility, created_at, updated_at
      FROM feed_items
      WHERE author_id = $1
      ORDER BY created_at DESC
      LIMIT $2 OFFSET $3
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [authorId, limit, offset]);
      
      return result.rows.map(feedItem => ({
        id: feedItem.id,
        contentId: feedItem.content_id,
        authorId: feedItem.author_id,
        authorPersonaId: feedItem.author_persona_id,
        mood: feedItem.mood,
        priority: feedItem.priority,
        visibility: feedItem.visibility,
        createdAt: feedItem.created_at,
        updatedAt: feedItem.updated_at,
      }));
    } catch (error) {
      logger.error('Error finding feed items by author ID', { error, authorId });
      throw error;
    }
  }

  async findFeedItemsByPersonaId(personaId: string, limit: number = config.FEED_PAGE_SIZE, offset: number = 0): Promise<FeedItem[]> {
    const query = `
      SELECT id, content_id, author_id, author_persona_id, mood, priority, visibility, created_at, updated_at
      FROM feed_items
      WHERE author_persona_id = $1
      ORDER BY created_at DESC
      LIMIT $2 OFFSET $3
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [personaId, limit, offset]);
      
      return result.rows.map(feedItem => ({
        id: feedItem.id,
        contentId: feedItem.content_id,
        authorId: feedItem.author_id,
        authorPersonaId: feedItem.author_persona_id,
        mood: feedItem.mood,
        priority: feedItem.priority,
        visibility: feedItem.visibility,
        createdAt: feedItem.created_at,
        updatedAt: feedItem.updated_at,
      }));
    } catch (error) {
      logger.error('Error finding feed items by persona ID', { error, personaId });
      throw error;
    }
  }

  async findFeedItemsForUser(userId: string, personaId: string, limit: number = config.FEED_PAGE_SIZE, offset: number = 0): Promise<FeedItem[]> {
    // This is a simplified query - in a real implementation, this would be more complex
    // to handle persona isolation, privacy settings, and social connections
    const query = `
      SELECT id, content_id, author_id, author_persona_id, mood, priority, visibility, created_at, updated_at
      FROM feed_items
      WHERE visibility IN ('public', 'friends')
      ORDER BY created_at DESC
      LIMIT $1 OFFSET $2
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [limit, offset]);
      
      return result.rows.map(feedItem => ({
        id: feedItem.id,
        contentId: feedItem.content_id,
        authorId: feedItem.author_id,
        authorPersonaId: feedItem.author_persona_id,
        mood: feedItem.mood,
        priority: feedItem.priority,
        visibility: feedItem.visibility,
        createdAt: feedItem.created_at,
        updatedAt: feedItem.updated_at,
      }));
    } catch (error) {
      logger.error('Error finding feed items for user', { error, userId, personaId });
      throw error;
    }
  }

  async findFeedItemById(id: string): Promise<FeedItem | null> {
    const query = `
      SELECT id, content_id, author_id, author_persona_id, mood, priority, visibility, created_at, updated_at
      FROM feed_items
      WHERE id = $1
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [id]);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      const feedItem = result.rows[0];
      return {
        id: feedItem.id,
        contentId: feedItem.content_id,
        authorId: feedItem.author_id,
        authorPersonaId: feedItem.author_persona_id,
        mood: feedItem.mood,
        priority: feedItem.priority,
        visibility: feedItem.visibility,
        createdAt: feedItem.created_at,
        updatedAt: feedItem.updated_at,
      };
    } catch (error) {
      logger.error('Error finding feed item by ID', { error, id });
      throw error;
    }
  }

  async deleteFeedItem(id: string): Promise<boolean> {
    const query = `
      DELETE FROM feed_items
      WHERE id = $1
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [id]);
      return result.rowCount !== null && result.rowCount > 0;
    } catch (error) {
      logger.error('Error deleting feed item', { error, id });
      throw error;
    }
  }

  async getFeedItemCount(): Promise<number> {
    const query = `
      SELECT COUNT(*) as count
      FROM feed_items
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query);
      return parseInt(result.rows[0].count, 10);
    } catch (error) {
      logger.error('Error getting feed item count', { error });
      throw error;
    }
  }
}