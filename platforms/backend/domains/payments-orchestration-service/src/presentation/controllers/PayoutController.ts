import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { PayoutService } from '@application/services/PayoutService';
import { PaymentError, ValidationError, NotFoundError } from '@application/errors/PaymentError';

interface InitiatePayoutBody {
  userId: string;
  amount: number;
  currency: string;
  riskLevel?: 'low' | 'high';
}

interface CreatePayoutBody {
  userId: string;
  payoutRef: string;
  amount: number;
  currency: string;
  scheduledAt: string; // ISO date string
  riskLevel?: 'low' | 'high';
}

interface PayoutParams {
  id: string;
}

interface UserPayoutsParams {
  userId: string;
}

export class PayoutController {
  private payoutService: PayoutService;

  constructor(payoutService: PayoutService) {
    this.payoutService = payoutService;
  }

  async registerRoutes(server: FastifyInstance): Promise<void> {
    server.post('/payouts/initiate', this.initiatePayout.bind(this));
    server.post('/payouts/create', this.createPayout.bind(this));
    server.post('/payouts/:id/process', this.processPayout.bind(this));
    server.post('/payouts/:id/complete', this.completePayout.bind(this));
    server.post('/payouts/:id/fail', this.failPayout.bind(this));
    server.post('/payouts/:id/cancel', this.cancelPayout.bind(this));
    server.get('/payouts/:id', this.getPayout.bind(this));
    server.get('/payouts/user/:userId', this.getUserPayouts.bind(this));
  }

  async initiatePayout(request: FastifyRequest<{ Body: InitiatePayoutBody }>, reply: FastifyReply) {
    try {
      // Validate request body
      if (!request.body) {
        throw new ValidationError('Request body is required');
      }
      
      const { userId, amount, currency, riskLevel } = request.body;
      
      if (!userId || typeof userId !== 'string') {
        throw new ValidationError('userId is required and must be a string');
      }
      
      if (typeof amount !== 'number' || amount <= 0) {
        throw new ValidationError('amount must be a positive number');
      }
      
      if (!currency || typeof currency !== 'string') {
        throw new ValidationError('currency is required and must be a string');
      }
      
      const payout = await this.payoutService.initiatePayout(request.body);
      reply.status(201).send(payout);
    } catch (error) {
      if (error instanceof PaymentError) {
        reply.status(error.statusCode).send({
          error: error.message,
          errorCode: error.errorCode,
          details: error.details
        });
      } else {
        reply.status(500).send({
          error: 'Failed to initiate payout',
          errorCode: 'INTERNAL_ERROR',
          details: (error as Error).message
        });
      }
    }
  }

  async createPayout(request: FastifyRequest<{ Body: CreatePayoutBody }>, reply: FastifyReply) {
    try {
      // Validate request body
      if (!request.body) {
        throw new ValidationError('Request body is required');
      }
      
      const { userId, payoutRef, amount, currency, scheduledAt, riskLevel } = request.body;
      
      if (!userId || typeof userId !== 'string') {
        throw new ValidationError('userId is required and must be a string');
      }
      
      if (!payoutRef || typeof payoutRef !== 'string') {
        throw new ValidationError('payoutRef is required and must be a string');
      }
      
      if (typeof amount !== 'number' || amount <= 0) {
        throw new ValidationError('amount must be a positive number');
      }
      
      if (!currency || typeof currency !== 'string') {
        throw new ValidationError('currency is required and must be a string');
      }
      
      if (!scheduledAt || typeof scheduledAt !== 'string') {
        throw new ValidationError('scheduledAt is required and must be a string');
      }
      
      const scheduledAtDate = new Date(scheduledAt);
      if (isNaN(scheduledAtDate.getTime())) {
        throw new ValidationError('scheduledAt must be a valid ISO date string');
      }
      
      const payout = await this.payoutService.createPayout({
        ...request.body,
        scheduledAt: scheduledAtDate,
      });
      reply.status(201).send(payout);
    } catch (error) {
      if (error instanceof PaymentError) {
        reply.status(error.statusCode).send({
          error: error.message,
          errorCode: error.errorCode,
          details: error.details
        });
      } else {
        reply.status(500).send({
          error: 'Failed to create payout',
          errorCode: 'INTERNAL_ERROR',
          details: (error as Error).message
        });
      }
    }
  }

