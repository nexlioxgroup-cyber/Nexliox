import { AssetJob } from '../models';

export interface AssetJobRepository {
  create(job: AssetJob): Promise<AssetJob>;
  findById(id: string): Promise<AssetJob | null>;
  findByStatus(status: string): Promise<AssetJob[]>;
  update(job: AssetJob): Promise<AssetJob>;
  delete(id: string): Promise<void>;
}