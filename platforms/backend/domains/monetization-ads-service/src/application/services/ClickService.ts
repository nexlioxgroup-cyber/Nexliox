import { Click } from '../../domain/models/Click';

export interface ClickService {
  trackClick(
    impressionId: string,
    auctionId: string,
    campaignId: string,
    creativeId: string,
    userId: string,
    adPlacementId: string,
    context: {
      pageUrl: string;
      referrer: string;
      userAgent: string;
      ipAddress: string;
    },
    coordinates: {
      x: number;
      y: number;
    },
    metadata?: any
  ): Promise<Click>;

  getClickById(id: string): Promise<Click | null>;
  getClicksByImpressionId(impressionId: string): Promise<Click[]>;
  getClicksByAuctionId(auctionId: string): Promise<Click[]>;
  getClicksByCampaignId(campaignId: string): Promise<Click[]>;
  getClicksByCreativeId(creativeId: string): Promise<Click[]>;
  deleteClick(id: string): Promise<void>;
  getClicksCount(since: Date): Promise<number>;
}