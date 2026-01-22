import { Pool } from 'pg';
import { TranscodingJobRepository } from '../../domain/repositories/TranscodingJobRepository';
import { TranscodingJob } from '../../domain/models/TranscodingJob';

export class PostgresTranscodingJobRepository implements TranscodingJobRepository {
  constructor(private dbPool: Pool) {}

  async create(job: TranscodingJob): Promise<TranscodingJob> {
    const query = `
      INSERT INTO transcoding_jobs (id, video_id, profile, status, assigned_worker, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *;
    `;
    
    const values = [
      job.id,
      job.videoId,
      job.profile,
      job.status,
      job.assignedWorker,
      job.createdAt,
      job.updatedAt
    ];
    
    const result = await this.dbPool.query(query, values);
    return this.mapRowToTranscodingJob(result.rows[0]);
  }

  async findById(id: string): Promise<TranscodingJob | null> {
    const query = 'SELECT * FROM transcoding_jobs WHERE id = $1';
    const result = await this.dbPool.query(query, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapRowToTranscodingJob(result.rows[0]);
  }

  async findByVideoId(videoId: string): Promise<TranscodingJob[]> {
    const query = 'SELECT * FROM transcoding_jobs WHERE video_id = $1 ORDER BY created_at DESC';
    const result = await this.dbPool.query(query, [videoId]);
    
    return result.rows.map(row => this.mapRowToTranscodingJob(row));
  }

  async update(id: string, updates: Partial<TranscodingJob>): Promise<TranscodingJob> {
    const fields: string[] = [];
    const values: any[] = [];
    let index = 1;
    
    if (updates.profile !== undefined) {
      fields.push(`profile = $${index++}`);
      values.push(updates.profile);
    }
    
    if (updates.status !== undefined) {
      fields.push(`status = $${index++}`);
      values.push(updates.status);
    }
    
    if (updates.assignedWorker !== undefined) {
      fields.push(`assigned_worker = $${index++}`);
      values.push(updates.assignedWorker);
    }
    
    fields.push(`updated_at = $${index++}`);
    values.push(new Date());
    
    values.push(id);
    
    const query = `UPDATE transcoding_jobs SET ${fields.join(', ')} WHERE id = $${index} RETURNING *`;
    const result = await this.dbPool.query(query, values);
    
    return this.mapRowToTranscodingJob(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const query = 'DELETE FROM transcoding_jobs WHERE id = $1';
    await this.dbPool.query(query, [id]);
  }

  async findPendingJobs(limit: number): Promise<TranscodingJob[]> {
    const query = 'SELECT * FROM transcoding_jobs WHERE status = $1 ORDER BY created_at ASC LIMIT $2';
    const result = await this.dbPool.query(query, ['pending', limit]);
    
    return result.rows.map(row => this.mapRowToTranscodingJob(row));
  }

  private mapRowToTranscodingJob(row: any): TranscodingJob {
    return {
      id: row.id,
      videoId: row.video_id,
      profile: row.profile,
      status: row.status,
      assignedWorker: row.assigned_worker,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  // Data retention method
  async deleteJobsOlderThan(cutoffDate: Date): Promise<number> {
    // Delete transcoding jobs that were created before the cutoff date and are completed or failed
    const query = `
      DELETE FROM transcoding_jobs 
      WHERE status IN ('completed', 'failed') 
      AND created_at < $1
    `;
    
    const result = await this.dbPool.query(query, [cutoffDate]);
    return result.rowCount || 0;
  }
}
