import { AuctionController } from '../../../../src/presentation/controllers/AuctionController';
import { AuctionService } from '../../../../src/application/services/AuctionService';
import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';

// Mock AuctionService
const mockAuctionService: jest.Mocked<AuctionService> = {
  processBidRequest: jest.fn(),
  submitBid: jest.fn(),
  determineAuctionWinner: jest.fn(),
  getBidRequestById: jest.fn(),
  getBidById: jest.fn(),
  getAuctionResultById: jest.fn(),
  getBidsByAuctionId: jest.fn()
};

// Mock Fastify instances
const mockFastify: jest.Mocked<FastifyInstance> = {
  post: jest.fn(),
  get: jest.fn()
} as any;

const mockReply: jest.Mocked<FastifyReply> = {
  status: jest.fn().mockReturnThis(),
  send: jest.fn()
} as any;

describe('AuctionController', () => {
  let auctionController: AuctionController;

  beforeEach(() => {
    jest.clearAllMocks();
    auctionController = new AuctionController(mockAuctionService);
  });

  describe('registerRoutes', () => {
    it('should register all auction routes', () => {
      auctionController.registerRoutes(mockFastify);

      expect(mockFastify.post).toHaveBeenCalledWith('/auctions/bid', expect.any(Function));
      expect(mockFastify.get).toHaveBeenCalledWith('/auctions/:id/result', expect.any(Function));
      expect(mockFastify.post).toHaveBeenCalledWith('/auctions/:id/determine-winner', expect.any(Function));
    });
  });

  describe('submitBid', () => {
    it('should submit a bid and return 201 status', async () => {
      const mockBid = {
        id: 'bid-1',
        auctionId: 'auction-1',
        campaignId: 'campaign-1',
        creativeId: 'creative-1',
        bidderId: 'bidder-1',
        amount: 10.5,
        currency: 'USD',
        timestamp: new Date()
      };

      mockAuctionService.submitBid.mockResolvedValue(mockBid);

      const mockRequest = {
        body: {
          auctionId: 'auction-1',
          campaignId: 'campaign-1',
          creativeId: 'creative-1',
          bidderId: 'bidder-1',
          amount: 10.5,
          currency: 'USD'
        }
      } as unknown as FastifyRequest<{ Body: any }>;

      await (auctionController as any).submitBid(mockRequest, mockReply);

      expect(mockAuctionService.submitBid).toHaveBeenCalledWith(
        'auction-1',
        'campaign-1',
        'creative-1',
        'bidder-1',
        10.5,
        'USD'
      );
      expect(mockReply.status).toHaveBeenCalledWith(201);
      expect(mockReply.send).toHaveBeenCalledWith({ bid: mockBid });
    });

    it('should return 500 status when bid submission fails', async () => {
      mockAuctionService.submitBid.mockRejectedValue(new Error('Submission failed'));

      const mockRequest = {
        body: {
          auctionId: 'auction-1',
          campaignId: 'campaign-1',
          creativeId: 'creative-1',
          bidderId: 'bidder-1',
          amount: 10.5,
          currency: 'USD'
        }
      } as unknown as FastifyRequest<{ Body: any }>;

      await (auctionController as any).submitBid(mockRequest, mockReply);

      expect(mockReply.status).toHaveBeenCalledWith(500);
      expect(mockReply.send).toHaveBeenCalledWith({ error: 'Failed to submit bid' });
    });
  });

  describe('getAuctionResult', () => {
    it('should return auction result when found', async () => {
      const mockAuctionResult = {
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

      mockAuctionService.getAuctionResultById.mockResolvedValue(mockAuctionResult);

      const mockRequest = {
        params: { id: 'result-1' }
      } as unknown as FastifyRequest<{ Params: { id: string } }>;

      await (auctionController as any).getAuctionResult(mockRequest, mockReply);

      expect(mockAuctionService.getAuctionResultById).toHaveBeenCalledWith('result-1');
      expect(mockReply.send).toHaveBeenCalledWith({ auctionResult: mockAuctionResult });
    });

    it('should return 404 status when auction result not found', async () => {
      mockAuctionService.getAuctionResultById.mockResolvedValue(null);

      const mockRequest = {
        params: { id: 'result-1' }
      } as unknown as FastifyRequest<{ Params: { id: string } }>;

      await (auctionController as any).getAuctionResult(mockRequest, mockReply);

      expect(mockReply.status).toHaveBeenCalledWith(404);
      expect(mockReply.send).toHaveBeenCalledWith({ error: 'Auction result not found' });
    });

    it('should return 500 status when retrieving auction result fails', async () => {
      mockAuctionService.getAuctionResultById.mockRejectedValue(new Error('Retrieval failed'));

      const mockRequest = {
        params: { id: 'result-1' }
      } as unknown as FastifyRequest<{ Params: { id: string } }>;

      await (auctionController as any).getAuctionResult(mockRequest, mockReply);

      expect(mockReply.status).toHaveBeenCalledWith(500);
      expect(mockReply.send).toHaveBeenCalledWith({ error: 'Failed to retrieve auction result' });
    });
  });

  describe('determineAuctionWinner', () => {
    it('should determine auction winner and return 201 status', async () => {
      const mockAuctionResult = {
        id: 'result-1',
        auctionId: 'auction-1',
        winningBidId: 'bid-1',
        winningBidAmount: 15.0,
        impressions: 0,
        clicks: 0,
        conversions: 0,
        revenue: 12.5,
        timestamp: new Date()
      };

      mockAuctionService.determineAuctionWinner.mockResolvedValue(mockAuctionResult);

      const mockRequest = {
        params: { id: 'auction-1' }
      } as unknown as FastifyRequest<{ Params: { id: string } }>;

      await (auctionController as any).determineAuctionWinner(mockRequest, mockReply);

      expect(mockAuctionService.determineAuctionWinner).toHaveBeenCalledWith('auction-1');
      expect(mockReply.status).toHaveBeenCalledWith(201);
      expect(mockReply.send).toHaveBeenCalledWith({ auctionResult: mockAuctionResult });
    });

    it('should return 404 status when no bids found for auction', async () => {
      mockAuctionService.determineAuctionWinner.mockRejectedValue(new Error('No bids found for auction'));

      const mockRequest = {
        params: { id: 'auction-1' }
      } as unknown as FastifyRequest<{ Params: { id: string } }>;

      await (auctionController as any).determineAuctionWinner(mockRequest, mockReply);

      expect(mockReply.status).toHaveBeenCalledWith(404);
      expect(mockReply.send).toHaveBeenCalledWith({ error: 'No bids found for auction' });
    });

    it('should return 500 status when determining auction winner fails', async () => {
      mockAuctionService.determineAuctionWinner.mockRejectedValue(new Error('Processing failed'));

      const mockRequest = {
        params: { id: 'auction-1' }
      } as unknown as FastifyRequest<{ Params: { id: string } }>;

      await (auctionController as any).determineAuctionWinner(mockRequest, mockReply);

      expect(mockReply.status).toHaveBeenCalledWith(500);
      expect(mockReply.send).toHaveBeenCalledWith({ error: 'Failed to determine auction winner' });
    });
  });
});