import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { SocialFeedService } from '../../application/services/SocialFeedService';
import { Like } from '../../domain/models/Like';

interface CreateLikeRequest {
  reactionType?: string;
}

export class LikeController {
  constructor(private socialFeedService: SocialFeedService) {}

  async registerRoutes(fastify: FastifyInstance) {
    // Like a post
    fastify.post('/posts/:postId/likes', {
      schema: {
        params: {
          type: 'object',
          required: ['postId'],
          properties: {
            postId: { type: 'string' }
          }
        },
        body: {
          type: 'object',
          properties: {
            reactionType: { type: 'string', enum: ['like', 'love', 'laugh', 'wow', 'sad', 'angry'] }
          }
        },
        response: {
          201: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              userId: { type: 'string' },
              targetId: { type: 'string' },
              targetType: { type: 'string' },
              reactionType: { type: 'string' },
              createdAt: { type: 'string' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { postId: string }, Body: CreateLikeRequest, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token (simplified for this example)
        const userId = 'user-id-from-token'; // In a real implementation, extract from request.user or similar
        
        const like = await this.socialFeedService.likePost(
          userId,
          request.params.postId,
          request.body.reactionType
        );
        
        return reply.status(201).send(like);
      } catch (error: any) {
        request.log.error(error);
        if (error.message === 'Post already liked by user') {
          return reply.status(409).send({ error: 'Post already liked by user' });
        }
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Unlike a post
    fastify.delete('/posts/:postId/likes', {
      schema: {
        params: {
          type: 'object',
          required: ['postId'],
          properties: {
            postId: { type: 'string' }
          }
        },
        response: {
          204: {
            type: 'null'
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { postId: string }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token (simplified for this example)
        const userId = 'user-id-from-token'; // In a real implementation, extract from request.user or similar
        
        await this.socialFeedService.unlikePost(userId, request.params.postId);
        
        return reply.status(204).send();
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Like a comment
    fastify.post('/comments/:commentId/likes', {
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
          properties: {
            reactionType: { type: 'string', enum: ['like', 'love', 'laugh', 'wow', 'sad', 'angry'] }
          }
        },
        response: {
          201: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              userId: { type: 'string' },
              targetId: { type: 'string' },
              targetType: { type: 'string' },
              reactionType: { type: 'string' },
              createdAt: { type: 'string' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { commentId: string }, Body: CreateLikeRequest, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token (simplified for this example)
        const userId = 'user-id-from-token'; // In a real implementation, extract from request.user or similar
        
        const like = await this.socialFeedService.likeComment(
          userId,
          request.params.commentId,
          request.body.reactionType
        );
        
        return reply.status(201).send(like);
      } catch (error: any) {
        request.log.error(error);
        if (error.message === 'Comment already liked by user') {
          return reply.status(409).send({ error: 'Comment already liked by user' });
        }
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Unlike a comment
    fastify.delete('/comments/:commentId/likes', {
      schema: {
        params: {
          type: 'object',
          required: ['commentId'],
          properties: {
            commentId: { type: 'string' }
          }
        },
        response: {
          204: {
            type: 'null'
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { commentId: string }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token (simplified for this example)
        const userId = 'user-id-from-token'; // In a real implementation, extract from request.user or similar
        
        await this.socialFeedService.unlikeComment(userId, request.params.commentId);
        
        return reply.status(204).send();
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get likes for a post
    fastify.get('/posts/:postId/likes', {
      schema: {
        params: {
          type: 'object',
          required: ['postId'],
          properties: {
            postId: { type: 'string' }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              data: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    userId: { type: 'string' },
                    targetId: { type: 'string' },
                    targetType: { type: 'string' },
                    reactionType: { type: 'string' },
                    createdAt: { type: 'string' }
                  }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { postId: string } }>, reply: FastifyReply) => {
      try {
        const likes = await this.socialFeedService.getLikesForPost(request.params.postId);
        
        return reply.send({
          data: likes
        });
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get likes for a comment
    fastify.get('/comments/:commentId/likes', {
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
              data: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    userId: { type: 'string' },
                    targetId: { type: 'string' },
                    targetType: { type: 'string' },
                    reactionType: { type: 'string' },
                    createdAt: { type: 'string' }
                  }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { commentId: string } }>, reply: FastifyReply) => {
      try {
        const likes = await this.socialFeedService.getLikesForComment(request.params.commentId);
        
        return reply.send({
          data: likes
        });
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });
  }
}