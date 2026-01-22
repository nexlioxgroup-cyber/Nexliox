import { FastifyInstance, FastifyRequest } from 'fastify';
import { EmbeddingConsistencyMonitor } from '@application/services/EmbeddingConsistencyMonitor';
import { Pool } from 'pg';
import { getConfig } from '@bootstrap/config';

interface ModelUpdateBody {
  modelName: string;
  modelVersion: string;
  referenceModelName?: string;
  referenceModelVersion?: string;
  threshold?: number;
}

interface ComprehensiveCheckBody {
  models: Array<{ 
    name: string; 
    version: string; 
    referenceName?: string; 
    referenceVersion?: string 
  }>;
  threshold?: number;
}

export class EmbeddingConsistencyController {
  private embeddingConsistencyMonitor: EmbeddingConsistencyMonitor;

  constructor() {
    // Initialize with a simple database pool configuration
    // In a real implementation, this would use the same pool as the bootstrap
    const config = getConfig();
    const dbPool = new Pool({
      host: config.postgresHost,
      port: config.postgresPort,
      user: config.postgresUser,
      password: config.postgresPassword,
      database: config.postgresDatabase,
    });
    
    this.embeddingConsistencyMonitor = new EmbeddingConsistencyMonitor(dbPool);
  }

  async registerRoutes(server: FastifyInstance): Promise<void> {
    // Monitor model update endpoint (admin only)
    server.post('/compliance/embedding-consistency/monitor', {
      schema: {
        description: 'Monitor embedding consistency for a model update',
        tags: ['compliance'],
        body: {
          type: 'object',
          required: ['modelName', 'modelVersion'],
          properties: {
            modelName: { type: 'string' },
            modelVersion: { type: 'string' },
            referenceModelName: { type: 'string' },
            referenceModelVersion: { type: 'string' },
            threshold: { type: 'number', minimum: 0, maximum: 1, default: 0.95 }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              checkId: { type: 'string' },
              success: { type: 'boolean' },
              consistencyScore: { type: 'number' },
              message: { type: 'string' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Body: ModelUpdateBody }>, reply) => {
      try {
        // In a real implementation, this would require admin authentication
        const { 
          modelName, 
          modelVersion, 
          referenceModelName, 
          referenceModelVersion, 
          threshold = 0.95 
        } = request.body;
        
        const results = await this.embeddingConsistencyMonitor.monitorModelUpdate(
          modelName,
          modelVersion,
          referenceModelName,
          referenceModelVersion,
          threshold
        );
        
        return reply.send(results);
      } catch (error) {
        console.error('Embedding consistency monitoring error:', error);
        return reply.status(500).send({ error: 'Internal server error' });
      }
    });

    // Run comprehensive consistency check endpoint (admin only)
    server.post('/compliance/embedding-consistency/comprehensive-check', {
      schema: {
        description: 'Run a comprehensive consistency check across multiple models',
        tags: ['compliance'],
        body: {
          type: 'object',
          required: ['models'],
          properties: {
            models: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  version: { type: 'string' },
                  referenceName: { type: 'string' },
                  referenceVersion: { type: 'string' }
                },
                required: ['name', 'version']
              }
            },
            threshold: { type: 'number', minimum: 0, maximum: 1, default: 0.95 }
          }
        },
        response: {
          200: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                modelName: { type: 'string' },
                modelVersion: { type: 'string' },
                checkId: { type: 'string' },
                success: { type: 'boolean' },
                consistencyScore: { type: 'number' },
                message: { type: 'string' }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Body: ComprehensiveCheckBody }>, reply) => {
      try {
        // In a real implementation, this would require admin authentication
        const { models, threshold = 0.95 } = request.body;
        
        const results = await this.embeddingConsistencyMonitor.runComprehensiveCheck(
          models,
          threshold
        );
        
        return reply.send(results);
      } catch (error) {
        console.error('Comprehensive consistency check error:', error);
        return reply.status(500).send({ error: 'Internal server error' });
      }
    });

    // Get model consistency history endpoint (admin only)
    server.get('/compliance/embedding-consistency/history/:modelName', {
      schema: {
        description: 'Get consistency history for a model',
        tags: ['compliance'],
        params: {
          type: 'object',
          properties: {
            modelName: { type: 'string' }
          },
          required: ['modelName']
        },
        querystring: {
          type: 'object',
          properties: {
            limit: { type: 'number', default: 10 }
          }
        },
        response: {
          200: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                modelName: { type: 'string' },
                modelVersion: { type: 'string' },
                consistencyScore: { type: 'number' },
                timestamp: { type: 'string', format: 'date-time' },
                status: { type: 'string' }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { modelName: string }, Querystring: { limit?: number } }>, reply) => {
      try {
        // In a real implementation, this would require admin authentication
        const { modelName } = request.params;
        const { limit = 10 } = request.query;
        
        const history = await this.embeddingConsistencyMonitor.getModelConsistencyHistory(
          modelName,
          limit
        );
        
        return reply.send(history);
      } catch (error) {
        console.error('Get model consistency history error:', error);
        return reply.status(500).send({ error: 'Internal server error' });
      }
    });
  }
}