import { AuctionServiceImpl } from '../../../../src/application/services/AuctionServiceImpl';
import { AuctionRepository } from '../../../../src/domain/repositories/AuctionRepository';
import { BidRequest, Bid, AuctionResult } from '../../../../src/domain/models/Auction';

// Mock repository
const mockAuctionRepository: jest.Mocked<AuctionRepository> = {
  createBidRequest: jest.fn(),
  createBid: jest.fn(),
  createAuctionResult: jest.fn(),
  findBidRequestById: jest.fn(),
  findBidById: jest.fn(),
  findAuctionResultById: jest.fn(),
  findBidsByAuctionId: jest.fn(),
  findWinningBidByAuctionId: jest.fn()
};

describe('AuctionServiceImpl', () => {
  let auctionService: AuctionServiceImpl;

  beforeEach(() => {
    jest.clearAllMocks();
    auctionService = new AuctionServiceImpl(mockAuctionRepository);
  });

  describe('processBidRequest', () => {
    it('should create a bid request with generated auction ID', async () => {
      const mockBidRequest: BidRequest = {
        id: 'request-1',
        auctionId: 'auction-1',
        userId: 'user-1',
        context: {
          pageUrl: 'http://example.com',
          referrer: 'http://referrer.com',
          userAgent: 'Mozilla/5.0',
          ipAddress: '127.0.0.1'
        },
        targeting: {},
        timestamp: new Date()
      };

      mockAuctionRepository.createBidRequest.mockResolvedValue(mockBidRequest);

      const result = await auctionService.processBidRequest('user-1', {}, {});

      expect(result).toEqual(mockBidRequest);
      expect(mockAuctionRepository.createBidRequest).toHaveBeenCalledWith({
        auctionId: expect.any(String),
        userId: 'user-1',
        context: {},
        targeting: {}
      });
    });
  });

  describe('submitBid', () => {
    it('should create a bid with provided details', async () => {
      const mockBid: Bid = {
        id: 'bid-1',
        auctionId: 'auction-1',
        campaignId: 'campaign-1',
        creativeId: 'creative-1',
        bidderId: 'bidder-1',
        amount: 10.5,
        currency: 'USD',
        timestamp: new Date()
      };

      mockAuctionRepository.createBid.mockResolvedValue(mockBid);

      const result = await auctionService.submitBid(
        'auction-1',
        'campaign-1',
        'creative-1',
        'bidder-1',
        10.5,
        'USD'
      );

      expect(result).toEqual(mockBid);
      expect(mockAuctionRepository.createBid).toHaveBeenCalledWith({
        auctionId: 'auction-1',
        campaignId: 'campaign-1',
        creativeId: 'creative-1',
        bidderId: 'bidder-1',
        amount: 10.5,
        currency: 'USD'
      });
    });
  });

  describe('determineAuctionWinner', () => {
    it('should determine winner based on highest bid in second-price auction', async () => {
      const mockBids: Bid[] = [
        {
          id: 'bid-1',
          auctionId: 'auction-1',
          campaignId: 'campaign-1',
          creativeId: 'creative-1',
          bidderId: 'bidder-1',
          amount: 15.0,
          currency: 'USD',
          timestamp: new Date()
        },
        {
          id: 'bid-2',
          auctionId: 'auction-1',
          campaignId: 'campaign-2',
          creativeId: 'creative-2',
          bidderId: 'bidder-2',
          amount: 12.0,
          currency: 'USD',
          timestamp: new Date()
        },
        {
          id: 'bid-3',
          auctionId: 'auction-1',
          campaignId: 'campaign-3',
          creativeId: 'creative-3',
          bidderId: 'bidder-3',
          amount: 10.0,
          currency: 'USD',
          timestamp: new Date()
        }
      ];

      const mockAuctionResult: AuctionResult = {
        id: 'result-1',
        auctionId: 'auction-1',
        winningBidId: 'bid-1',
        winningBidAmount: 15.0,
        impressions: 0,
        clicks: 0,
        conversions: 0,
        revenue: 12.01, // Second highest bid (12.0) + minimum increment (0.01)
        timestamp: new Date()
      };

      mockAuctionRepository.findBidsByAuctionId.mockResolvedValue(mockBids);
      mockAuctionRepository.createAuctionResult.mockResolvedValue(mockAuctionResult);

      const result = await auctionService.determineAuctionWinner('auction-1');

      expect(result).toEqual(mockAuctionResult);
      expect(mockAuctionRepository.findBidsByAuctionId).toHaveBeenCalledWith('auction-1');
      expect(mockAuctionRepository.createAuctionResult).toHaveBeenCalledWith({
        auctionId: 'auction-1',
        winningBidId: 'bid-1',
        winningBidAmount: 15.0,
        impressions: 0,
        clicks: 0,
        conversions: 0,
        revenue: 12.01
      });
    });

    it('should throw error when no bids exist for auction', async () => {
      mockAuctionRepository.findBidsByAuctionId.mockResolvedValue([]);

      await expect(auctionService.determineAuctionWinner('auction-1')).rejects.toThrow('No bids found for auction');
    });

    it('should use first price when only one bid exists', async () => {
      const mockBids: Bid[] = [
        {
          id: 'bid-1',
          auctionId: 'auction-1',
          campaignId: 'campaign-1',
          creativeId: 'creative-1',
          bidderId: 'bidder-1',
          amount: 15.0,
          currency: 'USD',
          timestamp: new Date()
        }
      ];

      const mockAuctionResult: AuctionResult = {
        id: 'result-1',
        auctionId: 'auction-1',
        winningBidId: 'bid-1',
        winningBidAmount: 15.0,
        impressions: 0,
        clicks: 0,
        conversions: 0,
        revenue: 15.0, // Same as winning bid when only one bid
        timestamp: new Date()
      };

      mockAuctionRepository.findBidsByAuctionId.mockResolvedValue(mockBids);
      mockAuctionRepository.createAuctionResult.mockResolvedValue(mockAuctionResult);

      const result = await auctionService.determineAuctionWinner('auction-1');

      expect(result.revenue).toBe(15.0);
    });
  });

  describe('getBidRequestById', () => {
    it('should retrieve bid request by ID', async () => {
      const mockBidRequest: BidRequest = {
        id: 'request-1',
        auctionId: 'auction-1',
        userId: 'user-1',
        context: {
          pageUrl: 'http://example.com',
          referrer: 'http://referrer.com',
          userAgent: 'Mozilla/5.0',
          ipAddress: '127.0.0.1'
        },
        targeting: {},
        timestamp: new Date()
      };

      mockAuctionRepository.findBidRequestById.mockResolvedValue(mockBidRequest);

      const result = await auctionService.getBidRequestById('request-1');

      expect(result).toEqual(mockBidRequest);
      expect(mockAuctionRepository.findBidRequestById).toHaveBeenCalledWith('request-1');
    });
  });

  describe('getBidById', () => {
    it('should retrieve bid by ID', async () => {
      const mockBid: Bid = {
        id: 'bid-1',
        auctionId: 'auction-1',
        campaignId: 'campaign-1',
        creativeId: 'creative-1',
        bidderId: 'bidder-1',
        amount: 10.5,
        currency: 'USD',
        timestamp: new Date()
      };

      mockAuctionRepository.findBidById.mockResolvedValue(mockBid);

      const result = await auctionService.getBidById('bid-1');

      expect(result).toEqual(mockBid);
      expect(mockAuctionRepository.findBidById).toHaveBeenCalledWith('bid-1');
    });
  });

  describe('getAuctionResultById', () => {
    it('should retrieve auction result by ID', async () => {
      const mockAuctionResult: AuctionResult = {
        id: 'result-1',
        auctionId: 'auction-1',
        winningBidId: 'bid-1',
        winningBidAmount: 15.0,
        impressions: 100,
        clicks: 10,
        conversions: 2,
        revenue: 12.5,
        timestamp: new Date()
      };

      mockAuctionRepository.findAuctionResultById.mockResolvedValue(mockAuctionResult);

      const result = await auctionService.getAuctionResultById('result-1');

      expect(result).toEqual(mockAuctionResult);
      expect(mockAuctionRepository.findAuctionResultById).toHaveBeenCalledWith('result-1');
    });
  });

  describe('getBidsByAuctionId', () => {
    it('should retrieve all bids for an auction', async () => {
      const mockBids: Bid[] = [
        {
          id: 'bid-1',
          auctionId: 'auction-1',
          campaignId: 'campaign-1',
          creativeId: 'creative-1',
          bidderId: 'bidder-1',
          amount: 15.0,
          currency: 'USD',
          timestamp: new Date()
        },
        {
          id: 'bid-2',
          auctionId: 'auction-1',
          campaignId: 'campaign-2',
          creativeId: 'creative-2',
          bidderId: 'bidder-2',
          amount: 12.0,
          currency: 'USD',
          timestamp: new Date()
        }
      ];

      mockAuctionRepository.findBidsByAuctionId.mockResolvedValue(mockBids);

      const result = await auctionService.getBidsByAuctionId('auction-1');

      expect(result).toEqual(mockBids);
      expect(mockAuctionRepository.findBidsByAuctionId).toHaveBeenCalledWith('auction-1');
    });
  });
});