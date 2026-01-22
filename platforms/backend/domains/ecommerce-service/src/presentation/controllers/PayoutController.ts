import { FastifyRequest, FastifyReply } from 'fastify';
import { PayoutService } from '../../application/services/PayoutService';

/**
 * REST controller for payout-related endpoints
 */
export class PayoutController {
  constructor(private readonly payoutService: PayoutService) {}

  /**
   * Initiate a payout
   * POST /payouts/initiate
   */
  async initiatePayout(request: FastifyRequest, reply: FastifyReply) {
    try {
      const payoutData = request.body as any;
      const payout = await this.payoutService.initiatePayout(payoutData);
      return reply.status(201).send(payout);
    } catch (error: any) {
      return reply.status(400).send({ error: error.message });
    }
  }

  /**
   * Get a payout by ID
   * GET /payouts/:id
   */
  async getPayoutById(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as any;
      const payout = await this.payoutService.getPayoutById(id);
      
      if (!payout) {
        return reply.status(404).send({ error: 'Payout not found' });
      }
      
      return reply.send(payout);
    } catch (error: any) {
      return reply.status(500).send({ error: error.message });
    }
  }

  /**
   * Get payouts by user ID
   * GET /payouts/user/:userId
   */
  async getPayoutsByUser(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { userId } = request.params as any;
      const payouts = await this.payoutService.getPayoutsByUser(userId);
      return reply.send(payouts);
    } catch (error: any) {
      return reply.status(500).send({ error: error.message });
    }
  }

  /**
   * Get payouts by status
   * GET /payouts/status/:status
   */
  async getPayoutsByStatus(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { status } = request.params as any;
      const payouts = await this.payoutService.getPayoutsByStatus(status);
      return reply.send(payouts);
    } catch (error: any) {
      return reply.status(500).send({ error: error.message });
    }
  }

  /**
   * Process pending payouts
   * GET /payouts/pending
   */
  async getPendingPayouts(request: FastifyRequest, reply: FastifyReply) {
    try {
      const payouts = await this.payoutService.processPendingPayouts();
      return reply.send(payouts);
    } catch (error: any) {
      return reply.status(500).send({ error: error.message });
    }
  }

  /**
   * Get total payout amount for a user
   * GET /payouts/user/:userId/total
   */
  async getTotalPayoutAmount(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { userId } = request.params as any;
      const totalAmount = await this.payoutService.getTotalPayoutAmount(userId);
      return reply.send({ totalAmount });
    } catch (error: any) {
      return reply.status(500).send({ error: error.message });
    }
  }
}