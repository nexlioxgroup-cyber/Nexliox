import { AssetJob } from '../../domain/models';

export interface AssetJobService {
  createJob(job: Omit<AssetJob, 'id' | 'createdAt'>): Promise<AssetJob>;
  getJobById(id: string): Promise<AssetJob | null>;
  getJobsByStatus(status: string): Promise<AssetJob[]>;
  updateJob(job: AssetJob): Promise<AssetJob>;
  deleteJob(id: string): Promise<void>;
  startJob(id: string): Promise<AssetJob>;
  completeJob(id: string): Promise<AssetJob>;
  failJob(id: string): Promise<AssetJob>;
}