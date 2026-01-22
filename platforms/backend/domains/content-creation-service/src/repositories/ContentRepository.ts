import { Pool, QueryResult } from 'pg';
import { Content } from '../models';
import { config } from '../config';
import { logger } from '../utils/logger';

export class ContentRepository {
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

  async createContent(contentData: Omit<Content, 'id' | 'createdAt' | 'updatedAt'>): Promise<Content> {
    const { 
      authorId, 
      authorPersonaId, 
      type, 
      title, 
      content, 
      mediaUrls, 
      isCollaborative, 
      collaborators, 
      expiry, 
      viewOnce, 
      allowDownload, 
      watermark, 
      privacy 
    } = contentData;
    
    const query = `
      INSERT INTO contents (
        author_id, 
        author_persona_id, 
        type, 
        title, 
        content, 
        media_urls, 
        is_collaborative, 
        collaborators, 
        expiry, 
        view_once, 
        allow_download, 
        watermark, 
        privacy, 
        created_at, 
        updated_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, NOW(), NOW())
      RETURNING 
        id, 
        author_id, 
        author_persona_id, 
        type, 
        title, 
        content, 
        media_urls, 
        is_collaborative, 
        collaborators, 
        expiry, 
        view_once, 
        allow_download, 
        watermark, 
        privacy, 
        created_at, 
        updated_at
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [
        authorId, 
        authorPersonaId, 
        type, 
        title, 
        content, 
        mediaUrls, 
        isCollaborative, 
        collaborators, 
        expiry, 
        viewOnce, 
        allowDownload, 
        watermark, 
        privacy
      ]);
      
      const contentItem = result.rows[0];
      return {
        id: contentItem.id,
        authorId: contentItem.author_id,
        authorPersonaId: contentItem.author_persona_id,
        type: contentItem.type,
        title: contentItem.title,
        content: contentItem.content,
        mediaUrls: contentItem.media_urls,
        isCollaborative: contentItem.is_collaborative,
        collaborators: contentItem.collaborators,
        expiry: contentItem.expiry,
        viewOnce: contentItem.view_once,
        allowDownload: contentItem.allow_download,
        watermark: contentItem.watermark,
        privacy: contentItem.privacy,
        createdAt: contentItem.created_at,
        updatedAt: contentItem.updated_at,
      };
    } catch (error) {
      logger.error('Error creating content', { error, authorId, type });
      throw error;
    }
  }

  async findContentById(id: string): Promise<Content | null> {
    const query = `
      SELECT 
        id, 
        author_id, 
        author_persona_id, 
        type, 
        title, 
        content, 
        media_urls, 
        is_collaborative, 
        collaborators, 
        expiry, 
        view_once, 
        allow_download, 
        watermark, 
        privacy, 
        created_at, 
        updated_at
      FROM contents
      WHERE id = $1
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [id]);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      const contentItem = result.rows[0];
      return {
        id: contentItem.id,
        authorId: contentItem.author_id,
        authorPersonaId: contentItem.author_persona_id,
        type: contentItem.type,
        title: contentItem.title,
        content: contentItem.content,
        mediaUrls: contentItem.media_urls,
        isCollaborative: contentItem.is_collaborative,
        collaborators: contentItem.collaborators,
        expiry: contentItem.expiry,
        viewOnce: contentItem.view_once,
        allowDownload: contentItem.allow_download,
        watermark: contentItem.watermark,
        privacy: contentItem.privacy,
        createdAt: contentItem.created_at,
        updatedAt: contentItem.updated_at,
      };
    } catch (error) {
      logger.error('Error finding content by ID', { error, id });
      throw error;
    }
  }

  async findContentsByAuthorId(authorId: string, limit: number = 20, offset: number = 0): Promise<Content[]> {
    const query = `
      SELECT 
        id, 
        author_id, 
        author_persona_id, 
        type, 
        title, 
        content, 
        media_urls, 
        is_collaborative, 
        collaborators, 
        expiry, 
        view_once, 
        allow_download, 
        watermark, 
        privacy, 
        created_at, 
        updated_at
      FROM contents
      WHERE author_id = $1
      ORDER BY created_at DESC
      LIMIT $2 OFFSET $3
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [authorId, limit, offset]);
      
      return result.rows.map(contentItem => ({
        id: contentItem.id,
        authorId: contentItem.author_id,
        authorPersonaId: contentItem.author_persona_id,
        type: contentItem.type,
        title: contentItem.title,
        content: contentItem.content,
        mediaUrls: contentItem.media_urls,
        isCollaborative: contentItem.is_collaborative,
        collaborators: contentItem.collaborators,
        expiry: contentItem.expiry,
        viewOnce: contentItem.view_once,
        allowDownload: contentItem.allow_download,
        watermark: contentItem.watermark,
        privacy: contentItem.privacy,
        createdAt: contentItem.created_at,
        updatedAt: contentItem.updated_at,
      }));
    } catch (error) {
      logger.error('Error finding contents by author ID', { error, authorId });
      throw error;
    }
  }

  async findContentsByPersonaId(personaId: string, limit: number = 20, offset: number = 0): Promise<Content[]> {
    const query = `
      SELECT 
        id, 
        author_id, 
        author_persona_id, 
        type, 
        title, 
        content, 
        media_urls, 
        is_collaborative, 
        collaborators, 
        expiry, 
        view_once, 
        allow_download, 
        watermark, 
        privacy, 
        created_at, 
        updated_at
      FROM contents
      WHERE author_persona_id = $1
      ORDER BY created_at DESC
      LIMIT $2 OFFSET $3
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [personaId, limit, offset]);
      
      return result.rows.map(contentItem => ({
        id: contentItem.id,
        authorId: contentItem.author_id,
        authorPersonaId: contentItem.author_persona_id,
        type: contentItem.type,
        title: contentItem.title,
        content: contentItem.content,
        mediaUrls: contentItem.media_urls,
        isCollaborative: contentItem.is_collaborative,
        collaborators: contentItem.collaborators,
        expiry: contentItem.expiry,
        viewOnce: contentItem.view_once,
        allowDownload: contentItem.allow_download,
        watermark: contentItem.watermark,
        privacy: contentItem.privacy,
        createdAt: contentItem.created_at,
        updatedAt: contentItem.updated_at,
      }));
    } catch (error) {
      logger.error('Error finding contents by persona ID', { error, personaId });
      throw error;
    }
  }

  async updateContent(id: string, updateData: Partial<Content>): Promise<Content | null> {
    const { 
      title, 
      content, 
      mediaUrls, 
      collaborators, 
      expiry, 
      viewOnce, 
      allowDownload, 
      watermark, 
      privacy 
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
    
    if (content !== undefined) {
      fields.push(`content = $${paramIndex}`);
      values.push(content);
      paramIndex++;
    }
    
    if (mediaUrls !== undefined) {
      fields.push(`media_urls = $${paramIndex}`);
      values.push(mediaUrls);
      paramIndex++;
    }
    
    if (collaborators !== undefined) {
      fields.push(`collaborators = $${paramIndex}`);
      values.push(collaborators);
      paramIndex++;
    }
    
    if (expiry !== undefined) {
      fields.push(`expiry = $${paramIndex}`);
      values.push(expiry);
      paramIndex++;
    }
    
    if (viewOnce !== undefined) {
      fields.push(`view_once = $${paramIndex}`);
      values.push(viewOnce);
      paramIndex++;
    }
    
    if (allowDownload !== undefined) {
      fields.push(`allow_download = $${paramIndex}`);
      values.push(allowDownload);
      paramIndex++;
    }
    
    if (watermark !== undefined) {
      fields.push(`watermark = $${paramIndex}`);
      values.push(watermark);
      paramIndex++;
    }
    
    if (privacy !== undefined) {
      fields.push(`privacy = $${paramIndex}`);
      values.push(privacy);
      paramIndex++;
    }
    
    // Always update updated_at
    fields.push(`updated_at = NOW()`);
    
    if (fields.length === 1) { // Only updated_at was updated
      return await this.findContentById(id);
    }
    
    const query = `
      UPDATE contents
      SET ${fields.join(', ')}
      WHERE id = $1
      RETURNING 
        id, 
        author_id, 
        author_persona_id, 
        type, 
        title, 
        content, 
        media_urls, 
        is_collaborative, 
        collaborators, 
        expiry, 
        view_once, 
        allow_download, 
        watermark, 
        privacy, 
        created_at, 
        updated_at
    `;
    
    try {
      values.unshift(id); // Add ID as first parameter
      const result: QueryResult = await this.pool.query(query, values);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      const contentItem = result.rows[0];
      return {
        id: contentItem.id,
        authorId: contentItem.author_id,
        authorPersonaId: contentItem.author_persona_id,
        type: contentItem.type,
        title: contentItem.title,
        content: contentItem.content,
        mediaUrls: contentItem.media_urls,
        isCollaborative: contentItem.is_collaborative,
        collaborators: contentItem.collaborators,
        expiry: contentItem.expiry,
        viewOnce: contentItem.view_once,
        allowDownload: contentItem.allow_download,
        watermark: contentItem.watermark,
        privacy: contentItem.privacy,
        createdAt: contentItem.created_at,
        updatedAt: contentItem.updated_at,
      };
    } catch (error) {
      logger.error('Error updating content', { error, id });
      throw error;
    }
  }

  async deleteContent(id: string): Promise<boolean> {
    const query = `
      DELETE FROM contents
      WHERE id = $1
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [id]);
      return result.rowCount !== null && result.rowCount > 0;
    } catch (error) {
      logger.error('Error deleting content', { error, id });
      throw error;
    }
  }

  async getContentCount(): Promise<number> {
    const query = `
      SELECT COUNT(*) as count
      FROM contents
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query);
      return parseInt(result.rows[0].count, 10);
    } catch (error) {
      logger.error('Error getting content count', { error });
      throw error;
    }
  }

  async deleteExpiredContent(): Promise<number> {
    const query = `DELETE FROM contents WHERE expiry IS NOT NULL AND expiry < NOW()`;
    
    try {
      const result: QueryResult = await this.pool.query(query);
      return result.rowCount || 0;
    } catch (error) {
      logger.error('Error deleting expired content', { error });
      throw error;
    }
  }

  async deleteViewById(): Promise<number> {
    const query = `DELETE FROM contents WHERE view_once = true AND id IN (
      SELECT id FROM content_views WHERE viewed = true
    )`;
    
    try {
      const result: QueryResult = await this.pool.query(query);
      return result.rowCount || 0;
    } catch (error) {
      logger.error('Error deleting view-once content', { error });
      throw error;
    }
  }
}