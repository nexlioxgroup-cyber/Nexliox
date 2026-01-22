import { AdPlacement, PlacementType } from '../../domain/models/AdPlacement';

export interface AdPlacementService {
  createPlacement(
    name: string,
    type: PlacementType,
    width: number,
    height: number,
    minCpm: number,
    floorPrice: number
  ): Promise<AdPlacement>;
  
  getPlacementById(id: string): Promise<AdPlacement | null>;
  getAllPlacements(): Promise<AdPlacement[]>;
  updatePlacement(id: string, updates: Partial<AdPlacement>): Promise<AdPlacement>;
  deletePlacement(id: string): Promise<void>;
}