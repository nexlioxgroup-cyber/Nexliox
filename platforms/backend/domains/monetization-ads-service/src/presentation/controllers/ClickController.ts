import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { ClickService } from '../../application/services/ClickService';
import { Click } from '../../domain/models/Click';

interface TrackClickRequest {
  impressionId: string;
  auctionId: string;
  campaignId: string;
  creativeId: string;
  userId: string;
  adPlacementId: string;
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
  metadata?: any;
}

interface GetClicksQuery {
  impressionId?: string;
  auctionId?: string;
  campaignId?: string;
  creativeId?: string;
}

export class ClickController {
  constructor(private clickService: ClickService) {}

  async registerRoutes(app: FastifyInstance): Promise<void> {
    app.post('/ads/track/click', this.trackClick.bind(this));
    app.get('/ads/clicks/:id', this.getClickById.bind(this));
    app.get('/ads/clicks', this.getClicks.bind(this));
    app.delete('/ads/clicks/:id', this.deleteClick.bind(this));
  }

  private async trackClick(
    request: FastifyRequest<{ Body: TrackClickRequest }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const click = await this.clickService.trackClick(
        request.body.impressionId,
        request.body.auctionId,
        request.body.campaignId,
        request.body.creativeId,
        request.body.userId,
        request.body.adPlacementId,
        request.body.context,
        request.body.coordinates,
        request.body.metadata
      );
      reply.status(201).send({ click });
    } catch (error) {
      reply.status(500).send({ error: 'Failed to track click' });
    }
  }

  private async getClickById(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const click = await this.clickService.getClickById(request.params.id);
      if (!click) {
        reply.status(404).send({ error: 'Click not found' });
        return;
      }
      reply.send({ click });
    } catch (error) {
      reply.status(500).send({ error: 'Failed to retrieve click' });
    }
  }

  private async getClicks(
    request: FastifyRequest<{ Querystring: GetClicksQuery }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      let clicks: Click[] = [];
      
      if (request.query.impressionId) {
        clicks = await this.clickService.getClicksByImpressionId(request.query.impressionId);
      } else if (request.query.auctionId) {
        clicks = await this.clickService.getClicksByAuctionId(request.query.auctionId);
      } else if (request.query.campaignId) {
        clicks = await this.clickService.getClicksByCampaignId(request.query.campaignId);
      } else if (request.query.creativeId) {
        clicks = await this.clickService.getClicksByCreativeId(request.query.creativeId);
      } else {
        reply.status(400).send({ error: 'At least one filter parameter is required' });
        return;
      }
      
      reply.send({ clicks });
    } catch (error) {
      reply.status(500).send({ error: 'Failed to retrieve clicks' });
    }
  }

  private async deleteClick(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      await this.clickService.deleteClick(request.params.id);
      reply.send({ message: 'Click deleted successfully' });
    } catch (error) {
      reply.status(500).send({ error: 'Failed to delete click' });
    }
  }
}