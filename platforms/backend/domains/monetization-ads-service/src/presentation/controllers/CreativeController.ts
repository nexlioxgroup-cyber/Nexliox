import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { CreativeService } from '../../application/services/CreativeService';
import { CreativeType, CreativeStatus } from '../../domain/models/Creative';

interface CreateCreativeRequest {
  campaignId: string;
  name: string;
  type: CreativeType;
  url: string;
  width: number;
  height: number;
  fileSize: number;
  mimeType: string;
  metadata?: any;
}

interface UpdateCreativeRequest {
  name?: string;
  status?: CreativeStatus;
  url?: string;
  width?: number;
  height?: number;
  fileSize?: number;
  mimeType?: string;
  metadata?: any;
}

export class CreativeController {
  constructor(private creativeService: CreativeService) {}

  async registerRoutes(app: FastifyInstance): Promise<void> {
    app.post('/creatives', this.createCreative.bind(this));
    app.get('/creatives/:id', this.getCreativeById.bind(this));
    app.patch('/creatives/:id', this.updateCreative.bind(this));
    app.delete('/creatives/:id', this.deleteCreative.bind(this));
  }

  private async createCreative(
    request: FastifyRequest<{ Body: CreateCreativeRequest }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const creative = await this.creativeService.createCreative(
        request.body.campaignId,
        request.body.name,
        request.body.type,
        request.body.url,
        request.body.width,
        request.body.height,
        request.body.fileSize,
        request.body.mimeType,
        request.body.metadata || {}
      );
      reply.status(201).send({ creative });
    } catch (error) {
      reply.status(500).send({ error: 'Failed to create creative' });
    }
  }

  private async getCreativeById(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const creative = await this.creativeService.getCreativeById(request.params.id);
      if (!creative) {
        reply.status(404).send({ error: 'Creative not found' });
        return;
      }
      reply.send({ creative });
    } catch (error) {
      reply.status(500).send({ error: 'Failed to retrieve creative' });
    }
  }

  private async updateCreative(
    request: FastifyRequest<{ Params: { id: string }; Body: UpdateCreativeRequest }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      const creative = await this.creativeService.updateCreative(request.params.id, request.body);
      reply.send({ creative });
    } catch (error) {
      reply.status(500).send({ error: 'Failed to update creative' });
    }
  }

  private async deleteCreative(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ): Promise<void> {
    try {
      await this.creativeService.deleteCreative(request.params.id);
      reply.send({ message: 'Creative deleted successfully' });
    } catch (error) {
      reply.status(500).send({ error: 'Failed to delete creative' });
    }
  }
}