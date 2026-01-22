import { FastifyRequest, FastifyReply } from 'fastify';
import { DisputeService } from '../../application/services/DisputeService';

/**
 * REST controller for dispute-related endpoints
 */
export class DisputeController {
  constructor(private readonly disputeService: DisputeService) {}

  /**
   * Create a new dispute
   * POST /orders/:orderId/dispute
   */
  async createDispute(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { orderId } = request.params as any;
      const disputeData = request.body as any;
      // Add orderId to dispute data
      const completeDisputeData = { ...disputeData, orderId };
      const dispute = await this.disputeService.createDispute(completeDisputeData);
      return reply.status(201).send(dispute);
    } catch (error: any) {
      return reply.status(400).send({ error: error.message });
    }
  }

  /**
   * Resolve a dispute
   * POST /disputes/:id/resolve
   */
  async resolveDispute(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as any;
      const { resolution } = request.body as any;
      const dispute = await this.disputeService.resolveDispute(id, resolution);
      return reply.send(dispute);
    } catch (error: any) {
      if (error.message === 'Dispute not found') {
        return reply.status(404).send({ error: error.message });
      }
      if (error.message === 'Dispute is already resolved') {
        return reply.status(400).send({ error: error.message });
      }
      return reply.status(400).send({ error: error.message });
    }
  }

  /**
   * Get a dispute by ID
   * GET /disputes/:id
   */
  async getDispute(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as any;
      const dispute = await this.disputeService.getDispute(id);
      
      if (!dispute) {
        return reply.status(404).send({ error: 'Dispute not found' });
      }
      
      return reply.send(dispute);
    } catch (error: any) {
      return reply.status(500).send({ error: error.message });
    }
  }

  /**
   * Get disputes by order ID
   * GET /orders/:orderId/disputes
   */
  async getDisputesByOrder(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { orderId } = request.params as any;
      const disputes = await this.disputeService.getDisputesByOrder(orderId);
      return reply.send(disputes);
    } catch (error: any) {
      return reply.status(500).send({ error: error.message });
    }
  }

  /**
   * Get disputes by user ID
   * GET /users/:userId/disputes
   */
  async getDisputesByUser(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { userId } = request.params as any;
      const disputes = await this.disputeService.getDisputesByUser(userId);
      return reply.send(disputes);
    } catch (error: any) {
      return reply.status(500).send({ error: error.message });
    }
  }

  /**
   * Get unresolved disputes
   * GET /disputes/unresolved
   */
  async getUnresolvedDisputes(request: FastifyRequest, reply: FastifyReply) {
    try {
      const disputes = await this.disputeService.getUnresolvedDisputes();
      return reply.send(disputes);
    } catch (error: any) {
      return reply.status(500).send({ error: error.message });
    }
  }
}