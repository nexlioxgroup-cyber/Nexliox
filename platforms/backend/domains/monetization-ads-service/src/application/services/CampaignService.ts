import { Campaign, CampaignStatus, CampaignType, BillingType } from '../../domain/models/Campaign';

export interface CampaignService {
  createCampaign(
    advertiserId: string,
    name: string,
    type: CampaignType,
    budget: number,
    billingType: BillingType,
    bidAmount: number,
    startDate: Date,
    endDate: Date,
    targeting: any
  ): Promise<Campaign>;
  
  getCampaignById(id: string): Promise<Campaign | null>;
  getCampaignsByAdvertiserId(advertiserId: string): Promise<Campaign[]>;
  updateCampaign(id: string, updates: Partial<Campaign>): Promise<Campaign>;
  deleteCampaign(id: string): Promise<void>;
  pauseCampaign(id: string): Promise<Campaign>;
  activateCampaign(id: string): Promise<Campaign>;
  updateCampaignBudget(id: string, amount: number): Promise<Campaign>;
  getActiveCampaigns(): Promise<Campaign[]>;
}