import { FastifyInstance, FastifyRequest } from 'fastify';
import { ReindexTestService } from '@application/services/ReindexTestService';
import { Pool } from 'pg';
import { getConfig } from '@bootstrap/config';

interface ReindexTestBody {
  contentType: string;
  totalItems?: number;
}

interface RollbackTestBody {
  reindexOperationId: string;
}

export class ReindexTestController {
  private reindexTestService: ReindexTestService;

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
    
    this.reindexTestService = new ReindexTestService(dbPool);
  }

  async registerRoutes(server: FastifyInstance): Promise<void> {
    // Test reindex endpoint (admin only)
    server.post('/compliance/test/reindex', {
      schema: {
        description: 'Run a reindex test',
        tags: ['compliance'],
        body: {
          type: 'object',
          required: ['contentType'],
          properties: {
            contentType: { type: 'string' },
            totalItems: { type: 'number' }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              operationId: { type: 'string' },
              success: { type: 'boolean' },
              duration: { type: 'number' },
              processedItems: { type: 'number' },
              failedItems: { type: 'number' },
              message: { type: 'string' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Body: ReindexTestBody }>, reply) => {
      try {
        // In a real implementation, this would require admin authentication
        const { contentType, totalItems = 1000 } = request.body;
        
        const results = await this.reindexTestService.runReindexTest(
          contentType,
          'test-user', // In a real implementation, this would be the authenticated user
          totalItems
        );
        
        return reply.send(results);
      } catch (error) {
        console.error('Reindex test error:', error);
        return reply.status(500).send({ error: 'Internal server error' });
      }
    });

    // Test rollback endpoint (admin only)
    server.post('/compliance/test/rollback', {
      schema: {
        description: 'Run a rollback test',
        tags: ['compliance'],
        body: {
          type: 'object',
          required: ['reindexOperationId'],
          properties: {
            reindexOperationId: { type: 'string' }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              operationId: { type: 'string' },
              success: { type: 'boolean' },
              duration: { type: 'number' },
              processedItems: { type: 'number' },
              failedItems: { type: 'number' },
              message: { type: 'string' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Body: RollbackTestBody }>, reply) => {
      try {
        // In a real implementation, this would require admin authentication
        const { reindexOperationId } = request.body;
        
        const results = await this.reindexTestService.runRollbackTest(
          reindexOperationId,
          'test-user' // In a real implementation, this would be the authenticated user
        );
        
        return reply.send(results);
      } catch (error) {
        console.error('Rollback test error:', error);
        return reply.status(500).send({ error: 'Internal server error' });
      }
    });

    // Generate test data endpoint (admin only)
    server.post('/compliance/test/generate-data', {
      schema: {
        description: 'Generate test data for reindexing',
        tags: ['compliance'],
        body: {
          type: 'object',
          required: ['contentType', 'count'],
          properties: {
            contentType: { type: 'string' },
            count: { type: 'number' }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              message: { type: 'string' },
              count: { type: 'number' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Body: { contentType: string; count: number } }>, reply) => {
      try {
        // In a real implementation, this would require admin authentication
        const { contentType, count } = request.body;
        
        const testData = this.reindexTestService.generateTestData(contentType, count);
        
        // In a real implementation, this would save the test data to the database
        // For now, we'll just return a success message
        return reply.send({
          message: `Generated ${testData.length} test items for ${contentType}`,
          count: testData.length
        });
      } catch (error) {
        console.error('Generate test data error:', error);
        return reply.status(500).send({ error: 'Internal server error' });
      }
    });
  }
}