import { Pool } from 'pg';
import { TemplateRepository } from '../../domain/repositories';
import { Template } from '../../domain/models';

export class TemplateRepositoryImpl implements TemplateRepository {
  constructor(private dbPool: Pool) {}

  async create(template: Omit<Template, 'id' | 'createdAt' | 'updatedAt'>): Promise<Template> {
    const query = `
      INSERT INTO templates (owner_id, name, description, public, usage_count, rating, rating_count, category, tags, metadata)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *
    `;
    
    const values = [
      template.ownerId,
      template.name || 'Untitled Template',
      template.description,
      template.public,
      template.usageCount || 0,
      template.rating || 0.00,
      template.ratingCount || 0,
      template.category,
      template.tags ? JSON.stringify(template.tags) : null,
      template.metadata ? JSON.stringify(template.metadata) : null
    ];
    
    const result = await this.dbPool.query(query, values);
    return this.mapRowToTemplate(result.rows[0]);
  }

  async findById(id: string): Promise<Template | null> {
    const query = 'SELECT * FROM templates WHERE id = $1';
    const result = await this.dbPool.query(query, [id]);
    return result.rows.length > 0 ? this.mapRowToTemplate(result.rows[0]) : null;
  }

  async findByOwnerId(ownerId: string): Promise<Template[]> {
    const query = 'SELECT * FROM templates WHERE owner_id = $1 ORDER BY created_at DESC';
    const result = await this.dbPool.query(query, [ownerId]);
    return result.rows.map(row => this.mapRowToTemplate(row));
  }

  async findPublic(): Promise<Template[]> {
    const query = 'SELECT * FROM templates WHERE public = true ORDER BY usage_count DESC, created_at DESC';
    const result = await this.dbPool.query(query);
    return result.rows.map(row => this.mapRowToTemplate(row));
  }

  async findByCategory(category: string): Promise<Template[]> {
    const query = 'SELECT * FROM templates WHERE category = $1 AND public = true ORDER BY rating DESC, usage_count DESC';
    const result = await this.dbPool.query(query, [category]);
    return result.rows.map(row => this.mapRowToTemplate(row));
  }

  async findByTag(tag: string): Promise<Template[]> {
    const query = `SELECT * FROM templates WHERE tags ? $1 AND public = true ORDER BY rating DESC, usage_count DESC`;
    const result = await this.dbPool.query(query, [tag]);
    return result.rows.map(row => this.mapRowToTemplate(row));
  }

  async searchByName(name: string): Promise<Template[]> {
    const query = `SELECT * FROM templates WHERE name ILIKE $1 AND public = true ORDER BY rating DESC, usage_count DESC`;
    const result = await this.dbPool.query(query, [`%${name}%`]);
    return result.rows.map(row => this.mapRowToTemplate(row));
  }

  async findTopRated(limit: number = 10): Promise<Template[]> {
    const query = 'SELECT * FROM templates WHERE public = true ORDER BY rating DESC, usage_count DESC LIMIT $1';
    const result = await this.dbPool.query(query, [limit]);
    return result.rows.map(row => this.mapRowToTemplate(row));
  }

  async update(template: Template): Promise<Template> {
    const fields = [];
    const values = [];
    let index = 1;

    if (template.ownerId !== undefined) {
      fields.push(`owner_id = $${index++}`);
      values.push(template.ownerId);
    }
    
    if (template.public !== undefined) {
      fields.push(`public = $${index++}`);
      values.push(template.public);
    }
    
    if (template.usageCount !== undefined) {
      fields.push(`usage_count = $${index++}`);
      values.push(template.usageCount);
    }
    
    if (template.name !== undefined) {
      fields.push(`name = $${index++}`);
      values.push(template.name);
    }
    
    if (template.description !== undefined) {
      fields.push(`description = $${index++}`);
      values.push(template.description);
    }
    
    if (template.rating !== undefined) {
      fields.push(`rating = $${index++}`);
      values.push(template.rating);
    }
    
    if (template.ratingCount !== undefined) {
      fields.push(`rating_count = $${index++}`);
      values.push(template.ratingCount);
    }
    
    if (template.category !== undefined) {
      fields.push(`category = $${index++}`);
      values.push(template.category);
    }
    
    if (template.tags !== undefined) {
      fields.push(`tags = $${index++}`);
      values.push(template.tags ? JSON.stringify(template.tags) : null);
    }
    
    if (template.metadata !== undefined) {
      fields.push(`metadata = $${index++}`);
      values.push(template.metadata ? JSON.stringify(template.metadata) : null);
    }
    
    // Always update the updated_at timestamp
    fields.push(`updated_at = NOW()`);
    
    values.push(template.id); // For the WHERE clause
    
    const query = `
      UPDATE templates 
      SET ${fields.join(', ')}
      WHERE id = $${index}
      RETURNING *
    `;
    
    const result = await this.dbPool.query(query, values);
    return this.mapRowToTemplate(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const query = 'DELETE FROM templates WHERE id = $1';
    await this.dbPool.query(query, [id]);
  }

  async incrementUsage(id: string): Promise<Template> {
    const query = `
      UPDATE templates 
      SET usage_count = usage_count + 1
      WHERE id = $1
      RETURNING *
    `;
    
    const result = await this.dbPool.query(query, [id]);
    if (result.rows.length === 0) {
      throw new Error('Template not found');
    }
    return this.mapRowToTemplate(result.rows[0]);
  }

  async updateRating(templateId: string, rating: number): Promise<Template> {
    const query = `
      UPDATE templates 
      SET rating = ((rating * rating_count) + $2) / (rating_count + 1),
          rating_count = rating_count + 1
      WHERE id = $1
      RETURNING *
    `;
    
    const result = await this.dbPool.query(query, [templateId, rating]);
    if (result.rows.length === 0) {
      throw new Error('Template not found');
    }
    return this.mapRowToTemplate(result.rows[0]);
  }

  private mapRowToTemplate(row: any): Template {
    return {
      id: row.id,
      ownerId: row.owner_id,
      name: row.name,
      description: row.description,
      public: row.public,
      usageCount: row.usage_count,
      rating: row.rating,
      ratingCount: row.rating_count,
      category: row.category,
      tags: row.tags ? JSON.parse(row.tags) : undefined,
      metadata: row.metadata ? JSON.parse(row.metadata) : undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }
}