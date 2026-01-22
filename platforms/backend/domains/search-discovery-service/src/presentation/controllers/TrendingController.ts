import { FastifyInstance, FastifyRequest } from 'fastify';
import { TrendingService } from '@application/services/TrendingService';
import { TrendingWorker } from '@background-jobs/TrendingWorker';
import { SearchRateLimitMiddleware } from '@infrastructure/middleware/RateLimitMiddleware';

interface TrendingQuery {
  scope: 'global' | 'region';
  region?: string;
  type?: string;
  limit?: string;
  timeWindows?: string; // Comma-separated list of time windows
  engagementThreshold?: string;
}

export class TrendingController {
  private trendingService: TrendingService;
  private trendingWorker: TrendingWorker;
  private rateLimitMiddleware: SearchRateLimitMiddleware;

  constructor() {
    this.trendingService = new TrendingService();
    this.trendingWorker = new TrendingWorker();
    this.rateLimitMiddleware = new SearchRateLimitMiddleware();
  }

  async registerRoutes(server: FastifyInstance): Promise<void> {
    // Apply rate limiting to trending routes
    server.addHook('preHandler', (request, reply, done) => {
      if (request.routeOptions.url?.startsWith('/discovery/trending')) {
        this.rateLimitMiddleware.applySearchRateLimit(request, reply, done);
      } else {
        done();
      }
    });

    // Trending topics endpoint
    server.get('/discovery/trending', {
      schema: {
        querystring: {
          type: 'object',
          properties: {
            scope: { 
              type: 'string', 
              enum: ['global', 'region'] 
            },
            region: { type: 'string' },
            type: { type: 'string' },
            limit: { type: 'string' },
            timeWindows: { type: 'string' },
            engagementThreshold: { type: 'string' }
          },
          required: ['scope']
        },
        response: {
          200: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                text: { type: 'string' },
                type: { type: 'string' },
                score: { type: 'number' },
                engagementBaseline: { type: 'number' },
                currentEngagement: { type: 'number' },
                velocity: { type: 'number' },
                acceleration: { type: 'number' },
                timeWindowScores: { 
                  type: 'object',
                  additionalProperties: { type: 'number' }
                },
                region: { type: 'string' },
                scope: { 
                  type: 'string', 
                  enum: ['global', 'region'] 
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Querystring: TrendingQuery }>, reply) => {
      try {
        const { scope, region, type, limit, timeWindows, engagementThreshold } = request.query;
        
        if (!scope) {
          return reply.status(400).send({ error: 'Query parameter "scope" is required' });
        }
        
        const trendingRequest = {
          scope,
          region,
          type,
          limit: limit ? parseInt(limit, 10) : undefined,
          timeWindows: timeWindows ? timeWindows.split(',').map(t => parseInt(t.trim(), 10)) : undefined,
          engagementThreshold: engagementThreshold ? parseFloat(engagementThreshold) : undefined,
        };
        
        const results = await this.trendingService.getTrendingTopics(trendingRequest);
        return reply.send(results);
      } catch (error) {
        console.error('Trending topics error:', error);
        return reply.status(500).send({ error: 'Internal server error' });
      }
    });

    // Comprehensive trending analysis endpoint (admin only)
    server.post('/discovery/trending/analyze', {
      schema: {
        description: 'Perform comprehensive trending analysis',
        tags: ['discovery'],
        response: {
          200: {
            type: 'object',
            properties: {
              message: { type: 'string' },
              status: { type: 'string' }
            }
          }
        }
      }
    }, async (request, reply) => {
      try {
        // In a real implementation, this would require admin authentication
        console.log('Triggering comprehensive trending analysis');
        
        // Run analysis in background
        this.trendingWorker.performComprehensiveTrendingAnalysis().catch(error => {
          console.error('Background trending analysis failed:', error);
        });
        
        return reply.send({
          message: 'Comprehensive trending analysis started',
          status: 'started'
        });
      } catch (error) {
        console.error('Trending analysis trigger error:', error);
        return reply.status(500).send({ error: 'Internal server error' });
      }
    });
  }
}