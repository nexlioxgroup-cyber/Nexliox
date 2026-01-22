import { Pool } from 'pg';
import { CopyrightMatchRepository } from '../../domain/repositories/CopyrightMatchRepository';
import { CopyrightMatch } from '../../domain/models/CopyrightMatch';

export class PostgresCopyrightMatchRepository implements CopyrightMatchRepository {
  constructor(private dbPool: Pool) {}

  async create(match: CopyrightMatch): Promise<CopyrightMatch> {
    const query = `
      INSERT INTO copyright_matches (id, video_id, reference_id, match_score, policy, status, start_time, end_time, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *;
    `;
    
    const values = [
      match.id,
      match.videoId,
      match.referenceId,
      match.matchScore,
      JSON.stringify(match.policy),
      match.status,
      match.startTime,
      match.endTime,
      match.createdAt,
      match.updatedAt
    ];
    
    const result = await this.dbPool.query(query, values);
    return this.mapRowToCopyrightMatch(result.rows[0]);
  }

  async findById(id: string): Promise<CopyrightMatch | null> {
    const query = 'SELECT * FROM copyright_matches WHERE id = $1';
    const result = await this.dbPool.query(query, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapRowToCopyrightMatch(result.rows[0]);
  }

  async findByVideoId(videoId: string): Promise<CopyrightMatch[]> {
    const query = 'SELECT * FROM copyright_matches WHERE video_id = $1 ORDER BY created_at DESC';
    const result = await this.dbPool.query(query, [videoId]);
    
    return result.rows.map(row => this.mapRowToCopyrightMatch(row));
  }

  async update(id: string, match: Partial<CopyrightMatch>): Promise<CopyrightMatch> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;
    
    if (match.videoId !== undefined) {
      fields.push(`video_id = $${paramCount}`);
      values.push(match.videoId);
      paramCount++;
    }
    
    if (match.referenceId !== undefined) {
      fields.push(`reference_id = $${paramCount}`);
      values.push(match.referenceId);
      paramCount++;
    }
    
    if (match.matchScore !== undefined) {
      fields.push(`match_score = $${paramCount}`);
      values.push(match.matchScore);
      paramCount++;
    }
    
    if (match.policy !== undefined) {
      fields.push(`policy = $${paramCount}`);
      values.push(JSON.stringify(match.policy));
      paramCount++;
    }
    
    if (match.status !== undefined) {
      fields.push(`status = $${paramCount}`);
      values.push(match.status);
      paramCount++;
    }
    
    if (match.startTime !== undefined) {
      fields.push(`start_time = $${paramCount}`);
      values.push(match.startTime);
      paramCount++;
    }
    
    if (match.endTime !== undefined) {
      fields.push(`end_time = $${paramCount}`);
      values.push(match.endTime);
      paramCount++;
    }
    
    fields.push(`updated_at = $${paramCount}`);
    values.push(new Date());
    paramCount++;
    
    values.push(id);
    
    const query = `
      UPDATE copyright_matches 
      SET ${fields.join(', ')}
      WHERE id = $${paramCount}
      RETURNING *;
    `;
    
    const result = await this.dbPool.query(query, values);
    
    if (result.rows.length === 0) {
      throw new Error(`CopyrightMatch not found with ID: ${id}`);
    }
    
    return this.mapRowToCopyrightMatch(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const query = 'DELETE FROM copyright_matches WHERE id = $1';
    await this.dbPool.query(query, [id]);
  }

  private mapRowToCopyrightMatch(row: any): CopyrightMatch {
    return {
      id: row.id,
      videoId: row.video_id,
      referenceId: row.reference_id,
      matchScore: row.match_score,
      policy: row.policy,
      status: row.status,
      startTime: row.start_time,
      endTime: row.end_time,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  // Data retention method
  async deleteMatchesOlderThan(cutoffDate: Date): Promise<number> {
    // Delete copyright matches that were created before the cutoff date
    // Note: In a real implementation, we would need to check if the associated video still exists
    const query = `
      DELETE FROM copyright_matches 
      WHERE created_at < $1
    `;
    
    const result = await this.dbPool.query(query, [cutoffDate]);
    return result.rowCount || 0;
  }
}
