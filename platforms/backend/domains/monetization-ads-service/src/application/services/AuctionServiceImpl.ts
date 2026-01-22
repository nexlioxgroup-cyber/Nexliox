import { BidRequest, Bid, AuctionResult } from '../../domain/models/Auction';
import { AuctionRepository } from '../../domain/repositories/AuctionRepository';
import { AuctionService } from './AuctionService';
import { metrics } from '@opentelemetry/api';

// Get a meter for our service
const meter = metrics.getMeter('monetization-ads-service');

// Create metrics
const auctionLatencyHistogram = meter.createHistogram('auction_determine_winner_latency', {
  description: 'Latency of auction winner determination in milliseconds',
  unit: 'ms'
});

const auctionErrorCounter = meter.createCounter('auction_errors_total', {
  description: 'Total number of auction errors'
});

const bidsSubmittedCounter = meter.createCounter('bids_submitted_total', {
  description: 'Total number of bids submitted'
});

const auctionsCompletedCounter = meter.createCounter('auctions_completed_total', {
  description: 'Total number of auctions completed'
});

// Simple in-memory cache with TTL
class SimpleCache<T> {
  private cache: Map<string, { value: T; expiry: number }> = new Map();
  private defaultTtl: number;

  constructor(defaultTtl: number = 5000) { // 5 seconds default TTL
    this.defaultTtl = defaultTtl;
  }

  set(key: string, value: T, ttl?: number): void {
    const expiry = Date.now() + (ttl || this.defaultTtl);
    this.cache.set(key, { value, expiry });
  }

  get(key: string): T | null {
    const item = this.cache.get(key);
    if (!item) return null;
    
    if (Date.now() > item.expiry) {
      this.cache.delete(key);
      return null;
    }
    
    return item.value;
  }

  clear(): void {
    this.cache.clear();
  }
}

export class AuctionServiceImpl implements AuctionService {
  private cache: SimpleCache<any>;

  constructor(private auctionRepository: AuctionRepository) {
    this.cache = new SimpleCache(5000); // 5 second cache
  }

  async processBidRequest(
    userId: string,
    context: any,
    targeting: any
  ): Promise<BidRequest> {
    // In a real implementation, we would generate a unique auction ID
    const auctionId = this.generateAuctionId();
    
    const bidRequestData = {
      auctionId,
      userId,
      context,
      targeting
    };

    return this.auctionRepository.createBidRequest(bidRequestData);
  }

  async submitBid(
    auctionId: string,
    campaignId: string,
    creativeId: string,
    bidderId: string,
    amount: number,
    currency: string
  ): Promise<Bid> {
    const startTime = Date.now();
    
    try {
      const bidData = {
        auctionId,
        campaignId,
        creativeId,
        bidderId,
        amount,
        currency
      };

      // Clear cache for this auction since we're adding a new bid
      this.cache.clear();

      const result = await this.auctionRepository.createBid(bidData);
      
      // Record successful bid submission
      bidsSubmittedCounter.add(1, { 
        auction_id: auctionId,
        campaign_id: campaignId,
        currency: currency
      });
      
      return result;
    } catch (error) {
      // Record error
      auctionErrorCounter.add(1, { 
        operation: 'submit_bid',
        auction_id: auctionId
      });
      
      throw error;
    } finally {
      // Record latency
      const latency = Date.now() - startTime;
      auctionLatencyHistogram.record(latency, { operation: 'submit_bid' });
    }
  }

