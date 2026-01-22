import { Pool } from 'pg';
import { 
  ContentFormat, 
  CreateContentFormatInput, 
  UpdateContentFormatInput 
} from '@domain/models/ContentFormat';
import { ContentFormatRepository } from '@domain/repositories/ContentFormatRepository';
import { getDatabasePool } from '@infrastructure/database';
import { 
  incrementDatabaseQueryCount, 
  recordDatabaseQueryDuration 
} from '@observability/metrics';

export class PostgresContentFormatRepository implements ContentFormatRepository {
  private pool: Pool;

  constructor() {
    this.pool = getDatabasePool();
  }

  async create(input: CreateContentFormatInput): Promise<ContentFormat> {
    const startTime = Date.now();
    
    try {
      const query = `
        INSERT INTO content_formats (
          id, 
          name, 
          description, 
          format_schema, 
          is_active, 
          created_by, 
          created_at, 
          updated_at
        )
        VALUES (
          gen_random_uuid(), 
          $1, 
          $2, 
          $3, 
          $4, 
          $5, 
          NOW(), 
          NOW()
        )
        RETURNING *;
      `;

      const values = [
        input.name,
        input.description,
        JSON.stringify(input.formatSchema),
        input.isActive ?? true,
        input.createdBy
      ];

      const result = await this.pool.query(query, values);
      
      // Record metrics
      const duration = (Date.now() - startTime) / 1000;
      incrementDatabaseQueryCount('INSERT', 'content_formats');
      recordDatabaseQueryDuration('INSERT', 'content_formats', duration);
      
      return this.mapRowToContentFormat(result.rows[0]);
    } catch (error) {
      // Record error metrics
      incrementDatabaseQueryCount('INSERT.error', 'content_formats');
      throw error;
    }
  }

  async findById(id: string): Promise<ContentFormat | null> {
    const startTime = Date.now();
    
    try {
      const query = 'SELECT * FROM content_formats WHERE id = $1;';
      const result = await this.pool.query(query, [id]);
      
      // Record metrics
      const duration = (Date.now() - startTime) / 1000;
      incrementDatabaseQueryCount('SELECT', 'content_formats');
      recordDatabaseQueryDuration('SELECT', 'content_formats', duration);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      return this.mapRowToContentFormat(result.rows[0]);
    } catch (error) {
      // Record error metrics
      incrementDatabaseQueryCount('SELECT.error', 'content_formats');
      throw error;
    }
  }

  async findByName(name: string): Promise<ContentFormat | null> {
    const startTime = Date.now();
    
    try {
      const query = 'SELECT * FROM content_formats WHERE name = $1;';
      const result = await this.pool.query(query, [name]);
      
      // Record metrics
      const duration = (Date.now() - startTime) / 1000;
      incrementDatabaseQueryCount('SELECT', 'content_formats');
      recordDatabaseQueryDuration('SELECT', 'content_formats', duration);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      return this.mapRowToContentFormat(result.rows[0]);
    } catch (error) {
      // Record error metrics
      incrementDatabaseQueryCount('SELECT.error', 'content_formats');
      throw error;
    }
  }

  async findByActiveStatus(isActive: boolean): Promise<ContentFormat[]> {
    const startTime = Date.now();
    
    try {
      const query = 'SELECT * FROM content_formats WHERE is_active = $1 ORDER BY created_at DESC;';
      const result = await this.pool.query(query, [isActive]);
      
      // Record metrics
      const duration = (Date.now() - startTime) / 1000;
      incrementDatabaseQueryCount('SELECT', 'content_formats');
      recordDatabaseQueryDuration('SELECT', 'content_formats', duration);
      
      return result.rows.map(row => this.mapRowToContentFormat(row));
    } catch (error) {
      // Record error metrics
      incrementDatabaseQueryCount('SELECT.error', 'content_formats');
      throw error;
    }
  }

  async update(input: UpdateContentFormatInput): Promise<ContentFormat> {
    const fields: string[] = [];
    const values: any[] = [];
    let index = 1;

    if (input.name !== undefined) {
      fields.push(`name = $${index++}`);
      values.push(input.name);
    }

    if (input.description !== undefined) {
      fields.push(`description = $${index++}`);
      values.push(input.description);
    }

    if (input.formatSchema !== undefined) {
      fields.push(`format_schema = $${index++}`);
      values.push(JSON.stringify(input.formatSchema));
    }

    if (input.isActive !== undefined) {
      fields.push(`is_active = $${index++}`);
      values.push(input.isActive);
    }

    if (input.activatedAt !== undefined) {
      fields.push(`activated_at = $${index++}`);
      values.push(input.activatedAt);
    }

    if (input.deactivatedAt !== undefined) {
      fields.push(`deactivated_at = $${index++}`);
      values.push(input.deactivatedAt);
    }

    values.push(input.updatedAt || new Date());
    values.push(input.id);

    const query = `
      UPDATE content_formats 
      SET ${fields.join(', ')}, updated_at = $${index}
      WHERE id = $${index + 1}
      RETURNING *;
    `;

    const result = await this.pool.query(query, values);
    
    if (result.rows.length === 0) {
      throw new Error(`Content format with id ${input.id} not found`);
    }
    
    return this.mapRowToContentFormat(result.rows[0]);
  }

  async delete(id: string): Promise<boolean> {
    const query = 'DELETE FROM content_formats WHERE id = $1 RETURNING id;';
    const result = await this.pool.query(query, [id]);
    return result.rows.length > 0;
  }

  async activate(id: string): Promise<ContentFormat | null> {
    const query = `
      UPDATE content_formats 
      SET is_active = true, activated_at = NOW(), deactivated_at = NULL, updated_at = NOW()
      WHERE id = $1
      RETURNING *;
    `;
    const result = await this.pool.query(query, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapRowToContentFormat(result.rows[0]);
  }

  async deactivate(id: string): Promise<ContentFormat | null> {
    const query = `
      UPDATE content_formats 
      SET is_active = false, deactivated_at = NOW(), updated_at = NOW()
      WHERE id = $1
      RETURNING *;
    `;
    const result = await this.pool.query(query, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapRowToContentFormat(result.rows[0]);
  }

  private mapRowToContentFormat(row: { 
    id: string; 
    name: string; 
    description: string; 
    format_schema: string; 
    is_active: boolean;
    created_by: string;
    created_at: Date; 
    updated_at: Date;
    activated_at?: Date;
    deactivated_at?: Date;
  }): ContentFormat {
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      formatSchema: JSON.parse(row.format_schema),
      isActive: row.is_active,
      createdBy: row.created_by,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      activatedAt: row.activated_at || undefined,
      deactivatedAt: row.deactivated_at || undefined
    };
  }
}