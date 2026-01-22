import { Pool, QueryResult } from 'pg';
import { CopyrightDispute } from '../../domain/models/CopyrightDispute';
import { CopyrightDisputeRepository } from '../../domain/repositories/CopyrightDisputeRepository';

export class PostgresCopyrightDisputeRepository implements CopyrightDisputeRepository {
  private db: Pool;

  constructor(db: Pool) {
    this.db = db;
  }

  async create(dispute: Omit<CopyrightDispute, 'id' | 'createdAt' | 'updatedAt'>): Promise<CopyrightDispute> {
    const query = `
      INSERT INTO copyright_disputes (
        match_id, video_id, filer_user_id, reason, description, status, evidence_urls, created_at, updated_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
      RETURNING *;
    `;
    
    const values = [
      dispute.matchId,
      dispute.videoId,
      dispute.filerUserId,
      dispute.reason,
      dispute.description,
      dispute.status,
      JSON.stringify(dispute.evidenceUrls)
    ];
    
    const result: QueryResult = await this.db.query(query, values);
    return this.mapRowToCopyrightDispute(result.rows[0]);
  }

  async findById(id: string): Promise<CopyrightDispute | null> {
    const query = `
      SELECT * FROM copyright_disputes WHERE id = $1;
    `;
    
    const result: QueryResult = await this.db.query(query, [id]);
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapRowToCopyrightDispute(result.rows[0]);
  }

  async findByMatchId(matchId: string): Promise<CopyrightDispute[]> {
    const query = `
      SELECT * FROM copyright_disputes WHERE match_id = $1 ORDER BY created_at DESC;
    `;
    
    const result: QueryResult = await this.db.query(query, [matchId]);
    return result.rows.map(row => this.mapRowToCopyrightDispute(row));
  }

  async findByVideoId(videoId: string): Promise<CopyrightDispute[]> {
    const query = `
      SELECT * FROM copyright_disputes WHERE video_id = $1 ORDER BY created_at DESC;
    `;
    
    const result: QueryResult = await this.db.query(query, [videoId]);
    return result.rows.map(row => this.mapRowToCopyrightDispute(row));
  }

  async findByStatus(status: CopyrightDispute['status']): Promise<CopyrightDispute[]> {
    const query = `
      SELECT * FROM copyright_disputes WHERE status = $1 ORDER BY created_at DESC;
    `;
    
    const result: QueryResult = await this.db.query(query, [status]);
    return result.rows.map(row => this.mapRowToCopyrightDispute(row));
  }

  async findPendingDisputes(): Promise<CopyrightDispute[]> {
    const query = `
      SELECT * FROM copyright_disputes WHERE status = 'pending' ORDER BY created_at ASC;
    `;
    
    const result: QueryResult = await this.db.query(query);
    return result.rows.map(row => this.mapRowToCopyrightDispute(row));
  }

  async update(id: string, dispute: Partial<CopyrightDispute>): Promise<CopyrightDispute> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;
    
    if (dispute.matchId !== undefined) {
      fields.push(`match_id = $${paramCount}`);
      values.push(dispute.matchId);
      paramCount++;
    }
    
    if (dispute.videoId !== undefined) {
      fields.push(`video_id = $${paramCount}`);
      values.push(dispute.videoId);
      paramCount++;
    }
    
    if (dispute.filerUserId !== undefined) {
      fields.push(`filer_user_id = $${paramCount}`);
      values.push(dispute.filerUserId);
      paramCount++;
    }
    
    if (dispute.reason !== undefined) {
      fields.push(`reason = $${paramCount}`);
      values.push(dispute.reason);
      paramCount++;
    }
    
    if (dispute.description !== undefined) {
      fields.push(`description = $${paramCount}`);
      values.push(dispute.description);
      paramCount++;
    }
    
    if (dispute.status !== undefined) {
      fields.push(`status = $${paramCount}`);
      values.push(dispute.status);
      paramCount++;
    }
    
    if (dispute.resolution !== undefined) {
      fields.push(`resolution = $${paramCount}`);
      values.push(dispute.resolution);
      paramCount++;
    }
    
    if (dispute.evidenceUrls !== undefined) {
      fields.push(`evidence_urls = $${paramCount}`);
      values.push(JSON.stringify(dispute.evidenceUrls));
      paramCount++;
    }
    
    if (dispute.resolvedAt !== undefined) {
      fields.push(`resolved_at = $${paramCount}`);
      values.push(dispute.resolvedAt);
      paramCount++;
    }
    
    fields.push(`updated_at = $${paramCount}`);
    values.push(new Date());
    paramCount++;
    
    values.push(id);
    
    const query = `
      UPDATE copyright_disputes 
      SET ${fields.join(', ')}
      WHERE id = $${paramCount}
      RETURNING *;
    `;
    
    const result: QueryResult = await this.db.query(query, values);
    if (result.rows.length === 0) {
      throw new Error(`CopyrightDispute not found with ID: ${id}`);
    }
    
    return this.mapRowToCopyrightDispute(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const query = `
      DELETE FROM copyright_disputes WHERE id = $1;
    `;
    
    await this.db.query(query, [id]);
  }

  async findAll(): Promise<CopyrightDispute[]> {
    const query = `
      SELECT * FROM copyright_disputes ORDER BY created_at DESC;
    `;
    
    const result: QueryResult = await this.db.query(query);
    return result.rows.map(row => this.mapRowToCopyrightDispute(row));
  }

  private mapRowToCopyrightDispute(row: any): CopyrightDispute {
    return {
      id: row.id,
      matchId: row.match_id,
      videoId: row.video_id,
      filerUserId: row.filer_user_id,
      reason: row.reason,
      description: row.description,
      status: row.status,
      resolution: row.resolution,
      evidenceUrls: row.evidence_urls ? JSON.parse(row.evidence_urls) : [],
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      resolvedAt: row.resolved_at
    };
  }

  // Data retention method
  async deleteDisputesOlderThan(cutoffDate: Date): Promise<number> {
    // Delete copyright disputes that were resolved before the cutoff date
    const query = `
      DELETE FROM copyright_disputes 
      WHERE status IN ('resolved', 'dismissed') 
      AND resolved_at < $1
    `;
    
    const result = await this.db.query(query, [cutoffDate]);
    return result.rowCount || 0;
  }
}
