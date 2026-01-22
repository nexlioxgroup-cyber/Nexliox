import { Pool } from 'pg';
import { HighlightRepository } from '../../domain/repositories';
import { Highlight } from '../../domain/models';

export class HighlightRepositoryImpl implements HighlightRepository {
  constructor(private dbPool: Pool) {}

  async create(highlight: Omit<Highlight, 'id' | 'createdAt'>): Promise<Highlight> {
    const query = `
      INSERT INTO highlights (user_id, story_refs)
      VALUES ($1, $2)
      RETURNING *
    `;
    
    const values = [
      highlight.userId,
      JSON.stringify(highlight.storyRefs)
    ];
    
    const result = await this.dbPool.query(query, values);
    return this.mapRowToHighlight(result.rows[0]);
  }

  async findByUserId(userId: string): Promise<Highlight[]> {
    const query = 'SELECT * FROM highlights WHERE user_id = $1 ORDER BY created_at DESC';
    const result = await this.dbPool.query(query, [userId]);
    return result.rows.map(row => this.mapRowToHighlight(row));
  }

  async update(highlight: Highlight): Promise<Highlight> {
    const query = `
      UPDATE highlights 
      SET story_refs = $1
      WHERE id = $2
      RETURNING *
    `;
    
    const values = [
      JSON.stringify(highlight.storyRefs),
      highlight.id
    ];
    
    const result = await this.dbPool.query(query, values);
    return this.mapRowToHighlight(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const query = 'DELETE FROM highlights WHERE id = $1';
    await this.dbPool.query(query, [id]);
  }

  private mapRowToHighlight(row: any): Highlight {
    return {
      id: row.id,
      userId: row.user_id,
      storyRefs: row.story_refs ? JSON.parse(row.story_refs) : [],
      createdAt: row.created_at
    };
  }
}