import { Pool } from 'pg';
import { Campaign, CampaignStatus, CampaignType, BillingType, PacingStrategy } from '../../domain/models/Campaign';
import { CampaignRepository } from '../../domain/repositories/CampaignRepository';

export class PostgreSQLCampaignRepository implements CampaignRepository {
  constructor(private dbPool: Pool) {}

  async create(campaign: Omit<Campaign, 'id' | 'createdAt' | 'updatedAt' | 'budgetSpent'>): Promise<Campaign> {
    const query = `
      INSERT INTO campaigns (
        advertiser_id, name, type, status, budget, billing_type, bid_amount, 
        start_date, end_date, targeting, creatives, pacing_strategy
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *
    `;
    
    const values = [
      campaign.advertiserId,
      campaign.name,
      campaign.type,
      campaign.status,
      campaign.budget,
      campaign.billingType,
      campaign.bidAmount,
      campaign.startDate,
      campaign.endDate,
      JSON.stringify(campaign.targeting),
      campaign.creatives,
      campaign.pacingStrategy
    ];
    
    const result = await this.dbPool.query(query, values);
    return result.rows[0];
  }

  async findById(id: string): Promise<Campaign | null> {
    const query = 'SELECT * FROM campaigns WHERE id = $1';
    const result = await this.dbPool.query(query, [id]);
    return result.rows.length ? result.rows[0] : null;
  }

  async findByAdvertiserId(advertiserId: string): Promise<Campaign[]> {
    const query = 'SELECT * FROM campaigns WHERE advertiser_id = $1 ORDER BY created_at DESC';
    const result = await this.dbPool.query(query, [advertiserId]);
    return result.rows;
  }

  async findByStatus(status: CampaignStatus): Promise<Campaign[]> {
    const query = 'SELECT * FROM campaigns WHERE status = $1 ORDER BY created_at DESC';
    const result = await this.dbPool.query(query, [status]);
    return result.rows;
  }

  async findByType(type: CampaignType): Promise<Campaign[]> {
    const query = 'SELECT * FROM campaigns WHERE type = $1 ORDER BY created_at DESC';
    const result = await this.dbPool.query(query, [type]);
    return result.rows;
  }

  async update(id: string, updates: Partial<Campaign>): Promise<Campaign> {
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
    
    if (updates.budget !== undefined) {
      fields.push(`budget = $${index++}`);
      values.push(updates.budget);
    }
    
    if (updates.billingType !== undefined) {
      fields.push(`billing_type = $${index++}`);
      values.push(updates.billingType);
    }
    
    if (updates.bidAmount !== undefined) {
      fields.push(`bid_amount = $${index++}`);
      values.push(updates.bidAmount);
    }
    
    if (updates.startDate !== undefined) {
      fields.push(`start_date = $${index++}`);
      values.push(updates.startDate);
    }
    
    if (updates.endDate !== undefined) {
      fields.push(`end_date = $${index++}`);
      values.push(updates.endDate);
    }
    
    if (updates.targeting !== undefined) {
      fields.push(`targeting = $${index++}`);
      values.push(JSON.stringify(updates.targeting));
    }
    
    if (updates.creatives !== undefined) {
      fields.push(`creatives = $${index++}`);
      values.push(updates.creatives);
    }
    
    if (updates.pacingStrategy !== undefined) {
      fields.push(`pacing_strategy = $${index++}`);
      values.push(updates.pacingStrategy);
    }

    if (fields.length === 0) {
      return this.findById(id) as Promise<Campaign>;
    }

    values.push(id);
    const query = `
      UPDATE campaigns 
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${index}
      RETURNING *
    `;

    const result = await this.dbPool.query(query, values);
    return result.rows[0];
  }

  async delete(id: string): Promise<void> {
    const query = 'DELETE FROM campaigns WHERE id = $1';
    await this.dbPool.query(query, [id]);
  }

  async updateBudgetSpent(id: string, amount: number): Promise<Campaign> {
    const query = `
      UPDATE campaigns 
      SET budget_spent = budget_spent + $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `;
    const result = await this.dbPool.query(query, [amount, id]);
    return result.rows[0];
  }
}