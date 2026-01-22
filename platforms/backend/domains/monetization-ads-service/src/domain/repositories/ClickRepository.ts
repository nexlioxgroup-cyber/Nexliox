import { Click } from '../models/Click';

export interface ClickRepository {
  create(click: Omit<Click, 'id' | 'timestamp'>): Promise<Click>;
  findById(id: string): Promise<Click | null>;
  findByImpressionId(impressionId: string): Promise<Click[]>;
  findByAuctionId(auctionId: string): Promise<Click[]>;
  findByCampaignId(campaignId: string): Promise<Click[]>;
  findByCreativeId(creativeId: string): Promise<Click[]>;
  findByUserId(userId: string): Promise<Click[]>;
  delete(id: string): Promise<void>;
  getClicksCount(since: Date): Promise<number>;
}