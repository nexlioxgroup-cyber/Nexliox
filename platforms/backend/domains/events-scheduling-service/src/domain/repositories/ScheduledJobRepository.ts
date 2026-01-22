import { ScheduledJob, JobStatus } from '../models/ScheduledJob';

export interface ScheduledJobRepository {
  findById(id: string): Promise<ScheduledJob | null>;
  findByIdempotencyToken(token: string): Promise<ScheduledJob | null>;
  findByStatus(status: JobStatus): Promise<ScheduledJob[]>;
  findByScheduledTimeBefore(time: Date): Promise<ScheduledJob[]>;
  create(job: Omit<ScheduledJob, 'id' | 'createdAt' | 'updatedAt'>): Promise<ScheduledJob>;
  update(id: string, job: Partial<ScheduledJob>): Promise<ScheduledJob>;
  delete(id: string): Promise<boolean>;
}