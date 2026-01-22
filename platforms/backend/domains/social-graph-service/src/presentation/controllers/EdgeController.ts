import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { SocialGraphService } from '../../application/services/SocialGraphService';
import { Edge } from '../../domain/models/Edge';

/**
 * Request interface for following a user
 */
interface FollowUserRequest {
  toUserId: string;
}

/**
 * Request interface for blocking a user
 */
interface BlockUserRequest {
  toUserId: string;
}

/**
 * Request interface for muting a user
 */
interface MuteUserRequest {
  toUserId: string;
}

/**
 * Controller for handling edge-related operations such as follow, block, and mute.
 * Manages user relationships in the social graph.
 */
export class EdgeController {
  constructor(private socialGraphService: SocialGraphService) {}

  /**
   * Register all edge-related routes with the Fastify instance.
   * @param fastify - The Fastify instance to register routes with
   */
  async registerRoutes(fastify: FastifyInstance) {
    // Follow a user
    fastify.post('/graph/follow', {
      schema: {
        body: {
          type: 'object',
          required: ['toUserId'],
          properties: {
            toUserId: { type: 'string' }
          }
        },
        response: {
          201: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              fromUserId: { type: 'string' },
              toUserId: { type: 'string' },
              type: { type: 'string' },
              metadata: { type: 'object' },
              createdAt: { type: 'string' },
              updatedAt: { type: 'string' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Body: FollowUserRequest, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const fromUserId = (request as any).user.id;
        
        const edge = await this.socialGraphService.followUser(fromUserId, request.body.toUserId);
        
        return reply.status(201).send(edge);
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Unfollow a user
    fastify.post('/graph/unfollow', {
      schema: {
        body: {
          type: 'object',
          required: ['toUserId'],
          properties: {
            toUserId: { type: 'string' }
          }
        },
        response: {
          204: {
            type: 'null'
          }
        }
      }
    }, async (request: FastifyRequest<{ Body: FollowUserRequest, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const fromUserId = (request as any).user.id;
        
        await this.socialGraphService.unfollowUser(fromUserId, request.body.toUserId);
        
        return reply.status(204).send();
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Block a user
    fastify.post('/graph/block', {
      schema: {
        body: {
          type: 'object',
          required: ['toUserId'],
          properties: {
            toUserId: { type: 'string' }
          }
        },
        response: {
          201: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              fromUserId: { type: 'string' },
              toUserId: { type: 'string' },
              type: { type: 'string' },
              metadata: { type: 'object' },
              createdAt: { type: 'string' },
              updatedAt: { type: 'string' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Body: BlockUserRequest, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const fromUserId = (request as any).user.id;
        
        const edge = await this.socialGraphService.blockUser(fromUserId, request.body.toUserId);
        
        return reply.status(201).send(edge);
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Unblock a user
    fastify.post('/graph/unblock', {
      schema: {
        body: {
          type: 'object',
          required: ['toUserId'],
          properties: {
            toUserId: { type: 'string' }
          }
        },
        response: {
          204: {
            type: 'null'
          }
        }
      }
    }, async (request: FastifyRequest<{ Body: BlockUserRequest, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const fromUserId = (request as any).user.id;
        
        await this.socialGraphService.unblockUser(fromUserId, request.body.toUserId);
        
        return reply.status(204).send();
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Mute a user
    fastify.post('/graph/mute', {
      schema: {
        body: {
          type: 'object',
          required: ['toUserId'],
          properties: {
            toUserId: { type: 'string' }
          }
        },
        response: {
          201: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              fromUserId: { type: 'string' },
              toUserId: { type: 'string' },
              type: { type: 'string' },
              metadata: { type: 'object' },
              createdAt: { type: 'string' },
              updatedAt: { type: 'string' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Body: MuteUserRequest, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const fromUserId = (request as any).user.id;
        
        const edge = await this.socialGraphService.muteUser(fromUserId, request.body.toUserId);
        
        return reply.status(201).send(edge);
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Unmute a user
    fastify.post('/graph/unmute', {
      schema: {
        body: {
          type: 'object',
          required: ['toUserId'],
          properties: {
            toUserId: { type: 'string' }
          }
        },
        response: {
          204: {
            type: 'null'
          }
        }
      }
    }, async (request: FastifyRequest<{ Body: MuteUserRequest, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const fromUserId = (request as any).user.id;
        
        await this.socialGraphService.unmuteUser(fromUserId, request.body.toUserId);
        
        return reply.status(204).send();
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get followers
    fastify.get('/graph/:userId/followers', {
      schema: {
        params: {
          type: 'object',
          required: ['userId'],
          properties: {
            userId: { type: 'string' }
          }
        },
        querystring: {
          type: 'object',
          properties: {
            limit: { type: 'number', default: 20 },
            offset: { type: 'number', default: 0 }
          }
        },
        response: {
          200: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                fromUserId: { type: 'string' },
                toUserId: { type: 'string' },
                type: { type: 'string' },
                metadata: { type: 'object' },
                createdAt: { type: 'string' },
                updatedAt: { type: 'string' }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { userId: string }, Querystring: { limit?: number, offset?: number } }>, reply: FastifyReply) => {
      try {
        const limit = request.query.limit || 20;
        const offset = request.query.offset || 0;
        
        const edges = await this.socialGraphService.getFollowers(request.params.userId, limit, offset);
        
        return reply.send(edges);
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get following
    fastify.get('/graph/:userId/following', {
      schema: {
        params: {
          type: 'object',
          required: ['userId'],
          properties: {
            userId: { type: 'string' }
          }
        },
        querystring: {
          type: 'object',
          properties: {
            limit: { type: 'number', default: 20 },
            offset: { type: 'number', default: 0 }
          }
        },
        response: {
          200: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                fromUserId: { type: 'string' },
                toUserId: { type: 'string' },
                type: { type: 'string' },
                metadata: { type: 'object' },
                createdAt: { type: 'string' },
                updatedAt: { type: 'string' }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { userId: string }, Querystring: { limit?: number, offset?: number } }>, reply: FastifyReply) => {
      try {
        const limit = request.query.limit || 20;
        const offset = request.query.offset || 0;
        
        const edges = await this.socialGraphService.getFollowing(request.params.userId, limit, offset);
        
        return reply.send(edges);
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get mutuals
    fastify.get('/graph/:userId/mutuals', {
      schema: {
        params: {
          type: 'object',
          required: ['userId'],
          properties: {
            userId: { type: 'string' }
          }
        },
        querystring: {
          type: 'object',
          properties: {
            limit: { type: 'number', default: 20 },
            offset: { type: 'number', default: 0 }
          }
        },
        response: {
          200: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                fromUserId: { type: 'string' },
                toUserId: { type: 'string' },
                type: { type: 'string' },
                metadata: { type: 'object' },
                createdAt: { type: 'string' },
                updatedAt: { type: 'string' }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { userId: string }, Querystring: { limit?: number, offset?: number } }>, reply: FastifyReply) => {
      try {
        const limit = request.query.limit || 20;
        const offset = request.query.offset || 0;
        
        const edges = await this.socialGraphService.getMutuals(request.params.userId, limit, offset);
        
        return reply.send(edges);
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get suggestions
    fastify.get('/graph/suggestions/:userId', {
      schema: {
        params: {
          type: 'object',
          required: ['userId'],
          properties: {
            userId: { type: 'string' }
          }
        },
        querystring: {
          type: 'object',
          properties: {
            limit: { type: 'number', default: 20 }
          }
        },
        response: {
          200: {
            type: 'array',
            items: {
              type: 'string'
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { userId: string }, Querystring: { limit?: number } }>, reply: FastifyReply) => {
      try {
        const limit = request.query.limit || 20;
        
        const suggestions = await this.socialGraphService.getSuggestions(request.params.userId, limit);
        
        return reply.send(suggestions);
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get counter
    fastify.get('/graph/:userId/counter', {
      schema: {
        params: {
          type: 'object',
          required: ['userId'],
          properties: {
            userId: { type: 'string' }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              userId: { type: 'string' },
              followersCount: { type: 'number' },
              followingCount: { type: 'number' },
              blockedCount: { type: 'number' },
              updatedAt: { type: 'string' }
            },
            nullable: true
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { userId: string } }>, reply: FastifyReply) => {
      try {
        const counter = await this.socialGraphService.getCounter(request.params.userId);
        
        return reply.send(counter);
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });
  }
}