import { Asset, AssetJob } from "../models/Draft";

export interface AssetRepository {
  createAsset(asset: Omit<Asset, "id" | "createdAt">): Promise<Asset>;
  findAssetById(id: string): Promise<Asset | null>;
  updateAsset(
    id: string,
    updates: Partial<Omit<Asset, "id" | "createdAt">>,
  ): Promise<Asset>;
  deleteAsset(id: string): Promise<boolean>;

  createAssetJob(
    job: Omit<AssetJob, "id" | "createdAt" | "updatedAt">,
  ): Promise<AssetJob>;
  findAssetJobById(id: string): Promise<AssetJob | null>;
  findPendingJobs(): Promise<AssetJob[]>;
  updateAssetJob(
    id: string,
    updates: Partial<Omit<AssetJob, "id" | "createdAt">>,
  ): Promise<AssetJob>;
  deleteAssetJob(id: string): Promise<boolean>;
}
