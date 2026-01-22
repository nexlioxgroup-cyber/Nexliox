import { Campaign, CampaignStatus, CampaignType, BillingType, PacingStrategy } from '../../domain/models/Campaign';
import { CampaignRepository } from '../../domain/repositories/CampaignRepository';
import { CampaignService } from './CampaignService';

export class CampaignServiceImpl implements CampaignService {
  constructor(private campaignRepository: CampaignRepository) {}

  async createCampaign(
    advertiserId: string,
    name: string,
    type: CampaignType,
    budget: number,
    billingType: BillingType,
    bidAmount: number,
    startDate: Date,
    endDate: Date,
    targeting: any
  ): Promise<Campaign> {
    const campaignData: Omit<Campaign, 'id' | 'createdAt' | 'updatedAt' | 'budgetSpent'> = {
      advertiserId,
      name,
      type,
      status: CampaignStatus.DRAFT,
      budget,
      billingType,
      bidAmount,
      startDate,
      endDate,
      targeting,
      creatives: [],
      pacingStrategy: PacingStrategy.EVENLY
    };

    return this.campaignRepository.create(campaignData);
  }

  async getCampaignById(id: string): Promise<Campaign | null> {
    return this.campaignRepository.findById(id);
  }

  async getCampaignsByAdvertiserId(advertiserId: string): Promise<Campaign[]> {
    return this.campaignRepository.findByAdvertiserId(advertiserId);
  }

  async updateCampaign(id: string, updates: Partial<Campaign>): Promise<Campaign> {
    return this.campaignRepository.update(id, updates);
  }

  async deleteCampaign(id: string): Promise<void> {
    return this.campaignRepository.delete(id);
  }

  async pauseCampaign(id: string): Promise<Campaign> {
    return this.campaignRepository.update(id, { status: CampaignStatus.PAUSED });
  }

  async activateCampaign(id: string): Promise<Campaign> {
    return this.campaignRepository.update(id, { status: CampaignStatus.ACTIVE });
  }

  async updateCampaignBudget(id: string, amount: number): Promise<Campaign> {
    return this.campaignRepository.updateBudgetSpent(id, amount);
  }

  async getActiveCampaigns(): Promise<Campaign[]> {
    return this.campaignRepository.findByStatus(CampaignStatus.ACTIVE);
  }
}