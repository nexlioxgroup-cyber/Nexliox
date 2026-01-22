import { Pool } from 'pg';
import { BidRequest, Bid, AuctionResult } from '../../domain/models/Auction';
import { AuctionRepository } from '../../domain/repositories/AuctionRepository';

export class PostgreSQLAuctionRepository implements AuctionRepository {
  constructor(private dbPool: Pool) {}

  async createBidRequest(bidRequest: Omit<BidRequest, 'id' | 'timestamp'>): Promise<BidRequest> {
    const query = `
      INSERT INTO bid_requests (
        auction_id, user_id, context, targeting
      ) VALUES ($1, $2, $3, $4)
      RETURNING *
    `;
    
    const values = [
      bidRequest.auctionId,
      bidRequest.userId,
      JSON.stringify(bidRequest.context),
      JSON.stringify(bidRequest.targeting)
    ];
    
    const result = await this.dbPool.query(query, values);
    return result.rows[0];
  }

  async createBid(bid: Omit<Bid, 'id' | 'timestamp'>): Promise<Bid> {
    const query = `
      INSERT INTO bids (
        auction_id, campaign_id, creative_id, bidder_id, amount, currency
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    
    const values = [
      bid.auctionId,
      bid.campaignId,
      bid.creativeId,
      bid.bidderId,
      bid.amount,
      bid.currency
    ];
    
    const result = await this.dbPool.query(query, values);
    return result.rows[0];
  }

  async createAuctionResult(auctionResult: Omit<AuctionResult, 'id' | 'timestamp'>): Promise<AuctionResult> {
    const query = `
      INSERT INTO auction_results (
        auction_id, winning_bid_id, winning_bid_amount, impressions, clicks, conversions, revenue
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
    
    const values = [
      auctionResult.auctionId,
      auctionResult.winningBidId,
      auctionResult.winningBidAmount,
      auctionResult.impressions || 0,
      auctionResult.clicks || 0,
      auctionResult.conversions || 0,
      auctionResult.revenue || 0
    ];
    
    const result = await this.dbPool.query(query, values);
    return result.rows[0];
  }

  async findBidRequestById(id: string): Promise<BidRequest | null> {
    const query = 'SELECT * FROM bid_requests WHERE id = $1';
    const result = await this.dbPool.query(query, [id]);
    return result.rows.length ? result.rows[0] : null;
  }

  async findBidById(id: string): Promise<Bid | null> {
    const query = 'SELECT * FROM bids WHERE id = $1';
    const result = await this.dbPool.query(query, [id]);
    return result.rows.length ? result.rows[0] : null;
  }

  async findAuctionResultById(id: string): Promise<AuctionResult | null> {
    const query = 'SELECT * FROM auction_results WHERE id = $1';
    const result = await this.dbPool.query(query, [id]);
    return result.rows.length ? result.rows[0] : null;
  }

  async findBidsByAuctionId(auctionId: string): Promise<Bid[]> {
    const query = 'SELECT * FROM bids WHERE auction_id = $1 ORDER BY amount DESC';
    const result = await this.dbPool.query(query, [auctionId]);
    return result.rows;
  }

  async findWinningBidByAuctionId(auctionId: string): Promise<Bid | null> {
    const query = `
      SELECT b.* 
      FROM bids b
      JOIN auction_results ar ON b.id = ar.winning_bid_id
      WHERE ar.auction_id = $1
    `;
    const result = await this.dbPool.query(query, [auctionId]);
    return result.rows.length ? result.rows[0] : null;
  }
}