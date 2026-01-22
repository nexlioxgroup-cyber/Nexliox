import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { ReputationService } from '@application/services/ReputationService';
import { AuthMiddleware } from '@infrastructure/security/AuthMiddleware';
import { RBACService, UserRole, Permission } from '@infrastructure/security/RBACService';

interface GetReputationRequest {
  Params: {
    userId: string;
  }
}

interface GetTopUsersRequest {
  Querystring: {
    limit?: string;
  }
}

interface CheckExpertStatusRequest {
  Params: {
    userId: string;
  }
}

export class ReputationController {
  private authMiddleware: AuthMiddleware;
  private rbacService: RBACService;
  
  constructor(private reputationService: ReputationService) {
    this.authMiddleware = new AuthMiddleware();
    this.rbacService = new RBACService();
  }

  async registerRoutes(app: FastifyInstance): Promise<void> {
    // Public routes for viewing reputation
    app.get('/qa/reputation/top', this.getTopUsers.bind(this));
    
    // Authenticated routes
    app.get('/qa/reputation/:userId', {
      preHandler: this.authMiddleware.authorize([UserRole.USER, UserRole.EXPERT, UserRole.MODERATOR, UserRole.ADMIN])
    }, (request, reply) => this.getReputation(request as FastifyRequest<GetReputationRequest>, reply));
    
    app.get('/qa/reputation/:userId/is-expert', {
      preHandler: this.authMiddleware.authorize([UserRole.USER, UserRole.EXPERT, UserRole.MODERATOR, UserRole.ADMIN])
    }, (request, reply) => this.checkExpertStatus(request as FastifyRequest<CheckExpertStatusRequest>, reply));
  }

  async getReputation(request: FastifyRequest<GetReputationRequest>, reply: FastifyReply): Promise<void> {
    try {
      const reputation = await this.reputationService.getReputationByUserId(request.params.userId);
      
      if (!reputation) {
        await reply.status(404).send({
          error: 'Not Found',
          message: `Reputation for user with id ${request.params.userId} not found`
        });
        return;
      }
      
      await reply.send(reputation);
    } catch (error: any) {
      await reply.status(500).send({
        error: 'Internal Server Error',
        message: error.message
      });
    }
  }

  async getTopUsers(request: FastifyRequest<GetTopUsersRequest>, reply: FastifyReply): Promise<void> {
    try {
      const limit = request.query.limit ? parseInt(request.query.limit, 10) : 10;
      
      const topUsers = await this.reputationService.getTopUsers(limit);
      
      await reply.send(topUsers);
    } catch (error: any) {
      await reply.status(500).send({
        error: 'Internal Server Error',
        message: error.message
      });
    }
  }

  async checkExpertStatus(request: FastifyRequest<CheckExpertStatusRequest>, reply: FastifyReply): Promise<void> {
    try {
      const reputation = await this.reputationService.getReputationByUserId(request.params.userId);
      
      if (!reputation) {
        await reply.status(404).send({
          error: 'Not Found',
          message: `Reputation for user with id ${request.params.userId} not found`
        });
        return;
      }
      
      const isExpert = await this.reputationService.isExpert(reputation);
      
      await reply.send({
        userId: request.params.userId,
        isExpert,
        score: reputation.score
      });
    } catch (error: any) {
      await reply.status(500).send({
        error: 'Internal Server Error',
        message: error.message
      });
    }
  }
}