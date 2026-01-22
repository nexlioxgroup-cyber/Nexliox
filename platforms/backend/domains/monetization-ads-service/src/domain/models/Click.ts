export interface Click {
  id: string;
  impressionId: string;
  auctionId: string;
  campaignId: string;
  creativeId: string;
  userId: string;
  adPlacementId: string;
  timestamp: Date;
  context: {
    pageUrl: string;
    referrer: string;
    userAgent: string;
    ipAddress: string;
  };
  coordinates: {
    x: number;
    y: number;
  };
  metadata: any; // Additional tracking data
}