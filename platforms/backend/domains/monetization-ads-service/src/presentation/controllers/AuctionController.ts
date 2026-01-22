import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { AuctionService } from '../../application/services/AuctionService';

interface SubmitBidRequest {
  auctionId: string;
  campaignId: string;
  creativeId: string;
  bidderId: string;
  amount: number;
  currency: string;
}

export class AuctionController {
  constructor(private auctionService: AuctionService) {}

  async registerRoutes(app: FastifyInstance): Promise<void> {
    app.post('/auctions/bid', this.submitBid.bind(this));
    app.get('/auctions/:id/result', this.getAuctionResult.bind(this));
    app.post('/auctions/:id/determine-winner', this.determineAuctionWinner.bind(this));
  }

  private async submitBid(
    request: FastifyRequest<{ Body: SubmitBidRequest }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const bid = await this.auctionService.submitBid(
        request.body.auctionId,
        request.body.campaignId,
        request.body.creativeId,
        request.body.bidderId,
        request.body.amount,
        request.body.currency
      );
      reply.status(201).send({ bid });
    } catch (error) {
      reply.status(500).send({ error: 'Failed to submit bid' });
    }
  }

  private async getAuctionResult(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const auctionResult = await this.auctionService.getAuctionResultById(request.params.id);
      if (!auctionResult) {
        reply.status(404).send({ error: 'Auction result not found' });
        return;
      }
      reply.send({ auctionResult });
    } catch (error) {
      reply.status(500).send({ error: 'Failed to retrieve auction result' });
    }
  }

  private async determineAuctionWinner(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const auctionResult = await this.auctionService.determineAuctionWinner(request.params.id);
      reply.status(201).send({ auctionResult });
    } catch (error) {
      if (error instanceof Error && error.message === 'No bids found for auction') {
        reply.status(404).send({ error: 'No bids found for auction' });
      } else {
        reply.status(500).send({ error: 'Failed to determine auction winner' });
      }
    }
  }
}