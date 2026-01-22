import { ScheduledJob, JobStatus } from '../../domain/models/ScheduledJob';

export interface ScheduledJobService {
  getJob(id: string): Promise<ScheduledJob | null>;
  getJobByIdempotencyToken(token: string): Promise<ScheduledJob | null>;
  getJobsByStatus(status: JobStatus): Promise<ScheduledJob[]>;
  getJobsScheduledBefore(time: Date): Promise<ScheduledJob[]>;
  createJob(job: Omit<ScheduledJob, 'id' | 'createdAt' | 'updatedAt'>): Promise<ScheduledJob>;
  updateJob(id: string, job: Partial<ScheduledJob>): Promise<ScheduledJob>;
  deleteJob(id: string): Promise<boolean>;
  executeJob(id: string): Promise<ScheduledJob>;
  cancelJob(id: string): Promise<ScheduledJob>;
}