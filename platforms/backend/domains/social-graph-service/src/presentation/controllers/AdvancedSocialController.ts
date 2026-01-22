import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { SocialGraphService } from '../../application/services/SocialGraphService';
import { LocalTrend, ConversationStarter, MeetupSuggestion, ActivityPrompt } from '../../application/services/SocialGraphService';

/**
 * Request interface for creating professional connections
 */
interface CreateProfessionalConnectionRequest {
  toUserId: string;
  connectionType: string;
  metadata?: Record<string, any>;
}

/**
 * Request interface for removing professional connections
 */
interface RemoveProfessionalConnectionRequest {
  toUserId: string;
  connectionType: string;
}

/**
 * Request interface for finding local users
 */
interface FindLocalUsersRequest {
  latitude: number;
  longitude: number;
  radiusKm: number;
  interests?: string[];
  limit?: number;
}

/**
 * Request interface for getting local stories and trends
 */
interface GetLocalTrendsRequest {
  latitude: number;
  longitude: number;
  radiusKm: number;
  limit?: number;
}

/**
 * Request interface for getting conversation starters
 */
interface GetConversationStartersRequest {
  toUserId: string;
}

/**
 * Request interface for getting meetup suggestions
 */
interface GetMeetupSuggestionsRequest {
  location?: { latitude: number, longitude: number };
  interests?: string[];
}

/**
 * Request interface for getting shared activity prompts
 */
interface GetSharedActivityPromptsRequest {
  toUserId: string;
}

/**
 * Controller for handling advanced social graph features
 * including professional networking, local discovery, and AI-powered suggestions.
 */
export class AdvancedSocialController {
  constructor(private socialGraphService: SocialGraphService) {}

  /**
   * Register all advanced social graph routes with the Fastify instance.
   * @param fastify - The Fastify instance to register routes with
   */
  async registerRoutes(fastify: FastifyInstance) {
    // Create professional connection
    fastify.post('/graph/professional/connect', {
      schema: {
        body: {
          type: 'object',
          required: ['toUserId', 'connectionType'],
          properties: {
            toUserId: { type: 'string' },
            connectionType: { type: 'string' },
            metadata: { type: 'object' }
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
    }, async (request: FastifyRequest<{ Body: CreateProfessionalConnectionRequest, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const fromUserId = (request as any).user.id;
        
        const edge = await this.socialGraphService.createProfessionalConnection(
          fromUserId, 
          request.body.toUserId, 
          request.body.connectionType, 
          request.body.metadata
        );
        
        return reply.status(201).send(edge);
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Remove professional connection
    fastify.post('/graph/professional/disconnect', {
      schema: {
        body: {
          type: 'object',
          required: ['toUserId', 'connectionType'],
          properties: {
            toUserId: { type: 'string' },
            connectionType: { type: 'string' }
          }
        },
        response: {
          204: {
            type: 'null'
          }
        }
      }
    }, async (request: FastifyRequest<{ Body: RemoveProfessionalConnectionRequest, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const fromUserId = (request as any).user.id;
        
        await this.socialGraphService.removeProfessionalConnection(
          fromUserId, 
          request.body.toUserId, 
          request.body.connectionType
        );
        
        return reply.status(204).send();
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Find local users
    fastify.post('/graph/local/users', {
      schema: {
        body: {
          type: 'object',
          required: ['latitude', 'longitude', 'radiusKm'],
          properties: {
            latitude: { type: 'number' },
            longitude: { type: 'number' },
            radiusKm: { type: 'number' },
            interests: { type: 'array', items: { type: 'string' } },
            limit: { type: 'number' }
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
    }, async (request: FastifyRequest<{ Body: FindLocalUsersRequest, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const userId = (request as any).user.id;
        
        const users = await this.socialGraphService.findLocalUsers(
          userId,
          request.body.latitude,
          request.body.longitude,
          request.body.radiusKm,
          request.body.interests,
          request.body.limit
        );
        
        return reply.send(users);
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get local stories and trends
    fastify.post('/graph/local/trends', {
      schema: {
        body: {
          type: 'object',
          required: ['latitude', 'longitude', 'radiusKm'],
          properties: {
            latitude: { type: 'number' },
            longitude: { type: 'number' },
            radiusKm: { type: 'number' },
            limit: { type: 'number' }
          }
        },
        response: {
          200: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                title: { type: 'string' },
                description: { type: 'string' },
                location: {
                  type: 'object',
                  properties: {
                    latitude: { type: 'number' },
                    longitude: { type: 'number' }
                  }
                },
                radiusKm: { type: 'number' },
                engagementCount: { type: 'number' },
                createdAt: { type: 'string' },
                metadata: { type: 'object' }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Body: GetLocalTrendsRequest }>, reply: FastifyReply) => {
      try {
        const trends = await this.socialGraphService.getLocalStoriesAndTrends(
          request.body.latitude,
          request.body.longitude,
          request.body.radiusKm,
          request.body.limit
        );
        
        return reply.send(trends);
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get conversation starters
    fastify.get('/graph/conversation-starters/:toUserId', {
      schema: {
        params: {
          type: 'object',
          required: ['toUserId'],
          properties: {
            toUserId: { type: 'string' }
          }
        },
        response: {
          200: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                text: { type: 'string' },
                category: { type: 'string' },
                relevanceScore: { type: 'number' },
                createdAt: { type: 'string' }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { toUserId: string }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const fromUserId = (request as any).user.id;
        
        const starters = await this.socialGraphService.getConversationStarters(
          fromUserId,
          request.params.toUserId
        );
        
        return reply.send(starters);
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get meetup suggestions
    fastify.post('/graph/meetup-suggestions', {
      schema: {
        body: {
          type: 'object',
          properties: {
            location: {
              type: 'object',
              properties: {
                latitude: { type: 'number' },
                longitude: { type: 'number' }
              }
            },
            interests: { type: 'array', items: { type: 'string' } }
          }
        },
        response: {
          200: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                title: { type: 'string' },
                description: { type: 'string' },
                location: {
                  type: 'object',
                  properties: {
                    latitude: { type: 'number' },
                    longitude: { type: 'number' },
                    name: { type: 'string' }
                  }
                },
                timeSuggestion: { type: 'string' },
                category: { type: 'string' },
                participants: { type: 'array', items: { type: 'string' } },
                maxParticipants: { type: 'number' },
                relevanceScore: { type: 'number' },
                createdAt: { type: 'string' },
                metadata: { type: 'object' }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Body: GetMeetupSuggestionsRequest, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const userId = (request as any).user.id;
        
        const suggestions = await this.socialGraphService.getMeetupSuggestions(
          userId,
          request.body.location,
          request.body.interests
        );
        
        return reply.send(suggestions);
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get shared activity prompts
    fastify.get('/graph/activity-prompts/:toUserId', {
      schema: {
        params: {
          type: 'object',
          required: ['toUserId'],
          properties: {
            toUserId: { type: 'string' }
          }
        },
        response: {
          200: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                title: { type: 'string' },
                description: { type: 'string' },
                category: { type: 'string' },
                suggestedTime: { type: 'string' },
                duration: { type: 'string' },
                relevanceScore: { type: 'number' },
                createdAt: { type: 'string' },
                metadata: { type: 'object' }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { toUserId: string }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const fromUserId = (request as any).user.id;
        
        const prompts = await this.socialGraphService.getSharedActivityPrompts(
          fromUserId,
          request.params.toUserId
        );
        
        return reply.send(prompts);
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });
  }
}