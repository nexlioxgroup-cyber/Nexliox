import { Asset } from '../models';

export interface AssetRepository {
  create(asset: Asset): Promise<Asset>;
  findById(id: string): Promise<Asset | null>;
  update(asset: Asset): Promise<Asset>;
  delete(id: string): Promise<void>;
}