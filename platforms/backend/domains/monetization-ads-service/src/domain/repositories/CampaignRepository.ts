import { Campaign, CampaignStatus, CampaignType } from '../models/Campaign';

export interface CampaignRepository {
  create(campaign: Omit<Campaign, 'id' | 'createdAt' | 'updatedAt' | 'budgetSpent'>): Promise<Campaign>;
  findById(id: string): Promise<Campaign | null>;
  findByAdvertiserId(advertiserId: string): Promise<Campaign[]>;
  findByStatus(status: CampaignStatus): Promise<Campaign[]>;
  findByType(type: CampaignType): Promise<Campaign[]>;
  update(id: string, updates: Partial<Campaign>): Promise<Campaign>;
  delete(id: string): Promise<void>;
  updateBudgetSpent(id: string, amount: number): Promise<Campaign>;
}