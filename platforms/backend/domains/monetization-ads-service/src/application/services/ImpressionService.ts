import { Impression } from '../../domain/models/Impression';

export interface ImpressionService {
  trackImpression(
    auctionId: string,
    campaignId: string,
    creativeId: string,
    userId: string,
    adPlacementId: string,
    viewabilityScore: number,
    timeInView: number,
    viewportWidth: number,
    viewportHeight: number,
    screenWidth: number,
    screenHeight: number,
    context: {
      pageUrl: string;
      referrer: string;
      userAgent: string;
      ipAddress: string;
    },
    metadata?: any
  ): Promise<Impression>;

  getImpressionById(id: string): Promise<Impression | null>;
  getImpressionsByAuctionId(auctionId: string): Promise<Impression[]>;
  getImpressionsByCampaignId(campaignId: string): Promise<Impression[]>;
  getImpressionsByCreativeId(creativeId: string): Promise<Impression[]>;
  deleteImpression(id: string): Promise<void>;
  getImpressionsCount(since: Date): Promise<number>;
}