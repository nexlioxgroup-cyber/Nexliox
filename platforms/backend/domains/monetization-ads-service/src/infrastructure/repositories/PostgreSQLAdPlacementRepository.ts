import { Pool } from 'pg';
import { AdPlacement, PlacementType } from '../../domain/models/AdPlacement';
import { AdPlacementRepository } from '../../domain/repositories/AdPlacementRepository';

export class PostgreSQLAdPlacementRepository implements AdPlacementRepository {
  constructor(private dbPool: Pool) {}

  async create(placement: Omit<AdPlacement, 'id' | 'createdAt' | 'updatedAt'>): Promise<AdPlacement> {
    const query = `
      INSERT INTO ad_placements (
        name, type, width, height, min_cpm, floor_price
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    
    const values = [
      placement.name,
      placement.type,
      placement.width,
      placement.height,
      placement.minCpm,
      placement.floorPrice
    ];
    
    const result = await this.dbPool.query(query, values);
    return result.rows[0];
  }

  async findById(id: string): Promise<AdPlacement | null> {
    const query = 'SELECT * FROM ad_placements WHERE id = $1';
    const result = await this.dbPool.query(query, [id]);
    return result.rows.length ? result.rows[0] : null;
  }

  async findByType(type: PlacementType): Promise<AdPlacement[]> {
    const query = 'SELECT * FROM ad_placements WHERE type = $1 ORDER BY created_at DESC';
    const result = await this.dbPool.query(query, [type]);
    return result.rows;
  }

  async findAll(): Promise<AdPlacement[]> {
    const query = 'SELECT * FROM ad_placements ORDER BY created_at DESC';
    const result = await this.dbPool.query(query);
    return result.rows;
  }

  async findByCreatorId(creatorId: string): Promise<AdPlacement[]> {
    const query = 'SELECT * FROM ad_placements WHERE creator_id = $1 ORDER BY created_at DESC';
    const result = await this.dbPool.query(query, [creatorId]);
    return result.rows;
  }

  async update(id: string, updates: Partial<AdPlacement>): Promise<AdPlacement> {
    const fields = [];
    const values = [];
    let index = 1;

    if (updates.name !== undefined) {
      fields.push(`name = $${index++}`);
      values.push(updates.name);
    }
    
    if (updates.type !== undefined) {
      fields.push(`type = $${index++}`);
      values.push(updates.type);
    }
    
    if (updates.width !== undefined) {
      fields.push(`width = $${index++}`);
      values.push(updates.width);
    }
    
    if (updates.height !== undefined) {
      fields.push(`height = $${index++}`);
      values.push(updates.height);
    }
    
    if (updates.minCpm !== undefined) {
      fields.push(`min_cpm = $${index++}`);
      values.push(updates.minCpm);
    }
    
    if (updates.floorPrice !== undefined) {
      fields.push(`floor_price = $${index++}`);
      values.push(updates.floorPrice);
    }
    
    if (updates.creatorId !== undefined) {
      fields.push(`creator_id = $${index++}`);
      values.push(updates.creatorId);
    }
    
    if (updates.isOptInRequired !== undefined) {
      fields.push(`is_opt_in_required = $${index++}`);
      values.push(updates.isOptInRequired);
    }
    
    if (updates.revenueSplit !== undefined) {
      fields.push(`revenue_split = $${index++}`);
      values.push(updates.revenueSplit);
    }

    if (fields.length === 0) {
      return this.findById(id) as Promise<AdPlacement>;
    }

    values.push(id);
    const query = `
      UPDATE ad_placements 
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${index}
      RETURNING *
    `;

    const result = await this.dbPool.query(query, values);
    return result.rows[0];
  }

  async delete(id: string): Promise<void> {
    const query = 'DELETE FROM ad_placements WHERE id = $1';
    await this.dbPool.query(query, [id]);
  }
}