  async determineAuctionWinner(auctionId: string): Promise<AuctionResult> {
    const startTime = Date.now();
    
    try {
      // Check cache first
      const cacheKey = `auction_winner_${auctionId}`;
      const cachedResult = this.cache.get(cacheKey);
      if (cachedResult) {
        // Record cache hit
        auctionLatencyHistogram.record(Date.now() - startTime, { 
          operation: 'determine_auction_winner',
          cache_hit: 'true'
        });
        return cachedResult;
      }

      const bids = await this.auctionRepository.findBidsByAuctionId(auctionId);
      
      if (bids.length === 0) {
        auctionErrorCounter.add(1, { 
          operation: 'determine_auction_winner',
          error_type: 'no_bids',
          auction_id: auctionId
        });
        throw new Error('No bids found for auction');
      }

      // Sort bids by amount in descending order
      const sortedBids = [...bids].sort((a, b) => b.amount - a.amount);
      
      // Winner is the highest bidder
      const winningBid = sortedBids[0];
      
      // In second-price auction, winner pays second-highest bid amount (or minimum increment)
      let revenue = winningBid.amount; // Default to first price if only one bid
      if (sortedBids.length > 1) {
        // Pay second-highest bid amount plus a small increment to ensure winner still wins
        const secondHighestBid = sortedBids[1];
        const minimumIncrement = 0.01; // Minimum increment to ensure winner still wins
        revenue = Math.min(winningBid.amount, secondHighestBid.amount + minimumIncrement);
      }

      const auctionResultData = {
        auctionId,
        winningBidId: winningBid.id,
        winningBidAmount: winningBid.amount,
        impressions: 0,
        clicks: 0,
        conversions: 0,
        revenue
      };

      const result = await this.auctionRepository.createAuctionResult(auctionResultData);
      
      // Cache the result for future requests
      this.cache.set(cacheKey, result, 10000); // Cache for 10 seconds
      
      // Record successful auction completion
      auctionsCompletedCounter.add(1, { 
        auction_id: auctionId,
        winning_bidder_id: winningBid.bidderId,
        winning_amount: winningBid.amount,
        revenue: revenue
      });
      
      return result;
    } catch (error) {
      // Record error
      auctionErrorCounter.add(1, { 
        operation: 'determine_auction_winner',
        auction_id: auctionId
      });
      
      throw error;
    } finally {
      // Record latency
      const latency = Date.now() - startTime;
      auctionLatencyHistogram.record(latency, { 
        operation: 'determine_auction_winner',
        cache_hit: 'false'
      });
    }
  }

  async getBidRequestById(id: string): Promise<BidRequest | null> {
    // Check cache first
    const cacheKey = `bid_request_${id}`;
    const cachedResult = this.cache.get(cacheKey);
    if (cachedResult) {
      return cachedResult;
    }

    const result = await this.auctionRepository.findBidRequestById(id);
    
    // Cache the result
    if (result) {
      this.cache.set(cacheKey, result, 5000); // Cache for 5 seconds
    }

    return result;
  }

  async getBidById(id: string): Promise<Bid | null> {
    // Check cache first
    const cacheKey = `bid_${id}`;
    const cachedResult = this.cache.get(cacheKey);
    if (cachedResult) {
      return cachedResult;
    }

    const result = await this.auctionRepository.findBidById(id);
    
    // Cache the result
    if (result) {
      this.cache.set(cacheKey, result, 5000); // Cache for 5 seconds
    }

    return result;
  }

  async getAuctionResultById(id: string): Promise<AuctionResult | null> {
    // Check cache first
    const cacheKey = `auction_result_${id}`;
    const cachedResult = this.cache.get(cacheKey);
    if (cachedResult) {
      return cachedResult;
    }

    const result = await this.auctionRepository.findAuctionResultById(id);
    
    // Cache the result
    if (result) {
      this.cache.set(cacheKey, result, 10000); // Cache for 10 seconds
    }

    return result;
  }

  async getBidsByAuctionId(auctionId: string): Promise<Bid[]> {
    // Check cache first
    const cacheKey = `bids_${auctionId}`;
    const cachedResult = this.cache.get(cacheKey);
    if (cachedResult) {
      return cachedResult;
    }

    const result = await this.auctionRepository.findBidsByAuctionId(auctionId);
    
    // Cache the result
    this.cache.set(cacheKey, result, 3000); // Cache for 3 seconds

    return result;
  }

  private generateAuctionId(): string {
    // In a real implementation, this would generate a unique ID
    return 'auction_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }
}