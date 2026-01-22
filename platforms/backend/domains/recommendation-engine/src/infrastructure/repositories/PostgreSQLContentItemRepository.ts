import { Pool } from 'pg';
import { ContentItem } from '../../domain/models/ContentItem';
import { ContentItemRepository } from '../../domain/repositories/ContentItemRepository';

export class PostgreSQLContentItemRepository implements ContentItemRepository {
  constructor(private readonly db: Pool) {}

  async findById(id: string): Promise<ContentItem | null> {
    const query = `
      SELECT id, title, description, category, tags, author_id, created_at, updated_at, engagement_score
      FROM content_items
      WHERE id = $1
    `;
    
    const result = await this.db.query(query, [id]);
    if (result.rows.length === 0) {
      return null;
    }
    
    const row = result.rows[0];
    return {
      id: row.id,
      title: row.title,
      description: row.description,
      category: row.category,
      tags: row.tags,
      authorId: row.author_id,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
      engagementScore: row.engagement_score
    };
  }

  async findByCategory(category: string): Promise<ContentItem[]> {
    const query = `
      SELECT id, title, description, category, tags, author_id, created_at, updated_at, engagement_score
      FROM content_items
      WHERE category = $1
      ORDER BY created_at DESC
    `;
    
    const result = await this.db.query(query, [category]);
    return result.rows.map(row => ({
      id: row.id,
      title: row.title,
      description: row.description,
      category: row.category,
      tags: row.tags,
      authorId: row.author_id,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
      engagementScore: row.engagement_score
    }));
  }

  async findByTags(tags: string[]): Promise<ContentItem[]> {
    const query = `
      SELECT id, title, description, category, tags, author_id, created_at, updated_at, engagement_score
      FROM content_items
      WHERE tags && $1
      ORDER BY engagement_score DESC
    `;
    
    const result = await this.db.query(query, [tags]);
    return result.rows.map(row => ({
      id: row.id,
      title: row.title,
      description: row.description,
      category: row.category,
      tags: row.tags,
      authorId: row.author_id,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
      engagementScore: row.engagement_score
    }));
  }

  async findByAuthorId(authorId: string): Promise<ContentItem[]> {
    const query = `
      SELECT id, title, description, category, tags, author_id, created_at, updated_at, engagement_score
      FROM content_items
      WHERE author_id = $1
      ORDER BY created_at DESC
    `;
    
    const result = await this.db.query(query, [authorId]);
    return result.rows.map(row => ({
      id: row.id,
      title: row.title,
      description: row.description,
      category: row.category,
      tags: row.tags,
      authorId: row.author_id,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
      engagementScore: row.engagement_score
    }));
  }

  async findPopular(limit: number): Promise<ContentItem[]> {
    const query = `
      SELECT id, title, description, category, tags, author_id, created_at, updated_at, engagement_score
      FROM content_items
      ORDER BY engagement_score DESC
      LIMIT $1
    `;
    
    const result = await this.db.query(query, [limit]);
    return result.rows.map(row => ({
      id: row.id,
      title: row.title,
      description: row.description,
      category: row.category,
      tags: row.tags,
      authorId: row.author_id,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
      engagementScore: row.engagement_score
    }));
  }

  async save(contentItem: ContentItem): Promise<ContentItem> {
    const query = `
      INSERT INTO content_items (id, title, description, category, tags, author_id, created_at, updated_at, engagement_score)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING id, title, description, category, tags, author_id, created_at, updated_at, engagement_score
    `;
    
    const result = await this.db.query(query, [
      contentItem.id,
      contentItem.title,
      contentItem.description,
      contentItem.category,
      contentItem.tags,
      contentItem.authorId,
      contentItem.createdAt,
      contentItem.updatedAt,
      contentItem.engagementScore
    ]);
    
    const row = result.rows[0];
    return {
      id: row.id,
      title: row.title,
      description: row.description,
      category: row.category,
      tags: row.tags,
      authorId: row.author_id,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
      engagementScore: row.engagement_score
    };
  }

  async update(contentItem: ContentItem): Promise<ContentItem> {
    const query = `
      UPDATE content_items
      SET title = $2, description = $3, category = $4, tags = $5, author_id = $6, updated_at = $7, engagement_score = $8
      WHERE id = $1
      RETURNING id, title, description, category, tags, author_id, created_at, updated_at, engagement_score
    `;
    
    const result = await this.db.query(query, [
      contentItem.id,
      contentItem.title,
      contentItem.description,
      contentItem.category,
      contentItem.tags,
      contentItem.authorId,
      contentItem.updatedAt,
      contentItem.engagementScore
    ]);
    
    if (result.rows.length === 0) {
      throw new Error(`ContentItem with id ${contentItem.id} not found`);
    }
    
    const row = result.rows[0];
    return {
      id: row.id,
      title: row.title,
      description: row.description,
      category: row.category,
      tags: row.tags,
      authorId: row.author_id,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
      engagementScore: row.engagement_score
    };
  }

  async delete(id: string): Promise<void> {
    const query = 'DELETE FROM content_items WHERE id = $1';
    await this.db.query(query, [id]);
  }
}