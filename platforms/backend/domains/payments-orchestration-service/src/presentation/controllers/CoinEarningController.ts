import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { CoinEarningService } from '@application/services/CoinEarningService';
import { PaymentError, ValidationError, NotFoundError } from '@application/errors/PaymentError';

interface AwardCoinsBody {
  userId: string;
  amount: number;
  source: 'skill_room' | 'referral' | 'achievement' | 'daily_bonus' | 'content_creation' | 'other';
  description: string;
  referenceId?: string;
}

interface RedeemCoinsBody {
  userId: string;
  amount: number;
  targetCurrency: string;
  description: string;
}

interface ProcessSkillRoomPaymentBody {
  userId: string;
  roomId: string;
  amount: number;
  currency: string;
  skillType: string;
  description: string;
}

interface ProcessNexMartPaymentBody {
  userId: string;
  orderId: string;
  amount: number;
  currency: string;
  description: string;
}

interface ProcessProLinkPaymentBody {
  userId: string;
  serviceId: string;
  amount: number;
  currency: string;
  description: string;
}

interface ProcessPixoraPaymentBody {
  userId: string;
  contentId: string;
  amount: number;
  currency: string;
  description: string;
}

interface GetUserCoinBalanceParams {
  userId: string;
}

export class CoinEarningController {
  private coinEarningService: CoinEarningService;

  constructor(coinEarningService: CoinEarningService) {
    this.coinEarningService = coinEarningService;
  }

  async registerRoutes(server: FastifyInstance): Promise<void> {
    server.post('/coins/award', this.awardCoins.bind(this));
    server.post('/coins/redeem', this.redeemCoins.bind(this));
    server.post('/payments/skill-room', this.processSkillRoomPayment.bind(this));
    server.post('/payments/nexmart', this.processNexMartPayment.bind(this));
    server.post('/payments/prolink', this.processProLinkPayment.bind(this));
    server.post('/payments/pixora', this.processPixoraPayment.bind(this));
    server.get('/coins/balance/:userId', this.getUserCoinBalance.bind(this));
  }

  async awardCoins(request: FastifyRequest<{ Body: AwardCoinsBody }>, reply: FastifyReply) {
    try {
      // Validate request body
      if (!request.body) {
        throw new ValidationError('Request body is required');
      }
      
      const { userId, amount, source, description, referenceId } = request.body;
      
      if (!userId || typeof userId !== 'string') {
        throw new ValidationError('userId is required and must be a string');
      }
      
      if (typeof amount !== 'number' || amount <= 0) {
        throw new ValidationError('amount must be a positive number');
      }
      
      if (!source || !['skill_room', 'referral', 'achievement', 'daily_bonus', 'content_creation', 'other'].includes(source)) {
        throw new ValidationError('source must be one of: skill_room, referral, achievement, daily_bonus, content_creation, other');
      }
      
      if (!description || typeof description !== 'string') {
        throw new ValidationError('description is required and must be a string');
      }
      
      const transaction = await this.coinEarningService.awardCoins(request.body);
      reply.status(201).send(transaction);
    } catch (error) {
      if (error instanceof PaymentError) {
        reply.status(error.statusCode).send({
          error: error.message,
          errorCode: error.errorCode,
          details: error.details
        });
      } else {
        reply.status(500).send({
          error: 'Failed to award coins',
          errorCode: 'INTERNAL_ERROR',
          details: (error as Error).message
        });
      }
    }
  }

  async redeemCoins(request: FastifyRequest<{ Body: RedeemCoinsBody }>, reply: FastifyReply) {
    try {
      // Validate request body
      if (!request.body) {
        throw new ValidationError('Request body is required');
      }
      
      const { userId, amount, targetCurrency, description } = request.body;
      
      if (!userId || typeof userId !== 'string') {
        throw new ValidationError('userId is required and must be a string');
      }
      
      if (typeof amount !== 'number' || amount <= 0) {
        throw new ValidationError('amount must be a positive number');
      }
      
      if (!targetCurrency || typeof targetCurrency !== 'string') {
        throw new ValidationError('targetCurrency is required and must be a string');
      }
      
      if (!description || typeof description !== 'string') {
        throw new ValidationError('description is required and must be a string');
      }
      
      const transaction = await this.coinEarningService.redeemCoins(request.body);
      reply.send(transaction);
    } catch (error) {
      if (error instanceof PaymentError) {
        reply.status(error.statusCode).send({
          error: error.message,
          errorCode: error.errorCode,
          details: error.details
        });
      } else {
        reply.status(500).send({
          error: 'Failed to redeem coins',
          errorCode: 'INTERNAL_ERROR',
          details: (error as Error).message
        });
      }
    }
  }

  async processSkillRoomPayment(request: FastifyRequest<{ Body: ProcessSkillRoomPaymentBody }>, reply: FastifyReply) {
    try {
      // Validate request body
      if (!request.body) {
        throw new ValidationError('Request body is required');
      }
      
      const { userId, roomId, amount, currency, skillType, description } = request.body;
      
      if (!userId || typeof userId !== 'string') {
        throw new ValidationError('userId is required and must be a string');
      }
      
      if (!roomId || typeof roomId !== 'string') {
        throw new ValidationError('roomId is required and must be a string');
      }
      
      if (typeof amount !== 'number' || amount <= 0) {
        throw new ValidationError('amount must be a positive number');
      }
      
      if (!currency || typeof currency !== 'string') {
        throw new ValidationError('currency is required and must be a string');
      }
      
      if (!skillType || typeof skillType !== 'string') {
        throw new ValidationError('skillType is required and must be a string');
      }
      
      if (!description || typeof description !== 'string') {
        throw new ValidationError('description is required and must be a string');
      }
      
      const transaction = await this.coinEarningService.processSkillRoomPayment(request.body);
      reply.send(transaction);
    } catch (error) {
      if (error instanceof PaymentError) {
        reply.status(error.statusCode).send({
          error: error.message,
          errorCode: error.errorCode,
          details: error.details
        });
      } else {
        reply.status(500).send({
          error: 'Failed to process skill room payment',
          errorCode: 'INTERNAL_ERROR',
          details: (error as Error).message
        });
      }
    }
  }

