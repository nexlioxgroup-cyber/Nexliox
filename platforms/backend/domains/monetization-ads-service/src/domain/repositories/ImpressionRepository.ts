import { Impression } from '../models/Impression';

export interface ImpressionRepository {
  create(impression: Omit<Impression, 'id' | 'timestamp'>): Promise<Impression>;
  findById(id: string): Promise<Impression | null>;
  findByAuctionId(auctionId: string): Promise<Impression[]>;
  findByCampaignId(campaignId: string): Promise<Impression[]>;
  findByCreativeId(creativeId: string): Promise<Impression[]>;
  findByUserId(userId: string): Promise<Impression[]>;
  delete(id: string): Promise<void>;
  getImpressionsCount(since: Date): Promise<number>;
}