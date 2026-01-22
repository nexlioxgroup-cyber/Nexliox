import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { SocialGraphService } from '../../application/services/SocialGraphService';
import { FollowRequest } from '../../domain/models/FollowRequest';

/**
 * Request interface for creating a follow request
 */
interface CreateFollowRequest {
  toUserId: string;
}

/**
 * Request interface for accepting a follow request
 */
interface AcceptFollowRequest {
  requestId: string;
}

/**
 * Request interface for rejecting a follow request
 */
interface RejectFollowRequest {
  requestId: string;
}

/**
 * Controller for handling follow request operations.
 * Manages follow requests between users in the social graph.
 */
export class FollowRequestController {
  constructor(private socialGraphService: SocialGraphService) {}

  /**
   * Register all follow request-related routes with the Fastify instance.
   * @param fastify - The Fastify instance to register routes with
   */
  async registerRoutes(fastify: FastifyInstance) {
    // Create follow request
    fastify.post('/graph/follow-requests', {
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
              status: { type: 'string' },
              expiresAt: { type: 'string' },
              createdAt: { type: 'string' },
              updatedAt: { type: 'string' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Body: CreateFollowRequest, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const fromUserId = (request as any).user.id;
        
        const followRequest = await this.socialGraphService.createFollowRequest(fromUserId, request.body.toUserId);
        
        return reply.status(201).send(followRequest);
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Accept follow request
    fastify.post('/graph/follow-requests/:requestId/accept', {
      schema: {
        params: {
          type: 'object',
          required: ['requestId'],
          properties: {
            requestId: { type: 'string' }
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
    }, async (request: FastifyRequest<{ Params: { requestId: string }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        const edge = await this.socialGraphService.acceptFollowRequest(request.params.requestId);
        
        return reply.status(201).send(edge);
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Reject follow request
    fastify.post('/graph/follow-requests/:requestId/reject', {
      schema: {
        params: {
          type: 'object',
          required: ['requestId'],
          properties: {
            requestId: { type: 'string' }
          }
        },
        response: {
          204: {
            type: 'null'
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { requestId: string }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        await this.socialGraphService.rejectFollowRequest(request.params.requestId);
        
        return reply.status(204).send();
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get follow requests
    fastify.get('/graph/follow-requests', {
      schema: {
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
                status: { type: 'string' },
                expiresAt: { type: 'string' },
                createdAt: { type: 'string' },
                updatedAt: { type: 'string' }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Querystring: { limit?: number, offset?: number }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const userId = (request as any).user.id;
        
        const limit = request.query.limit || 20;
        const offset = request.query.offset || 0;
        
        const followRequests = await this.socialGraphService.getFollowRequests(userId, limit, offset);
        
        return reply.send(followRequests);
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });
  }
}