import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { DisputeService } from '@application/services/DisputeService';

interface CreateDisputeRequest {
  paymentIntentId: string;
  reason: string;
  evidence?: string;
}

interface ResolveDisputeRequest {
  resolution: string;
}

export class DisputeController {
  private readonly disputeService: DisputeService;

  constructor(disputeService: DisputeService) {
    this.disputeService = disputeService;
  }

  async registerRoutes(server: FastifyInstance): Promise<void> {
    // Create a new dispute
    server.post('/disputes', async (request: FastifyRequest<{ Body: CreateDisputeRequest }>, reply: FastifyReply) => {
      try {
        const { paymentIntentId, reason, evidence } = request.body;
        const dispute = await this.disputeService.createDispute(paymentIntentId, reason, evidence);
        reply.status(201).send(dispute);
      } catch (error: any) {
        reply.status(400).send({ error: 'Failed to create dispute', details: error.message });
      }
    });

    // Resolve a dispute
    server.put('/disputes/:disputeId/resolve', async (request: FastifyRequest<{ Params: { disputeId: string }, Body: ResolveDisputeRequest }>, reply: FastifyReply) => {
      try {
        const { disputeId } = request.params;
        const { resolution } = request.body;
        const dispute = await this.disputeService.resolveDispute(disputeId, resolution);
        reply.send(dispute);
      } catch (error: any) {
        reply.status(400).send({ error: 'Failed to resolve dispute', details: error.message });
      }
    });

    // Win a dispute
    server.put('/disputes/:disputeId/win', async (request: FastifyRequest<{ Params: { disputeId: string } }>, reply: FastifyReply) => {
      try {
        const { disputeId } = request.params;
        const dispute = await this.disputeService.winDispute(disputeId);
        reply.send(dispute);
      } catch (error: any) {
        reply.status(400).send({ error: 'Failed to win dispute', details: error.message });
      }
    });

    // Lose a dispute
    server.put('/disputes/:disputeId/lose', async (request: FastifyRequest<{ Params: { disputeId: string } }>, reply: FastifyReply) => {
      try {
        const { disputeId } = request.params;
        const dispute = await this.disputeService.loseDispute(disputeId);
        reply.send(dispute);
      } catch (error: any) {
        reply.status(400).send({ error: 'Failed to lose dispute', details: error.message });
      }
    });

    // Reject a dispute
    server.put('/disputes/:disputeId/reject', async (request: FastifyRequest<{ Params: { disputeId: string } }>, reply: FastifyReply) => {
      try {
        const { disputeId } = request.params;
        const dispute = await this.disputeService.rejectDispute(disputeId);
        reply.send(dispute);
      } catch (error: any) {
        reply.status(400).send({ error: 'Failed to reject dispute', details: error.message });
      }
    });

    // Get a dispute by ID
    server.get('/disputes/:disputeId', async (request: FastifyRequest<{ Params: { disputeId: string } }>, reply: FastifyReply) => {
      try {
        const { disputeId } = request.params;
        const dispute = await this.disputeService.getDisputeById(disputeId);
        if (!dispute) {
          reply.status(404).send({ error: 'Dispute not found' });
          return;
        }
        reply.send(dispute);
      } catch (error: any) {
        reply.status(500).send({ error: 'Failed to get dispute', details: error.message });
      }
    });

    // Get disputes by payment intent ID
    server.get('/disputes/payment-intent/:paymentIntentId', async (request: FastifyRequest<{ Params: { paymentIntentId: string } }>, reply: FastifyReply) => {
      try {
        const { paymentIntentId } = request.params;
        const disputes = await this.disputeService.getDisputesByPaymentIntentId(paymentIntentId);
        reply.send(disputes);
      } catch (error: any) {
        reply.status(500).send({ error: 'Failed to get disputes', details: error.message });
      }
    });
  }
}