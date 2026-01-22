import { FastifyInstance, FastifyRequest } from 'fastify';
import { TrendingPredictionService } from '@application/services/TrendingPredictionService';

interface PredictionQuery {
  timeframe?: '1h' | '3h' | '6h' | '12h' | '24h' | '7d';
  limit?: string;
  region?: string;
}

export class TrendingPredictionController {
  private trendingPredictionService: TrendingPredictionService;

  constructor(trendingPredictionService: TrendingPredictionService) {
    this.trendingPredictionService = trendingPredictionService;
  }

  registerRoutes(server: FastifyInstance) {
    /**
     * @route GET /discovery/trending/predictions
     * @group Discovery - Trending discovery operations
     * @summary Get predicted trending topics
     * @param {string} timeframe.query - Timeframe for prediction - eg: 1h,3h,6h,12h,24h,7d
     * @param {integer} limit.query - Maximum number of topics to return
     * @param {string} region.query - Region filter for regional trending
     * @returns {Array.<TrendingPrediction>} 200 - Array of predicted trending topics
     * @returns {Error} 500 - Internal server error
     */
    server.get('/discovery/trending/predictions', {
      schema: {
        description: 'Get predicted trending topics using machine learning models',
        tags: ['discovery'],
        querystring: {
          type: 'object',
          properties: {
            timeframe: { 
              type: 'string', 
              enum: ['1h', '3h', '6h', '12h', '24h', '7d'],
              default: '24h'
            },
            limit: { type: 'integer', minimum: 1, maximum: 1000, default: 50 },
            region: { type: 'string' }
          }
        },
        response: {
          200: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                topic: { type: 'string' },
                type: { type: 'string' },
                predictedScore: { type: 'number' },
                confidence: { type: 'number' },
                timeframe: { 
                  type: 'string', 
                  enum: ['1h', '3h', '6h', '12h', '24h', '7d']
                },
                factors: {
                  type: 'object',
                  properties: {
                    historicalTrend: { type: 'number' },
                    velocity: { type: 'number' },
                    acceleration: { type: 'number' },
                    seasonality: { type: 'number' },
                    recentActivity: { type: 'number' }
                  }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Querystring: PredictionQuery }>, reply) => {
      try {
        const { timeframe = '24h', limit, region } = request.query;
        
        const predictions = await this.trendingPredictionService.predictTrendingTopics(
          timeframe,
          limit ? parseInt(limit) : 50,
          region
        );
        
        return reply.send(predictions);
      } catch (error) {
        console.error('Trending prediction error:', error);
        return reply.status(500).send({ error: 'Internal server error' });
      }
    });

    /**
     * @route GET /discovery/trending/predictions/evaluate
     * @group Discovery - Trending discovery operations
     * @summary Evaluate prediction accuracy
     * @returns {object} 200 - Prediction accuracy metrics
     * @returns {Error} 500 - Internal server error
     */
    server.get('/discovery/trending/predictions/evaluate', {
      schema: {
        description: 'Evaluate the accuracy of trending predictions',
        tags: ['discovery'],
        response: {
          200: {
            type: 'object',
            properties: {
              meanAbsoluteError: { type: 'number' },
              precision: { type: 'number' },
              recall: { type: 'number' },
              f1Score: { type: 'number' }
            }
          }
        }
      }
    }, async (request, reply) => {
      try {
        // In a real implementation, this would compare predictions with actual results
        // For now, we'll return example metrics
        const metrics = await this.trendingPredictionService.evaluatePredictionAccuracy([], []);
        
        return reply.send(metrics);
      } catch (error) {
        console.error('Prediction evaluation error:', error);
        return reply.status(500).send({ error: 'Internal server error' });
      }
    });
  }
}