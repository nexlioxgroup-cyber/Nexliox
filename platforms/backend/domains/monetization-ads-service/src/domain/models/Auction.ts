export interface BidRequest {
  id: string;
  auctionId: string;
  userId: string;
  context: {
    pageUrl: string;
    referrer: string;
    userAgent: string;
    ipAddress: string;
  };
  targeting: any; // JSON object with user/device targeting data
  timestamp: Date;
}

export interface Bid {
  id: string;
  auctionId: string;
  campaignId: string;
  creativeId: string;
  bidderId: string;
  amount: number;
  currency: string;
  timestamp: Date;
}

export interface AuctionResult {
  id: string;
  auctionId: string;
  winningBidId: string;
  winningBidAmount: number;
  impressions: number;
  clicks: number;
  conversions: number;
  revenue: number;
  timestamp: Date;
}