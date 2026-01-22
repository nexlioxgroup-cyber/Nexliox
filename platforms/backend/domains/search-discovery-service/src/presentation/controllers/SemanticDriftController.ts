import { FastifyInstance } from 'fastify';
import { SemanticDriftMonitor } from '../../infrastructure/monitoring/SemanticDriftMonitor';
import { VectorDbClient } from '../../infrastructure/vectordb/VectorDbClient';
import { AlertingService } from '../../infrastructure/alerting/AlertingService';

interface ConfigureDriftMonitoringBody {
  driftThreshold?: number;
  checkInterval?: number;
}

export class SemanticDriftController {
  private semanticDriftMonitor: SemanticDriftMonitor;

  constructor(semanticDriftMonitor: SemanticDriftMonitor) {
    this.semanticDriftMonitor = semanticDriftMonitor;
  }

  registerRoutes(server: FastifyInstance) {
    // Get semantic drift monitoring status
    server.get('/monitoring/semantic-drift', {
      schema: {
        description: 'Get the current status of semantic drift monitoring',
        tags: ['monitoring'],
        response: {
          200: {
            type: 'object',
            properties: {
              isMonitoring: { type: 'boolean' },
              driftThreshold: { type: 'number' },
              checkInterval: { type: 'number' },
              lastCheckTime: { type: 'string', format: 'date-time' },
              lastDriftScore: { type: 'number' }
            }
          }
        }
      }
    }, async (_, reply) => {
      try {
        const status = {
          isMonitoring: this.semanticDriftMonitor.isMonitoringRunning(),
          driftThreshold: (this.semanticDriftMonitor as any).driftThreshold,
          checkInterval: (this.semanticDriftMonitor as any).checkInterval,
          lastCheckTime: new Date().toISOString(),
          lastDriftScore: 0 // In a real implementation, this would come from metrics
        };
        
        return reply.send(status);
      } catch (error) {
        console.error('Error getting semantic drift monitoring status:', error);
        return reply.status(500).send({ error: 'Internal server error' });
      }
    });

    // Start semantic drift monitoring
    server.post('/monitoring/semantic-drift/start', {
      schema: {
        description: 'Start monitoring for semantic drift',
        tags: ['monitoring'],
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
    }, async (_, reply) => {
      try {
        // Create required dependencies
        const vectorDbClient = new VectorDbClient();
        const alertingService = new AlertingService();
        
        // Create a new monitor with default parameters
        const monitor = new SemanticDriftMonitor(
          vectorDbClient,
          alertingService,
          0.1, // drift threshold
          3600000 // check interval (1 hour)
        );
        
        await monitor.startMonitoring();
        
        return reply.send({
          message: 'Semantic drift monitoring started successfully',
          status: 'started'
        });
      } catch (error) {
        console.error('Error starting semantic drift monitoring:', error);
        return reply.status(500).send({ error: 'Internal server error' });
      }
    });

    // Stop semantic drift monitoring
    server.post('/monitoring/semantic-drift/stop', {
      schema: {
        description: 'Stop monitoring for semantic drift',
        tags: ['monitoring'],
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
    }, async (_, reply) => {
      try {
        await this.semanticDriftMonitor.stopMonitoring();
        
        return reply.send({
          message: 'Semantic drift monitoring stopped successfully',
          status: 'stopped'
        });
      } catch (error) {
        console.error('Error stopping semantic drift monitoring:', error);
        return reply.status(500).send({ error: 'Internal server error' });
      }
    });

    // Configure semantic drift monitoring
    server.post('/monitoring/semantic-drift/configure', {
      schema: {
        description: 'Configure semantic drift monitoring parameters',
        tags: ['monitoring'],
        body: {
          type: 'object',
          properties: {
            driftThreshold: { 
              type: 'number', 
              minimum: 0, 
              maximum: 1 
            },
            checkInterval: { 
              type: 'number', 
              minimum: 1000 
            }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              message: { type: 'string' },
              driftThreshold: { type: 'number' },
              checkInterval: { type: 'number' }
            }
          }
        }
      }
    }, async (request, reply) => {
      try {
        const { driftThreshold, checkInterval } = request.body as ConfigureDriftMonitoringBody;
        
        if (driftThreshold !== undefined) {
          this.semanticDriftMonitor.setDriftThreshold(driftThreshold);
        }
        
        if (checkInterval !== undefined) {
          this.semanticDriftMonitor.setCheckInterval(checkInterval);
        }
        
        return reply.send({
          message: 'Semantic drift monitoring configuration updated successfully',
          driftThreshold: (this.semanticDriftMonitor as any).driftThreshold,
          checkInterval: (this.semanticDriftMonitor as any).checkInterval
        });
      } catch (error) {
        console.error('Error configuring semantic drift monitoring:', error);
        return reply.status(500).send({ error: 'Internal server error' });
      }
    });
  }
}