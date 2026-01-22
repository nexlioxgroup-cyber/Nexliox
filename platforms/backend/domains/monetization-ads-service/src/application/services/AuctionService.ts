import { BidRequest, Bid, AuctionResult } from '../../domain/models/Auction';

export interface AuctionService {
  processBidRequest(
    userId: string,
    context: any,
    targeting: any
  ): Promise<BidRequest>;
  
  submitBid(
    auctionId: string,
    campaignId: string,
    creativeId: string,
    bidderId: string,
    amount: number,
    currency: string
  ): Promise<Bid>;
  
  determineAuctionWinner(auctionId: string): Promise<AuctionResult>;
  getBidRequestById(id: string): Promise<BidRequest | null>;
  getBidById(id: string): Promise<Bid | null>;
  getAuctionResultById(id: string): Promise<AuctionResult | null>;
  getBidsByAuctionId(auctionId: string): Promise<Bid[]>;
}