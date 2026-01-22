import { Pool } from 'pg';
import { DraftRepository } from '../../domain/repositories';
import { Draft } from '../../domain/models';

export class DraftRepositoryImpl implements DraftRepository {
  constructor(private dbPool: Pool) {}

  async create(draft: Omit<Draft, 'id' | 'createdAt' | 'updatedAt'>): Promise<Draft> {
    const query = `
      INSERT INTO drafts (user_id, spec, version, created_at, updated_at, expires_at)
      VALUES ($1, $2, $3, NOW(), NOW(), $4)
      RETURNING *
    `;
    
    const values = [
      draft.userId,
      JSON.stringify(draft.spec),
      draft.version,
      draft.expiresAt
    ];
    
    const result = await this.dbPool.query(query, values);
    return this.mapRowToDraft(result.rows[0]);
  }

  async findById(id: string): Promise<Draft | null> {
    const query = 'SELECT * FROM drafts WHERE id = $1';
    const result = await this.dbPool.query(query, [id]);
    return result.rows.length > 0 ? this.mapRowToDraft(result.rows[0]) : null;
  }

  async findByUserId(userId: string): Promise<Draft[]> {
    const query = 'SELECT * FROM drafts WHERE user_id = $1 AND expires_at > NOW() ORDER BY created_at DESC';
    const result = await this.dbPool.query(query, [userId]);
    return result.rows.map(row => this.mapRowToDraft(row));
  }

  async update(draft: Draft): Promise<Draft> {
    const fields = [];
    const values = [];
    let index = 1;

    if (draft.spec !== undefined) {
      fields.push(`spec = $${index++}`);
      values.push(JSON.stringify(draft.spec));
    }
    
    if (draft.version !== undefined) {
      fields.push(`version = $${index++}`);
      values.push(draft.version);
    }
    
    if (draft.expiresAt !== undefined) {
      fields.push(`expires_at = $${index++}`);
      values.push(draft.expiresAt);
    }
    
    // Always update the updated_at timestamp
    fields.push(`updated_at = NOW()`);
    
    values.push(draft.id); // For the WHERE clause
    
    const query = `
      UPDATE drafts 
      SET ${fields.join(', ')}
      WHERE id = $${index}
      RETURNING *
    `;
    
    const result = await this.dbPool.query(query, values);
    return this.mapRowToDraft(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const query = 'DELETE FROM drafts WHERE id = $1';
    await this.dbPool.query(query, [id]);
  }

  async findExpired(): Promise<Draft[]> {
    const query = 'SELECT * FROM drafts WHERE expires_at <= NOW()';
    const result = await this.dbPool.query(query);
    return result.rows.map(row => this.mapRowToDraft(row));
  }
  
  async deleteExpired(): Promise<number> {
    const query = 'DELETE FROM drafts WHERE expires_at <= NOW()';
    const result = await this.dbPool.query(query);
    return result.rowCount || 0;
  }

  private mapRowToDraft(row: any): Draft {
    return {
      id: row.id,
      userId: row.user_id,
      spec: row.spec ? JSON.parse(row.spec) : {},
      version: row.version,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      expiresAt: row.expires_at
    };
  }
}