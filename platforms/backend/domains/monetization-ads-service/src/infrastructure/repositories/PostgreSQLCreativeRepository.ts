import { Pool } from 'pg';
import { Creative, CreativeType, CreativeStatus } from '../../domain/models/Creative';
import { CreativeRepository } from '../../domain/repositories/CreativeRepository';

export class PostgreSQLCreativeRepository implements CreativeRepository {
  constructor(private dbPool: Pool) {}

  async create(creative: Omit<Creative, 'id' | 'createdAt' | 'updatedAt'>): Promise<Creative> {
    const query = `
      INSERT INTO creatives (
        campaign_id, name, type, status, url, width, height, file_size, mime_type, metadata
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *
    `;
    
    const values = [
      creative.campaignId,
      creative.name,
      creative.type,
      creative.status,
      creative.url,
      creative.width,
      creative.height,
      creative.fileSize,
      creative.mimeType,
      JSON.stringify(creative.metadata)
    ];
    
    const result = await this.dbPool.query(query, values);
    return result.rows[0];
  }

  async findById(id: string): Promise<Creative | null> {
    const query = 'SELECT * FROM creatives WHERE id = $1';
    const result = await this.dbPool.query(query, [id]);
    return result.rows.length ? result.rows[0] : null;
  }

  async findByCampaignId(campaignId: string): Promise<Creative[]> {
    const query = 'SELECT * FROM creatives WHERE campaign_id = $1 ORDER BY created_at DESC';
    const result = await this.dbPool.query(query, [campaignId]);
    return result.rows;
  }

  async findByStatus(status: CreativeStatus): Promise<Creative[]> {
    const query = 'SELECT * FROM creatives WHERE status = $1 ORDER BY created_at DESC';
    const result = await this.dbPool.query(query, [status]);
    return result.rows;
  }

  async findByType(type: CreativeType): Promise<Creative[]> {
    const query = 'SELECT * FROM creatives WHERE type = $1 ORDER BY created_at DESC';
    const result = await this.dbPool.query(query, [type]);
    return result.rows;
  }

  async update(id: string, updates: Partial<Creative>): Promise<Creative> {
    const fields = [];
    const values = [];
    let index = 1;

    if (updates.name !== undefined) {
      fields.push(`name = $${index++}`);
      values.push(updates.name);
    }
    
    if (updates.status !== undefined) {
      fields.push(`status = $${index++}`);
      values.push(updates.status);
    }
    
    if (updates.url !== undefined) {
      fields.push(`url = $${index++}`);
      values.push(updates.url);
    }
    
    if (updates.width !== undefined) {
      fields.push(`width = $${index++}`);
      values.push(updates.width);
    }
    
    if (updates.height !== undefined) {
      fields.push(`height = $${index++}`);
      values.push(updates.height);
    }
    
    if (updates.fileSize !== undefined) {
      fields.push(`file_size = $${index++}`);
      values.push(updates.fileSize);
    }
    
    if (updates.mimeType !== undefined) {
      fields.push(`mime_type = $${index++}`);
      values.push(updates.mimeType);
    }
    
    if (updates.metadata !== undefined) {
      fields.push(`metadata = $${index++}`);
      values.push(JSON.stringify(updates.metadata));
    }

    if (fields.length === 0) {
      return this.findById(id) as Promise<Creative>;
    }

    values.push(id);
    const query = `
      UPDATE creatives 
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${index}
      RETURNING *
    `;

    const result = await this.dbPool.query(query, values);
    return result.rows[0];
  }

  async delete(id: string): Promise<void> {
    const query = 'DELETE FROM creatives WHERE id = $1';
    await this.dbPool.query(query, [id]);
  }
}