  async processPayout(request: FastifyRequest<{ Params: PayoutParams }>, reply: FastifyReply) {
    try {
      const { id } = request.params;
      
      if (!id || typeof id !== 'string') {
        throw new ValidationError('id parameter is required and must be a string');
      }
      
      const payout = await this.payoutService.processPayout(id);
      reply.send(payout);
    } catch (error) {
      if (error instanceof PaymentError) {
        reply.status(error.statusCode).send({
          error: error.message,
          errorCode: error.errorCode,
          details: error.details
        });
      } else {
        reply.status(500).send({
          error: 'Failed to process payout',
          errorCode: 'INTERNAL_ERROR',
          details: (error as Error).message
        });
      }
    }
  }

  async completePayout(request: FastifyRequest<{ Params: PayoutParams }>, reply: FastifyReply) {
    try {
      const { id } = request.params;
      
      if (!id || typeof id !== 'string') {
        throw new ValidationError('id parameter is required and must be a string');
      }
      
      const payout = await this.payoutService.completePayout(id);
      reply.send(payout);
    } catch (error) {
      if (error instanceof PaymentError) {
        reply.status(error.statusCode).send({
          error: error.message,
          errorCode: error.errorCode,
          details: error.details
        });
      } else {
        reply.status(500).send({
          error: 'Failed to complete payout',
          errorCode: 'INTERNAL_ERROR',
          details: (error as Error).message
        });
      }
    }
  }

  async failPayout(request: FastifyRequest<{ Params: PayoutParams }>, reply: FastifyReply) {
    try {
      const { id } = request.params;
      
      if (!id || typeof id !== 'string') {
        throw new ValidationError('id parameter is required and must be a string');
      }
      
      const payout = await this.payoutService.failPayout(id);
      reply.send(payout);
    } catch (error) {
      if (error instanceof PaymentError) {
        reply.status(error.statusCode).send({
          error: error.message,
          errorCode: error.errorCode,
          details: error.details
        });
      } else {
        reply.status(500).send({
          error: 'Failed to fail payout',
          errorCode: 'INTERNAL_ERROR',
          details: (error as Error).message
        });
      }
    }
  }

  async cancelPayout(request: FastifyRequest<{ Params: PayoutParams }>, reply: FastifyReply) {
    try {
      const { id } = request.params;
      
      if (!id || typeof id !== 'string') {
        throw new ValidationError('id parameter is required and must be a string');
      }
      
      const payout = await this.payoutService.cancelPayout(id);
      reply.send(payout);
    } catch (error) {
      if (error instanceof PaymentError) {
        reply.status(error.statusCode).send({
          error: error.message,
          errorCode: error.errorCode,
          details: error.details
        });
      } else {
        reply.status(500).send({
          error: 'Failed to cancel payout',
          errorCode: 'INTERNAL_ERROR',
          details: (error as Error).message
        });
      }
    }
  }

  async getPayout(request: FastifyRequest<{ Params: PayoutParams }>, reply: FastifyReply) {
    try {
      const { id } = request.params;
      
      if (!id || typeof id !== 'string') {
        throw new ValidationError('id parameter is required and must be a string');
      }
      
      const payout = await this.payoutService.getPayout(id);
      
      if (!payout) {
        throw new NotFoundError('Payout not found');
      }
      
      reply.send(payout);
    } catch (error) {
      if (error instanceof PaymentError) {
        reply.status(error.statusCode).send({
          error: error.message,
          errorCode: error.errorCode,
          details: error.details
        });
      } else {
        reply.status(500).send({
          error: 'Failed to retrieve payout',
          errorCode: 'INTERNAL_ERROR',
          details: (error as Error).message
        });
      }
    }
  }

  async getUserPayouts(request: FastifyRequest<{ Params: UserPayoutsParams }>, reply: FastifyReply) {
    try {
      const { userId } = request.params;
      
      if (!userId || typeof userId !== 'string') {
        throw new ValidationError('userId parameter is required and must be a string');
      }
      
      const payouts = await this.payoutService.getUserPayouts(userId);
      reply.send(payouts);
    } catch (error) {
      if (error instanceof PaymentError) {
        reply.status(error.statusCode).send({
          error: error.message,
          errorCode: error.errorCode,
          details: error.details
        });
      } else {
        reply.status(500).send({
          error: 'Failed to retrieve user payouts',
          errorCode: 'INTERNAL_ERROR',
          details: (error as Error).message
        });
      }
    }
  }
}