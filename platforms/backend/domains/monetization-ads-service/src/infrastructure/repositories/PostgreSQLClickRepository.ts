import { Pool } from 'pg';
import { Click } from '../../domain/models/Click';
import { ClickRepository } from '../../domain/repositories/ClickRepository';

export class PostgreSQLClickRepository implements ClickRepository {
  constructor(private dbPool: Pool) {}

  async create(click: Omit<Click, 'id' | 'timestamp'>): Promise<Click> {
    const query = `
      INSERT INTO clicks (
        impression_id, auction_id, campaign_id, creative_id, user_id, ad_placement_id,
        context, coordinates, metadata
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;
    
    const values = [
      click.impressionId,
      click.auctionId,
      click.campaignId,
      click.creativeId,
      click.userId,
      click.adPlacementId,
      JSON.stringify(click.context),
      JSON.stringify(click.coordinates),
      JSON.stringify(click.metadata || {})
    ];
    
    const result = await this.dbPool.query(query, values);
    return result.rows[0];
  }

  async findById(id: string): Promise<Click | null> {
    const query = 'SELECT * FROM clicks WHERE id = $1';
    const result = await this.dbPool.query(query, [id]);
    return result.rows.length ? result.rows[0] : null;
  }

  async findByImpressionId(impressionId: string): Promise<Click[]> {
    const query = 'SELECT * FROM clicks WHERE impression_id = $1 ORDER BY timestamp DESC';
    const result = await this.dbPool.query(query, [impressionId]);
    return result.rows;
  }

  async findByAuctionId(auctionId: string): Promise<Click[]> {
    const query = 'SELECT * FROM clicks WHERE auction_id = $1 ORDER BY timestamp DESC';
    const result = await this.dbPool.query(query, [auctionId]);
    return result.rows;
  }

  async findByCampaignId(campaignId: string): Promise<Click[]> {
    const query = 'SELECT * FROM clicks WHERE campaign_id = $1 ORDER BY timestamp DESC';
    const result = await this.dbPool.query(query, [campaignId]);
    return result.rows;
  }

  async findByCreativeId(creativeId: string): Promise<Click[]> {
    const query = 'SELECT * FROM clicks WHERE creative_id = $1 ORDER BY timestamp DESC';
    const result = await this.dbPool.query(query, [creativeId]);
    return result.rows;
  }

  async findByUserId(userId: string): Promise<Click[]> {
    const query = 'SELECT * FROM clicks WHERE user_id = $1 ORDER BY timestamp DESC';
    const result = await this.dbPool.query(query, [userId]);
    return result.rows;
  }

  async delete(id: string): Promise<void> {
    const query = 'DELETE FROM clicks WHERE id = $1';
    await this.dbPool.query(query, [id]);
  }

  async getClicksCount(since: Date): Promise<number> {
    const query = 'SELECT COUNT(*) as count FROM clicks WHERE timestamp >= $1';
    const result = await this.dbPool.query(query, [since]);
    return parseInt(result.rows[0].count);
  }
}