  async processNexMartPayment(request: FastifyRequest<{ Body: ProcessNexMartPaymentBody }>, reply: FastifyReply) {
    try {
      // Validate request body
      if (!request.body) {
        throw new ValidationError('Request body is required');
      }
      
      const { userId, orderId, amount, currency, description } = request.body;
      
      if (!userId || typeof userId !== 'string') {
        throw new ValidationError('userId is required and must be a string');
      }
      
      if (!orderId || typeof orderId !== 'string') {
        throw new ValidationError('orderId is required and must be a string');
      }
      
      if (typeof amount !== 'number' || amount <= 0) {
        throw new ValidationError('amount must be a positive number');
      }
      
      if (!currency || typeof currency !== 'string') {
        throw new ValidationError('currency is required and must be a string');
      }
      
      if (!description || typeof description !== 'string') {
        throw new ValidationError('description is required and must be a string');
      }
      
      const transaction = await this.coinEarningService.processNexMartPayment(request.body);
      reply.send(transaction);
    } catch (error) {
      if (error instanceof PaymentError) {
        reply.status(error.statusCode).send({
          error: error.message,
          errorCode: error.errorCode,
          details: error.details
        });
      } else {
        reply.status(500).send({
          error: 'Failed to process NexMart payment',
          errorCode: 'INTERNAL_ERROR',
          details: (error as Error).message
        });
      }
    }
  }

  async processProLinkPayment(request: FastifyRequest<{ Body: ProcessProLinkPaymentBody }>, reply: FastifyReply) {
    try {
      // Validate request body
      if (!request.body) {
        throw new ValidationError('Request body is required');
      }
      
      const { userId, serviceId, amount, currency, description } = request.body;
      
      if (!userId || typeof userId !== 'string') {
        throw new ValidationError('userId is required and must be a string');
      }
      
      if (!serviceId || typeof serviceId !== 'string') {
        throw new ValidationError('serviceId is required and must be a string');
      }
      
      if (typeof amount !== 'number' || amount <= 0) {
        throw new ValidationError('amount must be a positive number');
      }
      
      if (!currency || typeof currency !== 'string') {
        throw new ValidationError('currency is required and must be a string');
      }
      
      if (!description || typeof description !== 'string') {
        throw new ValidationError('description is required and must be a string');
      }
      
      const transaction = await this.coinEarningService.processProLinkPayment(request.body);
      reply.send(transaction);
    } catch (error) {
      if (error instanceof PaymentError) {
        reply.status(error.statusCode).send({
          error: error.message,
          errorCode: error.errorCode,
          details: error.details
        });
      } else {
        reply.status(500).send({
          error: 'Failed to process ProLink payment',
          errorCode: 'INTERNAL_ERROR',
          details: (error as Error).message
        });
      }
    }
  }

  async processPixoraPayment(request: FastifyRequest<{ Body: ProcessPixoraPaymentBody }>, reply: FastifyReply) {
    try {
      // Validate request body
      if (!request.body) {
        throw new ValidationError('Request body is required');
      }
      
      const { userId, contentId, amount, currency, description } = request.body;
      
      if (!userId || typeof userId !== 'string') {
        throw new ValidationError('userId is required and must be a string');
      }
      
      if (!contentId || typeof contentId !== 'string') {
        throw new ValidationError('contentId is required and must be a string');
      }
      
      if (typeof amount !== 'number' || amount <= 0) {
        throw new ValidationError('amount must be a positive number');
      }
      
      if (!currency || typeof currency !== 'string') {
        throw new ValidationError('currency is required and must be a string');
      }
      
      if (!description || typeof description !== 'string') {
        throw new ValidationError('description is required and must be a string');
      }
      
      const transaction = await this.coinEarningService.processPixoraPayment(request.body);
      reply.send(transaction);
    } catch (error) {
      if (error instanceof PaymentError) {
        reply.status(error.statusCode).send({
          error: error.message,
          errorCode: error.errorCode,
          details: error.details
        });
      } else {
        reply.status(500).send({
          error: 'Failed to process Pixora payment',
          errorCode: 'INTERNAL_ERROR',
          details: (error as Error).message
        });
      }
    }
  }

  async getUserCoinBalance(request: FastifyRequest<{ Params: GetUserCoinBalanceParams }>, reply: FastifyReply) {
    try {
      const { userId } = request.params;
      
      if (!userId || typeof userId !== 'string') {
        throw new ValidationError('userId parameter is required and must be a string');
      }
      
      const balance = await this.coinEarningService.getUserCoinBalance(userId);
      reply.send({ userId, balance, currency: 'COINS' });
    } catch (error) {
      if (error instanceof PaymentError) {
        reply.status(error.statusCode).send({
          error: error.message,
          errorCode: error.errorCode,
          details: error.details
        });
      } else {
        reply.status(500).send({
          error: 'Failed to retrieve coin balance',
          errorCode: 'INTERNAL_ERROR',
          details: (error as Error).message
        });
      }
    }
  }
}