import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { SocialFeedService } from '../../application/services/SocialFeedService';
import { Post } from '../../domain/models/Post';

export class FeedController {
  constructor(private socialFeedService: SocialFeedService) {}

  async registerRoutes(fastify: FastifyInstance) {
    // Get user's home feed
    fastify.get('/feeds/me', {
      schema: {
        querystring: {
          type: 'object',
          properties: {
            page: { type: 'integer', minimum: 1, default: 1 },
            limit: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
            feedType: { type: 'string', enum: ['home', 'following', 'trending', 'recommended'], default: 'home' }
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
                    content: { type: 'string' },
                    mediaUrls: { type: 'array', items: { type: 'string' } },
                    visibility: { type: 'string' },
                    tags: { type: 'array', items: { type: 'string' } },
                    likesCount: { type: 'number' },
                    commentsCount: { type: 'number' },
                    sharesCount: { type: 'number' },
                    createdAt: { type: 'string' },
                    updatedAt: { type: 'string' }
                  }
                }
              },
              pagination: {
                type: 'object',
                properties: {
                  page: { type: 'integer' },
                  limit: { type: 'integer' },
                  total: { type: 'integer' }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Querystring: { page?: number, limit?: number, feedType?: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token (simplified for this example)
        const userId = 'user-id-from-token'; // In a real implementation, extract from request.user or similar
        
        const page = request.query.page || 1;
        const limit = request.query.limit || 20;
        const offset = (page - 1) * limit;
        
        let posts: Post[];
        switch (request.query.feedType) {
          case 'following':
            posts = await this.socialFeedService.getUserFeed(userId);
            break;
          case 'trending':
            // For trending, we might want to implement a different logic
            posts = await this.socialFeedService.getHomeFeed(userId);
            break;
          case 'recommended':
            // For recommended, we might want to implement a different logic
            posts = await this.socialFeedService.getHomeFeed(userId);
            break;
          case 'home':
          default:
            posts = await this.socialFeedService.getHomeFeed(userId);
            break;
        }
        
        // Apply pagination
        const paginatedPosts = posts.slice(offset, offset + limit);
        
        return reply.send({
          data: paginatedPosts,
          pagination: {
            page,
            limit,
            total: posts.length
          }
        });
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Refresh user's home feed
    fastify.post('/feeds/me/refresh', {
      schema: {
        response: {
          200: {
            type: 'object',
            properties: {
              message: { type: 'string' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token (simplified for this example)
        const userId = 'user-id-from-token'; // In a real implementation, extract from request.user or similar
        
        await this.socialFeedService.refreshHomeFeed(userId);
        
        return reply.send({ message: 'Feed refreshed successfully' });
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });
  }
}