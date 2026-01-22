import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { CreatorOptInService } from '../../application/services/CreatorOptInService';
import { AdPlacement } from '../../domain/models/AdPlacement';

interface OptInRequest {
  creatorId: string;
  adPlacementId: string;
}

interface SetRevenueSplitRequest {
  creatorId: string;
  adPlacementId: string;
  revenueSplit: number;
}

interface GetRevenueSplitQuery {
  creatorId: string;
  adPlacementId: string;
}

interface GetCreatorOptInsQuery {
  creatorId: string;
}

export class CreatorOptInController {
  constructor(private creatorOptInService: CreatorOptInService) {}

  async registerRoutes(app: FastifyInstance): Promise<void> {
    app.post('/ads/creators/opt-in', this.optInCreator.bind(this));
    app.post('/ads/creators/opt-out', this.optOutCreator.bind(this));
    app.get('/ads/creators/opt-ins', this.getCreatorOptIns.bind(this));
    app.post('/ads/creators/revenue-split', this.setRevenueSplit.bind(this));
    app.get('/ads/creators/revenue-split', this.getRevenueSplit.bind(this));
  }

  private async optInCreator(
    request: FastifyRequest<{ Body: OptInRequest }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const adPlacement = await this.creatorOptInService.optInCreator(
        request.body.creatorId,
        request.body.adPlacementId
      );
      reply.status(200).send({ adPlacement });
    } catch (error) {
      reply.status(500).send({ error: 'Failed to opt-in creator' });
    }
  }

  private async optOutCreator(
    request: FastifyRequest<{ Body: OptInRequest }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const adPlacement = await this.creatorOptInService.optOutCreator(
        request.body.creatorId,
        request.body.adPlacementId
      );
      reply.status(200).send({ adPlacement });
    } catch (error) {
      reply.status(500).send({ error: 'Failed to opt-out creator' });
    }
  }

  private async getCreatorOptIns(
    request: FastifyRequest<{ Querystring: GetCreatorOptInsQuery }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const adPlacements = await this.creatorOptInService.getCreatorOptIns(
        request.query.creatorId
      );
      reply.send({ adPlacements });
    } catch (error) {
      reply.status(500).send({ error: 'Failed to retrieve creator opt-ins' });
    }
  }

  private async setRevenueSplit(
    request: FastifyRequest<{ Body: SetRevenueSplitRequest }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const adPlacement = await this.creatorOptInService.setRevenueSplit(
        request.body.creatorId,
        request.body.adPlacementId,
        request.body.revenueSplit
      );
      reply.status(200).send({ adPlacement });
    } catch (error) {
      reply.status(500).send({ error: 'Failed to set revenue split' });
    }
  }

  private async getRevenueSplit(
    request: FastifyRequest<{ Querystring: GetRevenueSplitQuery }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const revenueSplit = await this.creatorOptInService.getRevenueSplit(
        request.query.creatorId,
        request.query.adPlacementId
      );
      reply.send({ revenueSplit });
    } catch (error) {
      reply.status(500).send({ error: 'Failed to retrieve revenue split' });
    }
  }
}