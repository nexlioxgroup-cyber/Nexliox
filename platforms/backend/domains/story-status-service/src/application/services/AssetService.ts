import { Asset } from '../../domain/models';

export interface AssetService {
  createAsset(asset: Omit<Asset, 'id' | 'createdAt'>): Promise<Asset>;
  getAssetById(id: string): Promise<Asset | null>;
  updateAsset(asset: Asset): Promise<Asset>;
  deleteAsset(id: string): Promise<void>;
}