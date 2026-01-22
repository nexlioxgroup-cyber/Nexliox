import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { PaymentService } from '@application/services/PaymentService';
import { LedgerService } from '@application/services/LedgerService';
import { PCIComplianceService } from '@application/services/PCIComplianceService';
import { PaymentError, ValidationError, NotFoundError } from '@application/errors/PaymentError';

interface CreatePaymentIntentBody {
  amount: number;
  currency: string;
  payerId: string;
  methodToken: string;
}

interface CapturePaymentIntentBody {
  paymentIntentId: string;
}

interface RefundPaymentBody {
  paymentIntentId: string;
  amount: number;
  reason?: string;
}

interface GetLedgerQuery {
  userId: string;
}

export class PaymentController {
  private paymentService: PaymentService;
  private ledgerService: LedgerService;

  constructor(ledgerService: LedgerService, pciComplianceService: PCIComplianceService) {
    this.ledgerService = ledgerService;
    this.paymentService = new PaymentService(pciComplianceService);
  }

  async registerRoutes(server: FastifyInstance): Promise<void> {
    server.post('/payments/intent', this.createPaymentIntent.bind(this));
    server.post('/payments/capture', this.capturePaymentIntent.bind(this));
    server.post('/payments/refund', this.refundPayment.bind(this));
    server.get('/ledger', this.getLedger.bind(this));
    server.post('/ledger/reconcile', this.reconcileLedger.bind(this));
  }

  async createPaymentIntent(request: FastifyRequest<{ Body: CreatePaymentIntentBody }>, reply: FastifyReply) {
    try {
      // Validate request body
      if (!request.body) {
        throw new ValidationError('Request body is required');
      }
      
      const { amount, currency, payerId, methodToken } = request.body;
      
      if (typeof amount !== 'number' || amount <= 0) {
        throw new ValidationError('amount must be a positive number');
      }
      
      if (!currency || typeof currency !== 'string') {
        throw new ValidationError('currency is required and must be a string');
      }
      
      if (!payerId || typeof payerId !== 'string') {
        throw new ValidationError('payerId is required and must be a string');
      }
      
      if (!methodToken || typeof methodToken !== 'string') {
        throw new ValidationError('methodToken is required and must be a string');
      }
      
      // Extract IP address and user agent for PCI compliance
      const ipAddress = request.ip || (request.headers['x-forwarded-for'] as string) || 'unknown';
      const userAgent = request.headers['user-agent'] as string || 'unknown';
      
      const paymentIntent = await this.paymentService.createPaymentIntent({
        ...request.body,
        ipAddress,
        userAgent
      });
      reply.status(201).send(paymentIntent);
    } catch (error) {
      if (error instanceof PaymentError) {
        reply.status(error.statusCode).send({
          error: error.message,
          errorCode: error.errorCode,
          details: error.details
        });
      } else {
        reply.status(500).send({
          error: 'Failed to create payment intent',
          errorCode: 'INTERNAL_ERROR',
          details: (error as Error).message
        });
      }
    }
  }

  async capturePaymentIntent(request: FastifyRequest<{ Body: CapturePaymentIntentBody }>, reply: FastifyReply) {
    try {
      // Validate request body
      if (!request.body) {
        throw new ValidationError('Request body is required');
      }
      
      const { paymentIntentId } = request.body;
      
      if (!paymentIntentId || typeof paymentIntentId !== 'string') {
        throw new ValidationError('paymentIntentId is required and must be a string');
      }
      
      // Extract IP address and user agent for PCI compliance
      const ipAddress = request.ip || (request.headers['x-forwarded-for'] as string) || 'unknown';
      const userAgent = request.headers['user-agent'] as string || 'unknown';
      
      const paymentIntent = await this.paymentService.capturePaymentIntent({
        ...request.body,
        ipAddress,
        userAgent
      });
      reply.send(paymentIntent);
    } catch (error) {
      if (error instanceof PaymentError) {
        reply.status(error.statusCode).send({
          error: error.message,
          errorCode: error.errorCode,
          details: error.details
        });
      } else {
        reply.status(500).send({
          error: 'Failed to capture payment intent',
          errorCode: 'INTERNAL_ERROR',
          details: (error as Error).message
        });
      }
    }
  }

  async refundPayment(request: FastifyRequest<{ Body: RefundPaymentBody }>, reply: FastifyReply) {
    try {
      // Validate request body
      if (!request.body) {
        throw new ValidationError('Request body is required');
      }
      
      const { paymentIntentId, amount, reason } = request.body;
      
      if (!paymentIntentId || typeof paymentIntentId !== 'string') {
        throw new ValidationError('paymentIntentId is required and must be a string');
      }
      
      if (typeof amount !== 'number' || amount <= 0) {
        throw new ValidationError('amount must be a positive number');
      }
      
      // Extract IP address and user agent for PCI compliance
      const ipAddress = request.ip || (request.headers['x-forwarded-for'] as string) || 'unknown';
      const userAgent = request.headers['user-agent'] as string || 'unknown';
      
      const refund = await this.paymentService.refundPayment({
        ...request.body,
        ipAddress,
        userAgent
      });
      reply.send(refund);
    } catch (error) {
      if (error instanceof PaymentError) {
        reply.status(error.statusCode).send({
          error: error.message,
          errorCode: error.errorCode,
          details: error.details
        });
      } else {
        reply.status(500).send({
          error: 'Failed to refund payment',
          errorCode: 'INTERNAL_ERROR',
          details: (error as Error).message
        });
      }
    }
  }

  async getLedger(request: FastifyRequest<{ Querystring: GetLedgerQuery }>, reply: FastifyReply) {
    try {
      const { userId } = request.query;
      if (!userId) {
        throw new ValidationError('userId is required');
      }
      
      const entries = this.ledgerService.getUserLedgerEntries(userId);
      const balance = this.ledgerService.getUserBalance(userId);
      
      reply.send({ entries, balance });
    } catch (error) {
      if (error instanceof PaymentError) {
        reply.status(error.statusCode).send({
          error: error.message,
          errorCode: error.errorCode,
          details: error.details
        });
      } else {
        reply.status(500).send({
          error: 'Failed to retrieve ledger',
          errorCode: 'INTERNAL_ERROR',
          details: (error as Error).message
        });
      }
    }
  }

  async reconcileLedger(request: FastifyRequest, reply: FastifyReply) {
    try {
      // In a real implementation, this would reconcile the ledger with external systems
      reply.send({ message: 'Ledger reconciliation initiated', status: 'processing' });
    } catch (error) {
      if (error instanceof PaymentError) {
        reply.status(error.statusCode).send({
          error: error.message,
          errorCode: error.errorCode,
          details: error.details
        });
      } else {
        reply.status(500).send({
          error: 'Failed to reconcile ledger',
          errorCode: 'INTERNAL_ERROR',
          details: (error as Error).message
        });
      }
    }
  }
}