import { BidRequest, Bid, AuctionResult } from '../models/Auction';

export interface AuctionRepository {
  createBidRequest(bidRequest: Omit<BidRequest, 'id' | 'timestamp'>): Promise<BidRequest>;
  createBid(bid: Omit<Bid, 'id' | 'timestamp'>): Promise<Bid>;
  createAuctionResult(auctionResult: Omit<AuctionResult, 'id' | 'timestamp'>): Promise<AuctionResult>;
  findBidRequestById(id: string): Promise<BidRequest | null>;
  findBidById(id: string): Promise<Bid | null>;
  findAuctionResultById(id: string): Promise<AuctionResult | null>;
  findBidsByAuctionId(auctionId: string): Promise<Bid[]>;
  findWinningBidByAuctionId(auctionId: string): Promise<Bid | null>;
}