import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { AdvertiserService } from '../../application/services/AdvertiserService';
import { AdvertiserTier } from '../../domain/models/Advertiser';

interface CreateAdvertiserRequest {
  name: string;
  email: string;
  tier: AdvertiserTier;
  billingAddress?: string;
  contactPhone?: string;
  kycStatus?: string;
}

interface UpdateAdvertiserRequest {
  name?: string;
  email?: string;
  tier?: AdvertiserTier;
  billingAddress?: string;
  contactPhone?: string;
  kycStatus?: string;
}

export class AdvertiserController {
  constructor(private advertiserService: AdvertiserService) {}

  async registerRoutes(app: FastifyInstance): Promise<void> {
    app.post('/advertisers', this.createAdvertiser.bind(this));
    app.get('/advertisers/:id', this.getAdvertiserById.bind(this));
    app.patch('/advertisers/:id', this.updateAdvertiser.bind(this));
    app.delete('/advertisers/:id', this.deleteAdvertiser.bind(this));
  }

  private async createAdvertiser(
    request: FastifyRequest<{ Body: CreateAdvertiserRequest }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const advertiser = await this.advertiserService.createAdvertiser(
        request.body.name,
        request.body.email,
        request.body.tier,
        request.body.billingAddress || '',
        request.body.contactPhone || '',
        request.body.kycStatus || ''
      );
      reply.status(201).send({ advertiser });
    } catch (error) {
      reply.status(500).send({ error: 'Failed to create advertiser' });
    }
  }

  private async getAdvertiserById(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const advertiser = await this.advertiserService.getAdvertiserById(request.params.id);
      if (!advertiser) {
        reply.status(404).send({ error: 'Advertiser not found' });
        return;
      }
      reply.send({ advertiser });
    } catch (error) {
      reply.status(500).send({ error: 'Failed to retrieve advertiser' });
    }
  }

  private async updateAdvertiser(
    request: FastifyRequest<{ Params: { id: string }; Body: UpdateAdvertiserRequest }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const advertiser = await this.advertiserService.updateAdvertiser(request.params.id, request.body);
      reply.send({ advertiser });
    } catch (error) {
      reply.status(500).send({ error: 'Failed to update advertiser' });
    }
  }

  private async deleteAdvertiser(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      await this.advertiserService.deleteAdvertiser(request.params.id);
      reply.send({ message: 'Advertiser deleted successfully' });
    } catch (error) {
      reply.status(500).send({ error: 'Failed to delete advertiser' });
    }
  }
}