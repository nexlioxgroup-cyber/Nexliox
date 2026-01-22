import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { SocialFeedService } from '../../application/services/SocialFeedService';
import { AdvancedComment } from '../../domain/models/AdvancedComment';

interface AddLikeReasonRequest {
  reason: string;
}

interface AddDislikeReasonRequest {
  reason: string;
}

interface AddOpinionRequest {
  opinion: string;
}

export class AdvancedCommentController {
  constructor(private socialFeedService: SocialFeedService) {}

  async registerRoutes(fastify: FastifyInstance) {
    // Add like reason to a comment
    fastify.post('/comments/:commentId/like-reason', {
      schema: {
        params: {
          type: 'object',
          required: ['commentId'],
          properties: {
            commentId: { type: 'string' }
          }
        },
        body: {
          type: 'object',
          required: ['reason'],
          properties: {
            reason: { type: 'string', minLength: 1, maxLength: 200 }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              postId: { type: 'string' },
              userId: { type: 'string' },
              parentCommentId: { type: 'string' },
              content: { type: 'string' },
              likesCount: { type: 'number' },
              repliesCount: { type: 'number' },
              likeReason: { type: 'string' },
              dislikeReason: { type: 'string' },
              opinion: { type: 'string' },
              likeReasonsCount: { type: 'number' },
              dislikeReasonsCount: { type: 'number' },
              opinionsCount: { type: 'number' },
              createdAt: { type: 'string' },
              updatedAt: { type: 'string' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { commentId: string }, Body: AddLikeReasonRequest, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token (simplified for this example)
        const userId = 'user-id-from-token'; // In a real implementation, extract from request.user or similar
        
        const { reason } = request.body;
        
        const comment = await this.socialFeedService.addLikeReason(request.params.commentId, userId, reason);
        
        return reply.send(comment);
      } catch (error: any) {
        request.log.error(error);
        if (error.message === 'Comment not found') {
          return reply.status(404).send({ error: 'Comment not found' });
        }
        if (error.message === 'User already added a like reason for this comment') {
          return reply.status(409).send({ error: 'User already added a like reason for this comment' });
        }
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Add dislike reason to a comment
    fastify.post('/comments/:commentId/dislike-reason', {
      schema: {
        params: {
          type: 'object',
          required: ['commentId'],
          properties: {
            commentId: { type: 'string' }
          }
        },
        body: {
          type: 'object',
          required: ['reason'],
          properties: {
            reason: { type: 'string', minLength: 1, maxLength: 200 }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              postId: { type: 'string' },
              userId: { type: 'string' },
              parentCommentId: { type: 'string' },
              content: { type: 'string' },
              likesCount: { type: 'number' },
              repliesCount: { type: 'number' },
              likeReason: { type: 'string' },
              dislikeReason: { type: 'string' },
              opinion: { type: 'string' },
              likeReasonsCount: { type: 'number' },
              dislikeReasonsCount: { type: 'number' },
              opinionsCount: { type: 'number' },
              createdAt: { type: 'string' },
              updatedAt: { type: 'string' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { commentId: string }, Body: AddDislikeReasonRequest, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token (simplified for this example)
        const userId = 'user-id-from-token'; // In a real implementation, extract from request.user or similar
        
        const { reason } = request.body;
        
        const comment = await this.socialFeedService.addDislikeReason(request.params.commentId, userId, reason);
        
        return reply.send(comment);
      } catch (error: any) {
        request.log.error(error);
        if (error.message === 'Comment not found') {
          return reply.status(404).send({ error: 'Comment not found' });
        }
        if (error.message === 'User already added a dislike reason for this comment') {
          return reply.status(409).send({ error: 'User already added a dislike reason for this comment' });
        }
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Add opinion to a comment
    fastify.post('/comments/:commentId/opinion', {
      schema: {
        params: {
          type: 'object',
          required: ['commentId'],
          properties: {
            commentId: { type: 'string' }
          }
        },
        body: {
          type: 'object',
          required: ['opinion'],
          properties: {
            opinion: { type: 'string', minLength: 1, maxLength: 500 }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              postId: { type: 'string' },
              userId: { type: 'string' },
              parentCommentId: { type: 'string' },
              content: { type: 'string' },
              likesCount: { type: 'number' },
              repliesCount: { type: 'number' },
              likeReason: { type: 'string' },
              dislikeReason: { type: 'string' },
              opinion: { type: 'string' },
              likeReasonsCount: { type: 'number' },
              dislikeReasonsCount: { type: 'number' },
              opinionsCount: { type: 'number' },
              createdAt: { type: 'string' },
              updatedAt: { type: 'string' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { commentId: string }, Body: AddOpinionRequest, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token (simplified for this example)
        const userId = 'user-id-from-token'; // In a real implementation, extract from request.user or similar
        
        const { opinion } = request.body;
        
        const comment = await this.socialFeedService.addOpinion(request.params.commentId, userId, opinion);
        
        return reply.send(comment);
      } catch (error: any) {
        request.log.error(error);
        if (error.message === 'Comment not found') {
          return reply.status(404).send({ error: 'Comment not found' });
        }
        if (error.message === 'User already added an opinion for this comment') {
          return reply.status(409).send({ error: 'User already added an opinion for this comment' });
        }
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get advanced comment by ID
    fastify.get('/comments/:commentId/advanced', {
      schema: {
        params: {
          type: 'object',
          required: ['commentId'],
          properties: {
            commentId: { type: 'string' }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              postId: { type: 'string' },
              userId: { type: 'string' },
              parentCommentId: { type: 'string' },
              content: { type: 'string' },
              likesCount: { type: 'number' },
              repliesCount: { type: 'number' },
              likeReason: { type: 'string' },
              dislikeReason: { type: 'string' },
              opinion: { type: 'string' },
              likeReasonsCount: { type: 'number' },
              dislikeReasonsCount: { type: 'number' },
              opinionsCount: { type: 'number' },
              createdAt: { type: 'string' },
              updatedAt: { type: 'string' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { commentId: string } }>, reply: FastifyReply) => {
      try {
        const comment = await this.socialFeedService.getAdvancedCommentById(request.params.commentId);
        
        if (!comment) {
          return reply.status(404).send({ error: 'Comment not found' });
        }
        
        return reply.send(comment);
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });
  }
}