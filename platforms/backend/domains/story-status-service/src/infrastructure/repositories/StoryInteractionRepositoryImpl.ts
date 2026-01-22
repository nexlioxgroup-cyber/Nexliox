import { Pool } from 'pg';
import { StoryInteractionRepository } from '../../domain/repositories';
import { StoryView } from '../../domain/models';

export class StoryInteractionRepositoryImpl implements StoryInteractionRepository {
  constructor(private dbPool: Pool) {}

  async create(view: StoryView): Promise<StoryView> {
    const query = `
      INSERT INTO story_interactions (story_id, user_id, interaction_type, interaction_data)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;
    
    const values = [
      view.storyId,
      view.viewerId,
      'view', // For now we're just using 'view' as the interaction type
      JSON.stringify({ viewSeconds: view.viewSeconds })
    ];
    
    const result = await this.dbPool.query(query, values);
    return this.mapRowToStoryView(result.rows[0]);
  }

  async findByStoryId(storyId: string): Promise<StoryView[]> {
    const query = 'SELECT * FROM story_interactions WHERE story_id = $1';
    const result = await this.dbPool.query(query, [storyId]);
    return result.rows.map(row => this.mapRowToStoryView(row));
  }

  async findByViewerId(viewerId: string): Promise<StoryView[]> {
    const query = 'SELECT * FROM story_interactions WHERE user_id = $1';
    const result = await this.dbPool.query(query, [viewerId]);
    return result.rows.map(row => this.mapRowToStoryView(row));
  }

  async deleteByStoryId(storyId: string): Promise<void> {
    const query = 'DELETE FROM story_interactions WHERE story_id = $1';
    await this.dbPool.query(query, [storyId]);
  }

  async findRecentInteractions(since: Date): Promise<StoryView[]> {
    const query = 'SELECT * FROM story_interactions WHERE created_at >= $1 ORDER BY created_at DESC';
    const result = await this.dbPool.query(query, [since]);
    return result.rows.map(row => this.mapRowToStoryView(row));
  }

  async aggregateInteractions(since: Date): Promise<{ storyId: string; interactionCount: number }[]> {
    const query = `
      SELECT story_id, COUNT(*) as interaction_count
      FROM story_interactions
      WHERE created_at >= $1
      GROUP BY story_id
      ORDER BY interaction_count DESC
    `;
    
    const result = await this.dbPool.query(query, [since]);
    return result.rows.map(row => ({
      storyId: row.story_id,
      interactionCount: parseInt(row.interaction_count)
    }));
  }

  private mapRowToStoryView(row: any): StoryView {
    return {
      id: row.id,
      storyId: row.story_id,
      viewerId: row.user_id,
      viewSeconds: row.interaction_data ? JSON.parse(row.interaction_data).viewSeconds || 0 : 0,
      createdAt: row.created_at
    };
  }
}