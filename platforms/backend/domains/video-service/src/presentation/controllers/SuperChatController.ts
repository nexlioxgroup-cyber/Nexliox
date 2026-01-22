import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { VideoService } from '../../application/services/VideoService';
import { SuperChat, Tip } from '../../domain/models/SuperChat';
import { withSpan, addSpanAttributes } from '../../infrastructure/observability/tracing';

// Define the authenticated request type
interface AuthenticatedRequest extends FastifyRequest {
  user?: {
    id: string;
    [key: string]: any;
  };
}

interface CreateSuperChatRequest {
  videoId: string;
  amount: number;
  currency: string;
  message: string;
  isSticker: boolean;
  stickerId?: string;
}

interface CreateTipRequest {
  videoId: string;
  toUserId: string;
  amount: number;
  currency: string;
  message: string;
}

export class SuperChatController {
  constructor(private videoService: VideoService) {}

  async registerRoutes(fastify: FastifyInstance) {
    // Create a SuperChat
    fastify.post('/superchats', {
      schema: {
        body: {
          type: 'object',
          required: ['videoId', 'amount', 'currency'],
          properties: {
            videoId: { type: 'string', format: 'uuid' },
            amount: { type: 'number', minimum: 0.01 },
            currency: { type: 'string', minLength: 3, maxLength: 3 },
            message: { type: 'string', maxLength: 500 },
            isSticker: { type: 'boolean', default: false },
            stickerId: { type: 'string' }
          }
        },
        response: {
          201: {
            type: 'object',
            properties: {
              superChat: {
                type: 'object',
                properties: {
                  id: { type: 'string', format: 'uuid' },
                  videoId: { type: 'string', format: 'uuid' },
                  userId: { type: 'string', format: 'uuid' },
                  amount: { type: 'number' },
                  currency: { type: 'string' },
                  message: { type: 'string' },
                  isSticker: { type: 'boolean' },
                  stickerId: { type: 'string' },
                  paymentIntentId: { type: 'string' },
                  status: { type: 'string', enum: ['completed', 'failed'] },
                  createdAt: { type: 'string', format: 'date-time' },
                  updatedAt: { type: 'string', format: 'date-time' }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Body: CreateSuperChatRequest, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const userId = (request as AuthenticatedRequest).user?.id;
        if (!userId) {
          return reply.status(401).send({ error: 'Unauthorized', message: 'User ID not found in token' });
        }

        const superChatData = {
          videoId: request.body.videoId,
          userId,
          amount: request.body.amount,
          currency: request.body.currency,
          message: request.body.message,
          timestamp: new Date(),
          isSticker: request.body.isSticker,
          stickerId: request.body.stickerId
        };

        const superChat = await withSpan('SuperChatController.createSuperChat', async () => {
          addSpanAttributes({
            'video.id': request.body.videoId,
            'user.id': userId,
            'superchat.amount': request.body.amount,
            'superchat.currency': request.body.currency
          });
          
          return await this.videoService.createSuperChat(superChatData);
        });

        return reply.status(201).send({ superChat });
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error', message: (error as Error).message });
      }
    });

    // Get a SuperChat by ID
    fastify.get('/superchats/:id', {
      schema: {
        params: {
          type: 'object',
          required: ['id'],
          properties: {
            id: { type: 'string', format: 'uuid' }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              superChat: {
                type: 'object',
                properties: {
                  id: { type: 'string', format: 'uuid' },
                  videoId: { type: 'string', format: 'uuid' },
                  userId: { type: 'string', format: 'uuid' },
                  amount: { type: 'number' },
                  currency: { type: 'string' },
                  message: { type: 'string' },
                  isSticker: { type: 'boolean' },
                  stickerId: { type: 'string' },
                  paymentIntentId: { type: 'string' },
                  status: { type: 'string', enum: ['completed', 'failed'] },
                  createdAt: { type: 'string', format: 'date-time' },
                  updatedAt: { type: 'string', format: 'date-time' }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { id: string }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        const superChat = await withSpan('SuperChatController.getSuperChatById', async () => {
          addSpanAttributes({
            'superchat.id': request.params.id
          });
          
          return await this.videoService.getSuperChatById(request.params.id);
        });
        
        if (!superChat) {
          return reply.status(404).send({ error: 'Not Found', message: 'SuperChat not found' });
        }

        return reply.send({ superChat });
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get SuperChats for a video
    fastify.get('/videos/:videoId/superchats', {
      schema: {
        params: {
          type: 'object',
          required: ['videoId'],
          properties: {
            videoId: { type: 'string', format: 'uuid' }
          }
        },
        querystring: {
          type: 'object',
          properties: {
            limit: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
            offset: { type: 'integer', minimum: 0, default: 0 }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              superChats: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string', format: 'uuid' },
                    videoId: { type: 'string', format: 'uuid' },
                    userId: { type: 'string', format: 'uuid' },
                    amount: { type: 'number' },
                    currency: { type: 'string' },
                    message: { type: 'string' },
                    isSticker: { type: 'boolean' },
                    stickerId: { type: 'string' },
                    paymentIntentId: { type: 'string' },
                    status: { type: 'string', enum: ['completed', 'failed'] },
                    createdAt: { type: 'string', format: 'date-time' },
                    updatedAt: { type: 'string', format: 'date-time' }
                  }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { videoId: string }, Querystring: { limit?: number; offset?: number }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        const limit = request.query.limit || 20;
        const offset = request.query.offset || 0;

        const superChats = await withSpan('SuperChatController.getSuperChatsByVideoId', async () => {
          addSpanAttributes({
            'video.id': request.params.videoId,
            'query.limit': limit,
            'query.offset': offset
          });
          
          return await this.videoService.getSuperChatsByVideoId(request.params.videoId, limit, offset);
        });

        return reply.send({ superChats });
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get SuperChats for a user
    fastify.get('/users/:userId/superchats', {
      schema: {
        params: {
          type: 'object',
          required: ['userId'],
          properties: {
            userId: { type: 'string', format: 'uuid' }
          }
        },
        querystring: {
          type: 'object',
          properties: {
            limit: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
            offset: { type: 'integer', minimum: 0, default: 0 }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              superChats: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string', format: 'uuid' },
                    videoId: { type: 'string', format: 'uuid' },
                    userId: { type: 'string', format: 'uuid' },
                    amount: { type: 'number' },
                    currency: { type: 'string' },
                    message: { type: 'string' },
                    isSticker: { type: 'boolean' },
                    stickerId: { type: 'string' },
                    paymentIntentId: { type: 'string' },
                    status: { type: 'string', enum: ['completed', 'failed'] },
                    createdAt: { type: 'string', format: 'date-time' },
                    updatedAt: { type: 'string', format: 'date-time' }
                  }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { userId: string }, Querystring: { limit?: number; offset?: number }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const userId = (request as AuthenticatedRequest).user?.id;
        if (!userId) {
          return reply.status(401).send({ error: 'Unauthorized', message: 'User ID not found in token' });
        }

        // Check if user is requesting their own data
        if (request.params.userId !== userId) {
          return reply.status(403).send({ error: 'Forbidden', message: 'You can only view your own SuperChats' });
        }

        const limit = request.query.limit || 20;
        const offset = request.query.offset || 0;

        const superChats = await withSpan('SuperChatController.getSuperChatsByUserId', async () => {
          addSpanAttributes({
            'user.id': userId,
            'query.limit': limit,
            'query.offset': offset
          });
          
          return await this.videoService.getSuperChatsByUserId(userId, limit, offset);
        });

        return reply.send({ superChats });
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get total SuperChat amount for a video
    fastify.get('/videos/:videoId/superchats/total', {
      schema: {
        params: {
          type: 'object',
          required: ['videoId'],
          properties: {
            videoId: { type: 'string', format: 'uuid' }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              totalAmount: { type: 'number' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { videoId: string }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        const totalAmount = await withSpan('SuperChatController.getTotalSuperChatAmountForVideo', async () => {
          addSpanAttributes({
            'video.id': request.params.videoId
          });
          
          return await this.videoService.getTotalSuperChatAmountForVideo(request.params.videoId);
        });

        return reply.send({ totalAmount });
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Create a Tip
    fastify.post('/tips', {
      schema: {
        body: {
          type: 'object',
          required: ['videoId', 'toUserId', 'amount', 'currency'],
          properties: {
            videoId: { type: 'string', format: 'uuid' },
            toUserId: { type: 'string', format: 'uuid' },
            amount: { type: 'number', minimum: 0.01 },
            currency: { type: 'string', minLength: 3, maxLength: 3 },
            message: { type: 'string', maxLength: 500 }
          }
        },
        response: {
          201: {
            type: 'object',
            properties: {
              tip: {
                type: 'object',
                properties: {
                  id: { type: 'string', format: 'uuid' },
                  videoId: { type: 'string', format: 'uuid' },
                  fromUserId: { type: 'string', format: 'uuid' },
                  toUserId: { type: 'string', format: 'uuid' },
                  amount: { type: 'number' },
                  currency: { type: 'string' },
                  message: { type: 'string' },
                  paymentIntentId: { type: 'string' },
                  status: { type: 'string', enum: ['completed', 'failed'] },
                  createdAt: { type: 'string', format: 'date-time' },
                  updatedAt: { type: 'string', format: 'date-time' }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Body: CreateTipRequest, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const fromUserId = (request as AuthenticatedRequest).user?.id;
        if (!fromUserId) {
          return reply.status(401).send({ error: 'Unauthorized', message: 'User ID not found in token' });
        }

        const tipData = {
          videoId: request.body.videoId,
          fromUserId,
          toUserId: request.body.toUserId,
          amount: request.body.amount,
          currency: request.body.currency,
          message: request.body.message,
          timestamp: new Date()
        };

        const tip = await withSpan('SuperChatController.createTip', async () => {
          addSpanAttributes({
            'video.id': request.body.videoId,
            'user.fromUserId': fromUserId,
            'user.toUserId': request.body.toUserId,
            'tip.amount': request.body.amount,
            'tip.currency': request.body.currency
          });
          
          return await this.videoService.createTip(tipData);
        });

        return reply.status(201).send({ tip });
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error', message: (error as Error).message });
      }
    });

    // Get a Tip by ID
    fastify.get('/tips/:id', {
      schema: {
        params: {
          type: 'object',
          required: ['id'],
          properties: {
            id: { type: 'string', format: 'uuid' }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              tip: {
                type: 'object',
                properties: {
                  id: { type: 'string', format: 'uuid' },
                  videoId: { type: 'string', format: 'uuid' },
                  fromUserId: { type: 'string', format: 'uuid' },
                  toUserId: { type: 'string', format: 'uuid' },
                  amount: { type: 'number' },
                  currency: { type: 'string' },
                  message: { type: 'string' },
                  paymentIntentId: { type: 'string' },
                  status: { type: 'string', enum: ['completed', 'failed'] },
                  createdAt: { type: 'string', format: 'date-time' },
                  updatedAt: { type: 'string', format: 'date-time' }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { id: string }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        const tip = await withSpan('SuperChatController.getTipById', async () => {
          addSpanAttributes({
            'tip.id': request.params.id
          });
          
          return await this.videoService.getTipById(request.params.id);
        });
        
        if (!tip) {
          return reply.status(404).send({ error: 'Not Found', message: 'Tip not found' });
        }

        return reply.send({ tip });
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get Tips for a video
    fastify.get('/videos/:videoId/tips', {
      schema: {
        params: {
          type: 'object',
          required: ['videoId'],
          properties: {
            videoId: { type: 'string', format: 'uuid' }
          }
        },
        querystring: {
          type: 'object',
          properties: {
            limit: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
            offset: { type: 'integer', minimum: 0, default: 0 }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              tips: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string', format: 'uuid' },
                    videoId: { type: 'string', format: 'uuid' },
                    fromUserId: { type: 'string', format: 'uuid' },
                    toUserId: { type: 'string', format: 'uuid' },
                    amount: { type: 'number' },
                    currency: { type: 'string' },
                    message: { type: 'string' },
                    paymentIntentId: { type: 'string' },
                    status: { type: 'string', enum: ['completed', 'failed'] },
                    createdAt: { type: 'string', format: 'date-time' },
                    updatedAt: { type: 'string', format: 'date-time' }
                  }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { videoId: string }, Querystring: { limit?: number; offset?: number }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        const limit = request.query.limit || 20;
        const offset = request.query.offset || 0;

        const tips = await withSpan('SuperChatController.getTipsByVideoId', async () => {
          addSpanAttributes({
            'video.id': request.params.videoId,
            'query.limit': limit,
            'query.offset': offset
          });
          
          return await this.videoService.getTipsByVideoId(request.params.videoId, limit, offset);
        });

        return reply.send({ tips });
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get Tips sent by a user
    fastify.get('/users/:userId/tips/sent', {
      schema: {
        params: {
          type: 'object',
          required: ['userId'],
          properties: {
            userId: { type: 'string', format: 'uuid' }
          }
        },
        querystring: {
          type: 'object',
          properties: {
            limit: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
            offset: { type: 'integer', minimum: 0, default: 0 }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              tips: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string', format: 'uuid' },
                    videoId: { type: 'string', format: 'uuid' },
                    fromUserId: { type: 'string', format: 'uuid' },
                    toUserId: { type: 'string', format: 'uuid' },
                    amount: { type: 'number' },
                    currency: { type: 'string' },
                    message: { type: 'string' },
                    paymentIntentId: { type: 'string' },
                    status: { type: 'string', enum: ['completed', 'failed'] },
                    createdAt: { type: 'string', format: 'date-time' },
                    updatedAt: { type: 'string', format: 'date-time' }
                  }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { userId: string }, Querystring: { limit?: number; offset?: number }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const userId = (request as AuthenticatedRequest).user?.id;
        if (!userId) {
          return reply.status(401).send({ error: 'Unauthorized', message: 'User ID not found in token' });
        }

        // Check if user is requesting their own data
        if (request.params.userId !== userId) {
          return reply.status(403).send({ error: 'Forbidden', message: 'You can only view your own tips' });
        }

        const limit = request.query.limit || 20;
        const offset = request.query.offset || 0;

        const tips = await withSpan('SuperChatController.getTipsByFromUserId', async () => {
          addSpanAttributes({
            'user.id': userId,
            'query.limit': limit,
            'query.offset': offset
          });
          
          return await this.videoService.getTipsByFromUserId(userId, limit, offset);
        });

        return reply.send({ tips });
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get Tips received by a user
    fastify.get('/users/:userId/tips/received', {
      schema: {
        params: {
          type: 'object',
          required: ['userId'],
          properties: {
            userId: { type: 'string', format: 'uuid' }
          }
        },
        querystring: {
          type: 'object',
          properties: {
            limit: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
            offset: { type: 'integer', minimum: 0, default: 0 }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              tips: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string', format: 'uuid' },
                    videoId: { type: 'string', format: 'uuid' },
                    fromUserId: { type: 'string', format: 'uuid' },
                    toUserId: { type: 'string', format: 'uuid' },
                    amount: { type: 'number' },
                    currency: { type: 'string' },
                    message: { type: 'string' },
                    paymentIntentId: { type: 'string' },
                    status: { type: 'string', enum: ['completed', 'failed'] },
                    createdAt: { type: 'string', format: 'date-time' },
                    updatedAt: { type: 'string', format: 'date-time' }
                  }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { userId: string }, Querystring: { limit?: number; offset?: number }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const userId = (request as AuthenticatedRequest).user?.id;
        if (!userId) {
          return reply.status(401).send({ error: 'Unauthorized', message: 'User ID not found in token' });
        }

        // Check if user is requesting their own data
        if (request.params.userId !== userId) {
          return reply.status(403).send({ error: 'Forbidden', message: 'You can only view tips sent to you' });
        }

        const limit = request.query.limit || 20;
        const offset = request.query.offset || 0;

        const tips = await withSpan('SuperChatController.getTipsByToUserId', async () => {
          addSpanAttributes({
            'user.id': userId,
            'query.limit': limit,
            'query.offset': offset
          });
          
          return await this.videoService.getTipsByToUserId(userId, limit, offset);
        });

        return reply.send({ tips });
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get total Tip amount received by a user
    fastify.get('/users/:userId/tips/received/total', {
      schema: {
        params: {
          type: 'object',
          required: ['userId'],
          properties: {
            userId: { type: 'string', format: 'uuid' }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              totalAmount: { type: 'number' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { userId: string }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const userId = (request as AuthenticatedRequest).user?.id;
        if (!userId) {
          return reply.status(401).send({ error: 'Unauthorized', message: 'User ID not found in token' });
        }

        // Check if user is requesting their own data
        if (request.params.userId !== userId) {
          return reply.status(403).send({ error: 'Forbidden', message: 'You can only view your own tip totals' });
        }

        const totalAmount = await withSpan('SuperChatController.getTotalTipAmountReceivedByUser', async () => {
          addSpanAttributes({
            'user.id': userId
          });
          
          return await this.videoService.getTotalTipAmountReceivedByUser(userId);
        });

        return reply.send({ totalAmount });
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get total Tip amount sent by a user
    fastify.get('/users/:userId/tips/sent/total', {
      schema: {
        params: {
          type: 'object',
          required: ['userId'],
          properties: {
            userId: { type: 'string', format: 'uuid' }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              totalAmount: { type: 'number' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { userId: string }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const userId = (request as AuthenticatedRequest).user?.id;
        if (!userId) {
          return reply.status(401).send({ error: 'Unauthorized', message: 'User ID not found in token' });
        }

        // Check if user is requesting their own data
        if (request.params.userId !== userId) {
          return reply.status(403).send({ error: 'Forbidden', message: 'You can only view your own tip totals' });
        }

        const totalAmount = await withSpan('SuperChatController.getTotalTipAmountSentByUser', async () => {
          addSpanAttributes({
            'user.id': userId
          });
          
          return await this.videoService.getTotalTipAmountSentByUser(userId);
        });

        return reply.send({ totalAmount });
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });
  }
}