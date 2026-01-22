import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { ImpressionService } from '../../application/services/ImpressionService';
import { Impression } from '../../domain/models/Impression';

interface TrackImpressionRequest {
  auctionId: string;
  campaignId: string;
  creativeId: string;
  userId: string;
  adPlacementId: string;
  viewabilityScore: number;
  timeInView: number;
  viewportWidth: number;
  viewportHeight: number;
  screenWidth: number;
  screenHeight: number;
  context: {
    pageUrl: string;
    referrer: string;
    userAgent: string;
    ipAddress: string;
  };
  metadata?: any;
}

interface GetImpressionsQuery {
  auctionId?: string;
  campaignId?: string;
  creativeId?: string;
}

export class ImpressionController {
  constructor(private impressionService: ImpressionService) {}

  async registerRoutes(app: FastifyInstance): Promise<void> {
    app.post('/ads/track/impression', this.trackImpression.bind(this));
    app.get('/ads/impressions/:id', this.getImpressionById.bind(this));
    app.get('/ads/impressions', this.getImpressions.bind(this));
    app.delete('/ads/impressions/:id', this.deleteImpression.bind(this));
  }

  private async trackImpression(
    request: FastifyRequest<{ Body: TrackImpressionRequest }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const impression = await this.impressionService.trackImpression(
        request.body.auctionId,
        request.body.campaignId,
        request.body.creativeId,
        request.body.userId,
        request.body.adPlacementId,
        request.body.viewabilityScore,
        request.body.timeInView,
        request.body.viewportWidth,
        request.body.viewportHeight,
        request.body.screenWidth,
        request.body.screenHeight,
        request.body.context,
        request.body.metadata
      );
      reply.status(201).send({ impression });
    } catch (error) {
      reply.status(500).send({ error: 'Failed to track impression' });
    }
  }

  private async getImpressionById(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const impression = await this.impressionService.getImpressionById(request.params.id);
      if (!impression) {
        reply.status(404).send({ error: 'Impression not found' });
        return;
      }
      reply.send({ impression });
    } catch (error) {
      reply.status(500).send({ error: 'Failed to retrieve impression' });
    }
  }

  private async getImpressions(
    request: FastifyRequest<{ Querystring: GetImpressionsQuery }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      let impressions: Impression[] = [];
      
      if (request.query.auctionId) {
        impressions = await this.impressionService.getImpressionsByAuctionId(request.query.auctionId);
      } else if (request.query.campaignId) {
        impressions = await this.impressionService.getImpressionsByCampaignId(request.query.campaignId);
      } else if (request.query.creativeId) {
        impressions = await this.impressionService.getImpressionsByCreativeId(request.query.creativeId);
      } else {
        reply.status(400).send({ error: 'At least one filter parameter is required' });
        return;
      }
      
      reply.send({ impressions });
    } catch (error) {
      reply.status(500).send({ error: 'Failed to retrieve impressions' });
    }
  }

  private async deleteImpression(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      await this.impressionService.deleteImpression(request.params.id);
      reply.send({ message: 'Impression deleted successfully' });
    } catch (error) {
      reply.status(500).send({ error: 'Failed to delete impression' });
    }
  }
}