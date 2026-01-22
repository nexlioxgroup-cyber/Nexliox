import { FastifyInstance, FastifyRequest } from 'fastify';
import { PersonalizedSearchService, PersonalizedSearchRequest } from '../../application/services/PersonalizedSearchService';

interface PersonalizedSearchQuery {
  q: string;
  userId: string;
  type?: string;
  filters?: string;
  page?: string;
  size?: string;
}

interface UpdateInteractionBody {
  userId: string;
  contentId: string;
  interactionType: 'view' | 'like' | 'share' | 'comment' | 'skip';
  score?: number;
}

interface UpdatePreferencesBody {
  userId: string;
  category: string;
  weight: number;
}

export class PersonalizedSearchController {
  private personalizedSearchService: PersonalizedSearchService;

  constructor(personalizedSearchService: PersonalizedSearchService) {
    this.personalizedSearchService = personalizedSearchService;
  }

  registerRoutes(server: FastifyInstance) {
    // Personalized search endpoint
    server.get('/search/personalized', {
      schema: {
        description: 'Perform a personalized search based on user behavior and preferences',
        tags: ['search'],
        querystring: {
          type: 'object',
          properties: {
            q: { type: 'string', description: 'Search query text' },
            userId: { type: 'string', description: 'User ID for personalization' },
            type: { type: 'string', description: 'Content type to search' },
            filters: { type: 'string', description: 'JSON-encoded filters' },
            page: { type: 'integer', minimum: 0, default: 0, description: 'Page number' },
            size: { type: 'integer', minimum: 1, maximum: 100, default: 10, description: 'Number of results per page' }
          },
          required: ['q', 'userId']
        },
        response: {
          200: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                score: { type: 'number' },
                personalizationBoost: { type: 'number' },
                relevanceScore: { type: 'number' },
                freshnessScore: { type: 'number' },
                popularityScore: { type: 'number' }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Querystring: PersonalizedSearchQuery }>, reply) => {
      try {
        const { q, userId, type, filters, page, size } = request.query;
        
        const searchRequest: PersonalizedSearchRequest = {
          query: q,
          userId,
          type,
          filters: filters ? JSON.parse(filters) : undefined,
          page: page ? parseInt(page) : undefined,
          size: size ? parseInt(size) : undefined
        };
        
        const results = await this.personalizedSearchService.personalizedSearch(searchRequest);
        
        return reply.send(results);
      } catch (error) {
        console.error('Personalized search error:', error);
        return reply.status(500).send({ error: 'Internal server error' });
      }
    });

    // Update user interaction endpoint
    server.post('/search/personalized/interaction', {
      schema: {
        description: 'Update user interaction data for personalization',
        tags: ['search'],
        body: {
          type: 'object',
          properties: {
            userId: { type: 'string', description: 'User ID' },
            contentId: { type: 'string', description: 'Content ID' },
            interactionType: { 
              type: 'string', 
              enum: ['view', 'like', 'share', 'comment', 'skip'],
              description: 'Type of interaction' 
            },
            score: { type: 'number', description: 'Interaction score' }
          },
          required: ['userId', 'contentId', 'interactionType']
        },
        response: {
          200: {
            type: 'object',
            properties: {
              success: { type: 'boolean' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Body: UpdateInteractionBody }>, reply) => {
      try {
        const { userId, contentId, interactionType, score } = request.body;
        
        await this.personalizedSearchService.updateUserInteraction(
          userId,
          contentId,
          interactionType,
          score
        );
        
        return reply.send({ success: true });
      } catch (error) {
        console.error('Update interaction error:', error);
        return reply.status(500).send({ error: 'Internal server error' });
      }
    });

    // Update user preferences endpoint
    server.post('/search/personalized/preferences', {
      schema: {
        description: 'Update user preferences for personalization',
        tags: ['search'],
        body: {
          type: 'object',
          properties: {
            userId: { type: 'string', description: 'User ID' },
            category: { type: 'string', description: 'Content category' },
            weight: { type: 'number', description: 'Preference weight' }
          },
          required: ['userId', 'category', 'weight']
        },
        response: {
          200: {
            type: 'object',
            properties: {
              success: { type: 'boolean' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Body: UpdatePreferencesBody }>, reply) => {
      try {
        const { userId, category, weight } = request.body;
        
        await this.personalizedSearchService.updateUserPreferences(
          userId,
          category,
          weight
        );
        
        return reply.send({ success: true });
      } catch (error) {
        console.error('Update preferences error:', error);
        return reply.status(500).send({ error: 'Internal server error' });
      }
    });

    // Get personalized recommendations endpoint
    server.get('/search/personalized/recommendations', {
      schema: {
        description: 'Get personalized content recommendations',
        tags: ['search'],
        querystring: {
          type: 'object',
          properties: {
            userId: { type: 'string', description: 'User ID for personalization' },
            limit: { type: 'integer', minimum: 1, maximum: 100, default: 10, description: 'Number of recommendations to return' }
          },
          required: ['userId']
        },
        response: {
          200: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                score: { type: 'number' },
                personalizationBoost: { type: 'number' },
                relevanceScore: { type: 'number' },
                freshnessScore: { type: 'number' },
                popularityScore: { type: 'number' }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Querystring: { userId: string, limit?: string } }>, reply) => {
      try {
        const { userId, limit } = request.query;
        
        const results = await this.personalizedSearchService.getPersonalizedRecommendations(
          userId,
          limit ? parseInt(limit) : 10
        );
        
        return reply.send(results);
      } catch (error) {
        console.error('Personalized recommendations error:', error);
        return reply.status(500).send({ error: 'Internal server error' });
      }
    });
  }
}