import { Pool } from 'pg';
import { AssetJobRepository } from '../../domain/repositories';
import { AssetJob, JobStatus, JobType } from '../../domain/models';

export class AssetJobRepositoryImpl implements AssetJobRepository {
  constructor(private dbPool: Pool) {}

  async create(job: Omit<AssetJob, 'id' | 'createdAt' | 'updatedAt'>): Promise<AssetJob> {
    const query = `
      INSERT INTO asset_jobs (job_type, status, worker_id, job_data, result)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    
    const values = [
      job.jobType,
      job.status,
      job.workerId,
      job.jobData ? JSON.stringify(job.jobData) : null,
      job.result ? JSON.stringify(job.result) : null
    ];
    
    const result = await this.dbPool.query(query, values);
    return this.mapRowToAssetJob(result.rows[0]);
  }

  async findById(id: string): Promise<AssetJob | null> {
    const query = 'SELECT * FROM asset_jobs WHERE id = $1';
    const result = await this.dbPool.query(query, [id]);
    return result.rows.length > 0 ? this.mapRowToAssetJob(result.rows[0]) : null;
  }

  async findByStatus(status: string): Promise<AssetJob[]> {
    const query = 'SELECT * FROM asset_jobs WHERE status = $1 ORDER BY created_at ASC';
    const result = await this.dbPool.query(query, [status]);
    return result.rows.map(row => this.mapRowToAssetJob(row));
  }

  async update(job: AssetJob): Promise<AssetJob> {
    const fields = [];
    const values = [];
    let index = 1;

    if (job.jobType !== undefined) {
      fields.push(`job_type = $${index++}`);
      values.push(job.jobType);
    }
    
    if (job.status !== undefined) {
      fields.push(`status = $${index++}`);
      values.push(job.status);
    }
    
    if (job.workerId !== undefined) {
      fields.push(`worker_id = $${index++}`);
      values.push(job.workerId);
    }
    
    if (job.jobData !== undefined) {
      fields.push(`job_data = $${index++}`);
      values.push(job.jobData ? JSON.stringify(job.jobData) : null);
    }
    
    if (job.result !== undefined) {
      fields.push(`result = $${index++}`);
      values.push(job.result ? JSON.stringify(job.result) : null);
    }
    
    // Always update the updated_at timestamp
    fields.push(`updated_at = NOW()`);
    
    values.push(job.id); // For the WHERE clause
    
    const query = `
      UPDATE asset_jobs 
      SET ${fields.join(', ')}
      WHERE id = $${index}
      RETURNING *
    `;
    
    const result = await this.dbPool.query(query, values);
    return this.mapRowToAssetJob(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const query = 'DELETE FROM asset_jobs WHERE id = $1';
    await this.dbPool.query(query, [id]);
  }

  private mapRowToAssetJob(row: any): AssetJob {
    return {
      id: row.id,
      jobType: row.job_type as JobType,
      status: row.status as JobStatus,
      workerId: row.worker_id,
      jobData: row.job_data ? JSON.parse(row.job_data) : undefined,
      result: row.result ? JSON.parse(row.result) : undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at || row.created_at
    };
  }
}