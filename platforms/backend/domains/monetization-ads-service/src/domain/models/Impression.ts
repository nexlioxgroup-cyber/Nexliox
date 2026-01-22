export interface Impression {
  id: string;
  auctionId: string;
  campaignId: string;
  creativeId: string;
  userId: string;
  adPlacementId: string;
  timestamp: Date;
  viewabilityScore: number; // 0.0 to 1.0
  timeInView: number; // seconds
  viewportWidth: number;
  viewportHeight: number;
  screenWidth: number;
  screenHeight: number;
  context: {
    pageUrl: string;
    referrer: string;
    userAgent: string;
    ipAddress: string;
  };
  metadata: any; // Additional tracking data
}