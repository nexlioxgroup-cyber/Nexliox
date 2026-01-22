import { Pool } from 'pg';
import { StoryViewRepository } from '../../domain/repositories';
import { StoryView } from '../../domain/models';

export class StoryViewRepositoryImpl implements StoryViewRepository {
  constructor(private dbPool: Pool) {}

  async create(view: Omit<StoryView, 'id' | 'createdAt'>): Promise<StoryView> {
    const query = `
      INSERT INTO story_views (story_id, viewer_id, view_seconds)
      VALUES ($1, $2, $3)
      RETURNING *
    `;
    
    const values = [
      view.storyId,
      view.viewerId,
      view.viewSeconds
    ];
    
    const result = await this.dbPool.query(query, values);
    return this.mapRowToStoryView(result.rows[0]);
  }

  async findByStoryId(storyId: string): Promise<StoryView[]> {
    const query = 'SELECT * FROM story_views WHERE story_id = $1 ORDER BY created_at DESC';
    const result = await this.dbPool.query(query, [storyId]);
    return result.rows.map(row => this.mapRowToStoryView(row));
  }

  async findByViewerId(viewerId: string): Promise<StoryView[]> {
    const query = 'SELECT * FROM story_views WHERE viewer_id = $1 ORDER BY created_at DESC';
    const result = await this.dbPool.query(query, [viewerId]);
    return result.rows.map(row => this.mapRowToStoryView(row));
  }

  async deleteByStoryId(storyId: string): Promise<void> {
    const query = 'DELETE FROM story_views WHERE story_id = $1';
    await this.dbPool.query(query, [storyId]);
  }

  private mapRowToStoryView(row: any): StoryView {
    return {
      id: row.id,
      storyId: row.story_id,
      viewerId: row.viewer_id,
      viewSeconds: parseFloat(row.view_seconds),
      createdAt: row.created_at
    };
  }
}