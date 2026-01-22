import { Pool, QueryResult } from 'pg';
import { ScheduledJob, JobStatus } from '../../domain/models/ScheduledJob';
import { ScheduledJobRepository } from '../../domain/repositories/ScheduledJobRepository';

export class ScheduledJobRepositoryImpl implements ScheduledJobRepository {
  constructor(private db: Pool) {}

  async findById(id: string): Promise<ScheduledJob | null> {
    const query = `
      SELECT id, spec, idempotency_token, status, result, scheduled_at, executed_at, created_at, updated_at
      FROM scheduled_jobs 
      WHERE id = $1
    `;
    const result: QueryResult = await this.db.query(query, [id]);
    return result.rows.length > 0 ? this.mapRowToScheduledJob(result.rows[0]) : null;
  }

  async findByIdempotencyToken(token: string): Promise<ScheduledJob | null> {
    const query = `
      SELECT id, spec, idempotency_token, status, result, scheduled_at, executed_at, created_at, updated_at
      FROM scheduled_jobs 
      WHERE idempotency_token = $1
    `;
    const result: QueryResult = await this.db.query(query, [token]);
    return result.rows.length > 0 ? this.mapRowToScheduledJob(result.rows[0]) : null;
  }

  async findByStatus(status: JobStatus): Promise<ScheduledJob[]> {
    const query = `
      SELECT id, spec, idempotency_token, status, result, scheduled_at, executed_at, created_at, updated_at
      FROM scheduled_jobs 
      WHERE status = $1
      ORDER BY scheduled_at ASC
    `;
    const result: QueryResult = await this.db.query(query, [status]);
    return result.rows.map((row: any) => this.mapRowToScheduledJob(row));
  }

  async findByScheduledTimeBefore(time: Date): Promise<ScheduledJob[]> {
    const query = `
      SELECT id, spec, idempotency_token, status, result, scheduled_at, executed_at, created_at, updated_at
      FROM scheduled_jobs 
      WHERE scheduled_at <= $1 AND status = 'pending'
      ORDER BY scheduled_at ASC
    `;
    const result: QueryResult = await this.db.query(query, [time]);
    return result.rows.map((row: any) => this.mapRowToScheduledJob(row));
  }

  async create(job: Omit<ScheduledJob, 'id' | 'createdAt' | 'updatedAt'>): Promise<ScheduledJob> {
    const query = `
      INSERT INTO scheduled_jobs (spec, idempotency_token, status, result, scheduled_at, executed_at)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, spec, idempotency_token, status, result, scheduled_at, executed_at, created_at, updated_at
    `;
    const values = [
      JSON.stringify(job.spec),
      job.idempotencyToken,
      job.status,
      job.result ? JSON.stringify(job.result) : null,
      job.scheduledAt,
      job.executedAt || null  // Convert undefined to null
    ];
    
    const result: QueryResult = await this.db.query(query, values);
    return this.mapRowToScheduledJob(result.rows[0]);
  }

  async update(id: string, job: Partial<ScheduledJob>): Promise<ScheduledJob> {
    const fields: string[] = [];
    const values: any[] = [];
    let index = 1;

    if (job.spec !== undefined) {
      fields.push(`spec = $${index++}`);
      values.push(JSON.stringify(job.spec));
    }
    if (job.idempotencyToken !== undefined) {
      fields.push(`idempotency_token = $${index++}`);
      values.push(job.idempotencyToken);
    }
    if (job.status !== undefined) {
      fields.push(`status = $${index++}`);
      values.push(job.status);
    }
    if (job.result !== undefined) {
      fields.push(`result = $${index++}`);
      values.push(job.result ? JSON.stringify(job.result) : null);
    }
    if (job.scheduledAt !== undefined) {
      fields.push(`scheduled_at = $${index++}`);
      values.push(job.scheduledAt);
    }
    if (job.executedAt !== undefined) {
      fields.push(`executed_at = $${index++}`);
      values.push(job.executedAt);
    }

    if (fields.length === 0) {
      throw new Error('No fields to update');
    }

    values.push(id);
    const query = `
      UPDATE scheduled_jobs 
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${index}
      RETURNING id, spec, idempotency_token, status, result, scheduled_at, executed_at, created_at, updated_at
    `;

    const result: QueryResult = await this.db.query(query, values);
    if (result.rows.length === 0) {
      throw new Error('Scheduled job not found');
    }
    return this.mapRowToScheduledJob(result.rows[0]);
  }

  async delete(id: string): Promise<boolean> {
    const query = 'DELETE FROM scheduled_jobs WHERE id = $1';
    const result: QueryResult = await this.db.query(query, [id]);
    return result.rowCount! > 0;
  }

  private mapRowToScheduledJob(row: any): ScheduledJob {
    return {
      id: row.id,
      spec: row.spec,
      idempotencyToken: row.idempotency_token,
      status: row.status as JobStatus,
      result: row.result,
      scheduledAt: row.scheduled_at,
      executedAt: row.executed_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }
}