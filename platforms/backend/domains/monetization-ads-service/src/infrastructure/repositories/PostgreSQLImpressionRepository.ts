import { Pool } from 'pg';
import { Impression } from '../../domain/models/Impression';
import { ImpressionRepository } from '../../domain/repositories/ImpressionRepository';

export class PostgreSQLImpressionRepository implements ImpressionRepository {
  constructor(private dbPool: Pool) {}

  async create(impression: Omit<Impression, 'id' | 'timestamp'>): Promise<Impression> {
    const query = `
      INSERT INTO impressions (
        auction_id, campaign_id, creative_id, user_id, ad_placement_id,
        viewability_score, time_in_view, viewport_width, viewport_height,
        screen_width, screen_height, context, metadata
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING *
    `;
    
    const values = [
      impression.auctionId,
      impression.campaignId,
      impression.creativeId,
      impression.userId,
      impression.adPlacementId,
      impression.viewabilityScore,
      impression.timeInView,
      impression.viewportWidth,
      impression.viewportHeight,
      impression.screenWidth,
      impression.screenHeight,
      JSON.stringify(impression.context),
      JSON.stringify(impression.metadata || {})
    ];
    
    const result = await this.dbPool.query(query, values);
    return result.rows[0];
  }

  async findById(id: string): Promise<Impression | null> {
    const query = 'SELECT * FROM impressions WHERE id = $1';
    const result = await this.dbPool.query(query, [id]);
    return result.rows.length ? result.rows[0] : null;
  }

  async findByAuctionId(auctionId: string): Promise<Impression[]> {
    const query = 'SELECT * FROM impressions WHERE auction_id = $1 ORDER BY timestamp DESC';
    const result = await this.dbPool.query(query, [auctionId]);
    return result.rows;
  }

  async findByCampaignId(campaignId: string): Promise<Impression[]> {
    const query = 'SELECT * FROM impressions WHERE campaign_id = $1 ORDER BY timestamp DESC';
    const result = await this.dbPool.query(query, [campaignId]);
    return result.rows;
  }

  async findByCreativeId(creativeId: string): Promise<Impression[]> {
    const query = 'SELECT * FROM impressions WHERE creative_id = $1 ORDER BY timestamp DESC';
    const result = await this.dbPool.query(query, [creativeId]);
    return result.rows;
  }

  async findByUserId(userId: string): Promise<Impression[]> {
    const query = 'SELECT * FROM impressions WHERE user_id = $1 ORDER BY timestamp DESC';
    const result = await this.dbPool.query(query, [userId]);
    return result.rows;
  }

  async delete(id: string): Promise<void> {
    const query = 'DELETE FROM impressions WHERE id = $1';
    await this.dbPool.query(query, [id]);
  }

  async getImpressionsCount(since: Date): Promise<number> {
    const query = 'SELECT COUNT(*) as count FROM impressions WHERE timestamp >= $1';
    const result = await this.dbPool.query(query, [since]);
    return parseInt(result.rows[0].count);
  }
}