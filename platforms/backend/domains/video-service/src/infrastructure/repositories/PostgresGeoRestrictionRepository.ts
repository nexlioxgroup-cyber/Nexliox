import { Pool, QueryResult } from 'pg';
import { GeoRestriction } from '../../domain/models/GeoRestriction';
import { GeoRestrictionRepository } from '../../domain/repositories/GeoRestrictionRepository';

export class PostgresGeoRestrictionRepository implements GeoRestrictionRepository {
  private db: Pool;

  constructor(db: Pool) {
    this.db = db;
  }

  async create(geoRestriction: Omit<GeoRestriction, 'id' | 'createdAt' | 'updatedAt'>): Promise<GeoRestriction> {
    const query = `
      INSERT INTO geo_restrictions (video_id, allowed_regions, blocked_regions, whitelist_mode, created_at, updated_at)
      VALUES ($1, $2, $3, $4, NOW(), NOW())
      RETURNING *;
    `;
    
    const values = [
      geoRestriction.videoId,
      JSON.stringify(geoRestriction.allowedRegions),
      JSON.stringify(geoRestriction.blockedRegions),
      geoRestriction.whitelistMode
    ];
    
    const result: QueryResult = await this.db.query(query, values);
    return this.mapRowToGeoRestriction(result.rows[0]);
  }

  async findByVideoId(videoId: string): Promise<GeoRestriction | null> {
    const query = `
      SELECT * FROM geo_restrictions WHERE video_id = $1;
    `;
    
    const result: QueryResult = await this.db.query(query, [videoId]);
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapRowToGeoRestriction(result.rows[0]);
  }

  async update(videoId: string, geoRestriction: Partial<GeoRestriction>): Promise<GeoRestriction> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;
    
    if (geoRestriction.allowedRegions !== undefined) {
      fields.push(`allowed_regions = $${paramCount}`);
      values.push(JSON.stringify(geoRestriction.allowedRegions));
      paramCount++;
    }
    
    if (geoRestriction.blockedRegions !== undefined) {
      fields.push(`blocked_regions = $${paramCount}`);
      values.push(JSON.stringify(geoRestriction.blockedRegions));
      paramCount++;
    }
    
    if (geoRestriction.whitelistMode !== undefined) {
      fields.push(`whitelist_mode = $${paramCount}`);
      values.push(geoRestriction.whitelistMode);
      paramCount++;
    }
    
    fields.push(`updated_at = $${paramCount}`);
    values.push(new Date());
    paramCount++;
    
    values.push(videoId);
    
    const query = `
      UPDATE geo_restrictions 
      SET ${fields.join(', ')}
      WHERE video_id = $${paramCount}
      RETURNING *;
    `;
    
    const result: QueryResult = await this.db.query(query, values);
    if (result.rows.length === 0) {
      throw new Error(`GeoRestriction not found for video ID: ${videoId}`);
    }
    
    return this.mapRowToGeoRestriction(result.rows[0]);
  }

  async delete(videoId: string): Promise<void> {
    const query = `
      DELETE FROM geo_restrictions WHERE video_id = $1;
    `;
    
    await this.db.query(query, [videoId]);
  }

  async findAll(): Promise<GeoRestriction[]> {
    const query = `
      SELECT * FROM geo_restrictions ORDER BY created_at DESC;
    `;
    
    const result: QueryResult = await this.db.query(query);
    return result.rows.map(row => this.mapRowToGeoRestriction(row));
  }

  private mapRowToGeoRestriction(row: any): GeoRestriction {
    return {
      id: row.id,
      videoId: row.video_id,
      allowedRegions: row.allowed_regions ? JSON.parse(row.allowed_regions) : [],
      blockedRegions: row.blocked_regions ? JSON.parse(row.blocked_regions) : [],
      whitelistMode: row.whitelist_mode,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  // Data retention method
  async deleteRestrictionsOlderThan(cutoffDate: Date): Promise<number> {
    // Delete geo restrictions for videos that were created before the cutoff date
    // Note: In a real implementation, we would need to join with the videos table to check video creation dates
    const query = `
      DELETE FROM geo_restrictions 
      WHERE created_at < $1
    `;
    
    const result = await this.db.query(query, [cutoffDate]);
    return result.rowCount || 0;
  }
}