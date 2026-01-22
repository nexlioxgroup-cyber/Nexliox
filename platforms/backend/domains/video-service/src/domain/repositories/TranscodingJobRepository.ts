import { TranscodingJob } from '../models/TranscodingJob';

export interface TranscodingJobRepository {
  create(job: TranscodingJob): Promise<TranscodingJob>;
  findById(id: string): Promise<TranscodingJob | null>;
  findByVideoId(videoId: string): Promise<TranscodingJob[]>;
  update(id: string, updates: Partial<TranscodingJob>): Promise<TranscodingJob>;
  delete(id: string): Promise<void>;
  findPendingJobs(limit: number): Promise<TranscodingJob[]>;
  
  // Data retention methods
  deleteJobsOlderThan(cutoffDate: Date): Promise<number>;
}