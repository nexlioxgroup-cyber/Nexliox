import { AdPlacement } from '../../domain/models/AdPlacement';
import { AdPlacementRepository } from '../../domain/repositories/AdPlacementRepository';
import { CreatorOptInService } from './CreatorOptInService';

export class CreatorOptInServiceImpl implements CreatorOptInService {
  constructor(private adPlacementRepository: AdPlacementRepository) {}

  async optInCreator(creatorId: string, adPlacementId: string): Promise<AdPlacement> {
    // Update the ad placement to include the creator ID and set opt-in flag
    return this.adPlacementRepository.update(adPlacementId, {
      creatorId,
      isOptInRequired: true
    });
  }

  async optOutCreator(creatorId: string, adPlacementId: string): Promise<AdPlacement> {
    // Update the ad placement to remove the creator ID
    return this.adPlacementRepository.update(adPlacementId, {
      creatorId: undefined,
      isOptInRequired: false
    });
  }

  async isCreatorOptedIn(creatorId: string, adPlacementId: string): Promise<boolean> {
    const adPlacement = await this.adPlacementRepository.findById(adPlacementId);
    return adPlacement?.creatorId === creatorId && adPlacement.isOptInRequired === true;
  }

  async getCreatorOptIns(creatorId: string): Promise<AdPlacement[]> {
    // Use the repository method to find placements by creator ID
    return this.adPlacementRepository.findByCreatorId(creatorId);
  }

  async setRevenueSplit(creatorId: string, adPlacementId: string, revenueSplit: number): Promise<AdPlacement> {
    // Validate revenue split is between 0 and 100
    if (revenueSplit < 0 || revenueSplit > 100) {
      throw new Error('Revenue split must be between 0 and 100');
    }
    
    // Update the ad placement with the revenue split percentage
    return this.adPlacementRepository.update(adPlacementId, {
      revenueSplit
    });
  }

  async getRevenueSplit(creatorId: string, adPlacementId: string): Promise<number> {
    const adPlacement = await this.adPlacementRepository.findById(adPlacementId);
    return adPlacement?.revenueSplit || 0;
  }
}