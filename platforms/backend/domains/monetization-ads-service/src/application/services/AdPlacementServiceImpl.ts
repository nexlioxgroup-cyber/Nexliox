import { AdPlacement, PlacementType } from '../../domain/models/AdPlacement';
import { AdPlacementRepository } from '../../domain/repositories/AdPlacementRepository';
import { AdPlacementService } from './AdPlacementService';

export class AdPlacementServiceImpl implements AdPlacementService {
  constructor(private adPlacementRepository: AdPlacementRepository) {}

  async createPlacement(
    name: string,
    type: PlacementType,
    width: number,
    height: number,
    minCpm: number,
    floorPrice: number
  ): Promise<AdPlacement> {
    const placementData: Omit<AdPlacement, 'id' | 'createdAt' | 'updatedAt'> = {
      name,
      type,
      width,
      height,
      minCpm,
      floorPrice,
      isOptInRequired: false
    };

    return this.adPlacementRepository.create(placementData);
  }

  async getPlacementById(id: string): Promise<AdPlacement | null> {
    return this.adPlacementRepository.findById(id);
  }

  async getAllPlacements(): Promise<AdPlacement[]> {
    return this.adPlacementRepository.findAll();
  }

  async updatePlacement(id: string, updates: Partial<AdPlacement>): Promise<AdPlacement> {
    return this.adPlacementRepository.update(id, updates);
  }

  async deletePlacement(id: string): Promise<void> {
    return this.adPlacementRepository.delete(id);
  }
}