import { AdPlacement } from '../../domain/models/AdPlacement';

export interface CreatorOptInService {
  // Opt-in a creator for a specific ad placement
  optInCreator(creatorId: string, adPlacementId: string): Promise<AdPlacement>;
  
  // Opt-out a creator from a specific ad placement
  optOutCreator(creatorId: string, adPlacementId: string): Promise<AdPlacement>;
  
  // Check if a creator has opted in for a specific ad placement
  isCreatorOptedIn(creatorId: string, adPlacementId: string): Promise<boolean>;
  
  // Get all ad placements a creator has opted into
  getCreatorOptIns(creatorId: string): Promise<AdPlacement[]>;
  
  // Set revenue split percentage for a creator on a specific placement
  setRevenueSplit(creatorId: string, adPlacementId: string, revenueSplit: number): Promise<AdPlacement>;
  
  // Get revenue split percentage for a creator on a specific placement
  getRevenueSplit(creatorId: string, adPlacementId: string): Promise<number>;
}