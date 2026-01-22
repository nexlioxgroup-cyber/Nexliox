import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { LedgerService } from '@application/services/LedgerService';
import { PaymentError, NotFoundError, ValidationError } from '@application/errors/PaymentError';

interface CreateLedgerEntryBody {
  userId: string;
  type: 'debit' | 'credit';
  amount: number;
  idempotencyToken: string;
}

export class LedgerController {
  private ledgerService: LedgerService;

  constructor(ledgerService: LedgerService) {
    this.ledgerService = ledgerService;
  }

  async registerRoutes(server: FastifyInstance): Promise<void> {
    server.post('/ledger/entries', this.createLedgerEntry.bind(this));
    server.get('/ledger/entries/:id', this.getLedgerEntry.bind(this));
    server.get('/ledger/balance/:userId', this.getBalance.bind(this));
  }

  async createLedgerEntry(request: FastifyRequest<{ Body: CreateLedgerEntryBody }>, reply: FastifyReply) {
    try {
      // Validate request body
      if (!request.body) {
        throw new ValidationError('Request body is required');
      }
      
      const { userId, type, amount, idempotencyToken } = request.body;
      
      if (!userId) {
        throw new ValidationError('userId is required');
      }
      
      if (!type || (type !== 'debit' && type !== 'credit')) {
        throw new ValidationError('type must be either "debit" or "credit"');
      }
      
      if (typeof amount !== 'number' || amount <= 0) {
        throw new ValidationError('amount must be a positive number');
      }
      
      if (!idempotencyToken) {
        throw new ValidationError('idempotencyToken is required');
      }
      
      const ledgerEntry = await this.ledgerService.createLedgerEntry(request.body);
      reply.status(201).send(ledgerEntry);
    } catch (error) {
      if (error instanceof PaymentError) {
        reply.status(error.statusCode).send({
          error: error.message,
          errorCode: error.errorCode,
          details: error.details
        });
      } else {
        reply.status(500).send({
          error: 'Failed to create ledger entry',
          errorCode: 'INTERNAL_ERROR',
          details: (error as Error).message
        });
      }
    }
  }

  async getLedgerEntry(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    try {
      const { id } = request.params;
      
      if (!id) {
        throw new ValidationError('id parameter is required');
      }
      
      const entry = await this.ledgerService.getLedgerEntryById(id);
      
      if (!entry) {
        throw new NotFoundError('Ledger entry not found');
      }
      
      reply.send(entry);
    } catch (error) {
      if (error instanceof PaymentError) {
        reply.status(error.statusCode).send({
          error: error.message,
          errorCode: error.errorCode,
          details: error.details
        });
      } else {
        reply.status(500).send({
          error: 'Failed to retrieve ledger entry',
          errorCode: 'INTERNAL_ERROR',
          details: (error as Error).message
        });
      }
    }
  }

  async getBalance(request: FastifyRequest<{ Params: { userId: string } }>, reply: FastifyReply) {
    try {
      const { userId } = request.params;
      
      if (!userId) {
        throw new ValidationError('userId parameter is required');
      }
      
      const balance = await this.ledgerService.getUserBalance(userId);
      reply.send({ userId, balance });
    } catch (error) {
      if (error instanceof PaymentError) {
        reply.status(error.statusCode).send({
          error: error.message,
          errorCode: error.errorCode,
          details: error.details
        });
      } else {
        reply.status(500).send({
          error: 'Failed to retrieve balance',
          errorCode: 'INTERNAL_ERROR',
          details: (error as Error).message
        });
      }
    }
  }
}