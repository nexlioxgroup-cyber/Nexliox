import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { CampaignService } from '../../application/services/CampaignService';
import { CampaignType, BillingType, CampaignStatus } from '../../domain/models/Campaign';

interface CreateCampaignRequest {
  advertiserId: string;
  name: string;
  type: CampaignType;
  budget: number;
  billingType: BillingType;
  bidAmount: number;
  startDate: string;
  endDate: string;
  targeting?: any;
}

interface UpdateCampaignRequest {
  name?: string;
  status?: CampaignStatus;
  budget?: number;
  billingType?: BillingType;
  bidAmount?: number;
  startDate?: string;
  endDate?: string;
  targeting?: any;
}

export class CampaignController {
  constructor(private campaignService: CampaignService) {}

  async registerRoutes(app: FastifyInstance): Promise<void> {
    app.post('/campaigns', this.createCampaign.bind(this));
    app.get('/campaigns/:id', this.getCampaignById.bind(this));
    app.get('/campaigns', this.getCampaignsByAdvertiserId.bind(this));
    app.patch('/campaigns/:id', this.updateCampaign.bind(this));
    app.delete('/campaigns/:id', this.deleteCampaign.bind(this));
  }

  private async createCampaign(
    request: FastifyRequest<{ Body: CreateCampaignRequest }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const campaign = await this.campaignService.createCampaign(
        request.body.advertiserId,
        request.body.name,
        request.body.type,
        request.body.budget,
        request.body.billingType,
        request.body.bidAmount,
        new Date(request.body.startDate),
        new Date(request.body.endDate),
        request.body.targeting || {}
      );
      reply.status(201).send({ campaign });
    } catch (error) {
      reply.status(500).send({ error: 'Failed to create campaign' });
    }
  }

  private async getCampaignById(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const campaign = await this.campaignService.getCampaignById(request.params.id);
      if (!campaign) {
        reply.status(404).send({ error: 'Campaign not found' });
        return;
      }
      reply.send({ campaign });
    } catch (error) {
      reply.status(500).send({ error: 'Failed to retrieve campaign' });
    }
  }

  private async getCampaignsByAdvertiserId(
    request: FastifyRequest<{ Querystring: { advertiserId: string } }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const campaigns = await this.campaignService.getCampaignsByAdvertiserId(request.query.advertiserId);
      reply.send({ campaigns });
    } catch (error) {
      reply.status(500).send({ error: 'Failed to retrieve campaigns' });
    }
  }

  private async updateCampaign(
    request: FastifyRequest<{ Params: { id: string }; Body: UpdateCampaignRequest }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      // Convert string dates to Date objects if provided
      const updates: any = { ...request.body };
      if (updates.startDate) {
        updates.startDate = new Date(updates.startDate);
      }
      if (updates.endDate) {
        updates.endDate = new Date(updates.endDate);
      }
      
      const campaign = await this.campaignService.updateCampaign(request.params.id, updates);
      reply.send({ campaign });
    } catch (error) {
      reply.status(500).send({ error: 'Failed to update campaign' });
    }
  }

  private async deleteCampaign(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      await this.campaignService.deleteCampaign(request.params.id);
      reply.send({ message: 'Campaign deleted successfully' });
    } catch (error) {
      reply.status(500).send({ error: 'Failed to delete campaign' });
    }
  }
}