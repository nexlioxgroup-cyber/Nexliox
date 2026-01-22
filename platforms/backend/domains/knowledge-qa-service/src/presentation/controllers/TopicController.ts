import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { TopicService } from '@application/services/TopicService';
import { AuthMiddleware } from '@infrastructure/security/AuthMiddleware';
import { RBACService, UserRole, Permission } from '@infrastructure/security/RBACService';

interface CreateTopicRequest {
  Body: {
    name: string;
    description: string;
  }
}

interface GetTopicRequest {
  Params: {
    id: string;
  }
}

interface UpdateTopicRequest {
  Params: {
    id: string;
  }
  Body: {
    name?: string;
    description?: string;
  }
}

interface DeleteTopicRequest {
  Params: {
    id: string;
  }
}

interface GetAllTopicsRequest {
  Querystring: {
    limit?: string;
    offset?: string;
  }
}

interface GetQuestionsByTopicRequest {
  Params: {
    topicId: string;
  }
  Querystring: {
    limit?: string;
    offset?: string;
  }
}

interface FollowTopicRequest {
  Params: {
    id: string;
  }
}

interface UnfollowTopicRequest {
  Params: {
    id: string;
  }
}

export class TopicController {
  private authMiddleware: AuthMiddleware;
  private rbacService: RBACService;
  
  constructor(private topicService: TopicService) {
    this.authMiddleware = new AuthMiddleware();
    this.rbacService = new RBACService();
  }

  async registerRoutes(app: FastifyInstance): Promise<void> {
    // Public routes
    app.get('/qa/topics/:id', this.getTopic.bind(this));
    app.get('/qa/topics', this.getAllTopics.bind(this));
    app.get('/qa/topics/:topicId/questions', this.getQuestionsByTopic.bind(this));
    
    // Authenticated routes for following/unfollowing
    app.post('/qa/topics/:id/follow', {
      preHandler: this.authMiddleware.authorize([UserRole.USER, UserRole.EXPERT, UserRole.MODERATOR, UserRole.ADMIN])
    }, (request, reply) => this.followTopic(request as FastifyRequest<FollowTopicRequest>, reply));
    
    app.post('/qa/topics/:id/unfollow', {
      preHandler: this.authMiddleware.authorize([UserRole.USER, UserRole.EXPERT, UserRole.MODERATOR, UserRole.ADMIN])
    }, (request, reply) => this.unfollowTopic(request as FastifyRequest<UnfollowTopicRequest>, reply));
    
    // Admin-only routes for topic management
    app.post('/qa/topics', {
      preHandler: this.authMiddleware.authorize([UserRole.MODERATOR, UserRole.ADMIN])
    }, (request, reply) => this.createTopic(request as FastifyRequest<CreateTopicRequest>, reply));
    
    app.patch('/qa/topics/:id', {
      preHandler: this.authMiddleware.authorize([UserRole.MODERATOR, UserRole.ADMIN])
    }, (request, reply) => this.updateTopic(request as FastifyRequest<UpdateTopicRequest>, reply));
    
    app.delete('/qa/topics/:id', {
      preHandler: this.authMiddleware.authorize([UserRole.MODERATOR, UserRole.ADMIN])
    }, (request, reply) => this.deleteTopic(request as FastifyRequest<DeleteTopicRequest>, reply));
  }

  async createTopic(request: FastifyRequest<CreateTopicRequest>, reply: FastifyReply): Promise<void> {
    try {
      const topic = await this.topicService.createTopic({
        name: request.body.name,
        description: request.body.description
      });
      
      await reply.status(201).send(topic);
    } catch (error: any) {
      await reply.status(400).send({
        error: 'Bad Request',
        message: error.message
      });
    }
  }

  async getTopic(request: FastifyRequest<GetTopicRequest>, reply: FastifyReply): Promise<void> {
    try {
      const topic = await this.topicService.getTopicById(request.params.id);
      
      if (!topic) {
        await reply.status(404).send({
          error: 'Not Found',
          message: `Topic with id ${request.params.id} not found`
        });
        return;
      }
      
      await reply.send(topic);
    } catch (error: any) {
      await reply.status(500).send({
        error: 'Internal Server Error',
        message: error.message
      });
    }
  }

  async updateTopic(request: FastifyRequest<UpdateTopicRequest>, reply: FastifyReply): Promise<void> {
    try {
      const topic = await this.topicService.updateTopic({
        id: request.params.id,
        name: request.body.name,
        description: request.body.description
      });
      
      await reply.send(topic);
    } catch (error: any) {
      if (error.message.includes('not found')) {
        await reply.status(404).send({
          error: 'Not Found',
          message: error.message
        });
      } else {
        await reply.status(400).send({
          error: 'Bad Request',
          message: error.message
        });
      }
    }
  }

  async deleteTopic(request: FastifyRequest<DeleteTopicRequest>, reply: FastifyReply): Promise<void> {
    try {
      const result = await this.topicService.deleteTopic(request.params.id);
      
      if (!result) {
        await reply.status(404).send({
          error: 'Not Found',
          message: `Topic with id ${request.params.id} not found`
        });
        return;
      }
      
      await reply.status(204).send();
    } catch (error: any) {
      await reply.status(500).send({
        error: 'Internal Server Error',
        message: error.message
      });
    }
  }

  async getAllTopics(request: FastifyRequest<GetAllTopicsRequest>, reply: FastifyReply): Promise<void> {
    try {
      const limit = request.query.limit ? parseInt(request.query.limit, 10) : 50;
      const offset = request.query.offset ? parseInt(request.query.offset, 10) : 0;
      
      const topics = await this.topicService.getAllTopics(limit, offset);
      
      await reply.send(topics);
    } catch (error: any) {
      await reply.status(500).send({
        error: 'Internal Server Error',
        message: error.message
      });
    }
  }

  async getQuestionsByTopic(request: FastifyRequest<GetQuestionsByTopicRequest>, reply: FastifyReply): Promise<void> {
    try {
      // This would typically be handled by the QuestionService
      // For now, we'll return an empty array as a placeholder
      await reply.send([]);
    } catch (error: any) {
      await reply.status(500).send({
        error: 'Internal Server Error',
        message: error.message
      });
    }
  }

  async followTopic(request: FastifyRequest<FollowTopicRequest>, reply: FastifyReply): Promise<void> {
    try {
      // Get the userId from the authenticated user
      const userId = (request as any).user.id;
      
      const followersCount = await this.topicService.followTopic(request.params.id, userId);
      
      await reply.send({
        topicId: request.params.id,
        followersCount
      });
    } catch (error: any) {
      if (error.message.includes('not found')) {
        await reply.status(404).send({
          error: 'Not Found',
          message: error.message
        });
      } else {
        await reply.status(400).send({
          error: 'Bad Request',
          message: error.message
        });
      }
    }
  }

  async unfollowTopic(request: FastifyRequest<UnfollowTopicRequest>, reply: FastifyReply): Promise<void> {
    try {
      // Get the userId from the authenticated user
      const userId = (request as any).user.id;
      
      const followersCount = await this.topicService.unfollowTopic(request.params.id, userId);
      
      await reply.send({
        topicId: request.params.id,
        followersCount
      });
    } catch (error: any) {
      if (error.message.includes('not found')) {
        await reply.status(404).send({
          error: 'Not Found',
          message: error.message
        });
      } else {
        await reply.status(400).send({
          error: 'Bad Request',
          message: error.message
        });
      }
    }
  }
}