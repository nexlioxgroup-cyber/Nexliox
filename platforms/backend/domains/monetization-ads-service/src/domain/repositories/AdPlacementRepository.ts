import { AdPlacement, PlacementType } from '../models/AdPlacement';

export interface AdPlacementRepository {
  create(placement: Omit<AdPlacement, 'id' | 'createdAt' | 'updatedAt'>): Promise<AdPlacement>;
  findById(id: string): Promise<AdPlacement | null>;
  findByType(type: PlacementType): Promise<AdPlacement[]>;
  findByCreatorId(creatorId: string): Promise<AdPlacement[]>;
  findAll(): Promise<AdPlacement[]>;
  update(id: string, updates: Partial<AdPlacement>): Promise<AdPlacement>;
  delete(id: string): Promise<void>;
}