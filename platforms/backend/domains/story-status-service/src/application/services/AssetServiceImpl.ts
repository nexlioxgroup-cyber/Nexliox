import { AssetService } from './AssetService';
import { Asset } from '../../domain/models';
import { AssetRepository } from '../../domain/repositories';

export class AssetServiceImpl implements AssetService {
  constructor(
    private assetRepository: AssetRepository
  ) {}

  async createAsset(assetData: Omit<Asset, 'id' | 'createdAt'>): Promise<Asset> {
    // Validate inputs
    if (!assetData.storageRef || typeof assetData.storageRef !== 'string') {
      throw new Error('Storage reference is required');
    }
    
    // Create a complete asset object with required fields
    const asset: Asset = {
      ...assetData,
      id: 'generated-id', // In a real implementation, this would be generated
      createdAt: new Date()
    };
    
    return await this.assetRepository.create(asset);
  }

  async getAssetById(id: string): Promise<Asset | null> {
    if (!id) {
      throw new Error('Asset ID is required');
    }
    
    return await this.assetRepository.findById(id);
  }

  async updateAsset(asset: Asset): Promise<Asset> {
    if (!asset.id) {
      throw new Error('Asset ID is required');
    }
    
    return await this.assetRepository.update(asset);
  }

  async deleteAsset(id: string): Promise<void> {
    if (!id) {
      throw new Error('Asset ID is required');
    }
    
    await this.assetRepository.delete(id);
  }
}