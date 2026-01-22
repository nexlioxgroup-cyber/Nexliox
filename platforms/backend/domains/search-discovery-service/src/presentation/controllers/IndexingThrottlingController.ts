import { FastifyInstance } from 'fastify';
import { IndexingThrottler } from '../../infrastructure/throttling/IndexingThrottler';

interface ConfigureThrottlingBody {
  peakHours?: number[];
  baseThrottleDelay?: number;
  peakThrottleDelay?: number;
  adaptiveThrottlingEnabled?: boolean;
  burstProtectionEnabled?: boolean;
  burstThreshold?: number;
  burstDelay?: number;
  burstCooldown?: number;
}

export class IndexingThrottlingController {
  private indexingThrottler: IndexingThrottler;

  constructor(indexingThrottler: IndexingThrottler) {
    this.indexingThrottler = indexingThrottler;
  }

  registerRoutes(server: FastifyInstance) {
    // Get indexing throttling status
    server.get('/monitoring/indexing-throttling', {
      schema: {
        description: 'Get the current status of indexing throttling',
        tags: ['monitoring'],
        response: {
          200: {
            type: 'object',
            properties: {
              isPeakTime: { type: 'boolean' },
              baseDelay: { type: 'number' },
              peakDelay: { type: 'number' },
              currentDelay: { type: 'number' },
              requestCount: { type: 'number' },
              errorCount: { type: 'number' },
              errorRate: { type: 'number' },
              isTrafficBurst: { type: 'boolean' }
            }
          }
        }
      }
    }, async (_, reply) => {
      try {
        const status = this.indexingThrottler.getThrottlingStatus();
        return reply.send(status);
      } catch (error) {
        console.error('Error getting indexing throttling status:', error);
        return reply.status(500).send({ error: 'Internal server error' });
      }
    });

    // Configure indexing throttling
    server.post('/monitoring/indexing-throttling/configure', {
      schema: {
        description: 'Configure indexing throttling parameters',
        tags: ['monitoring'],
        body: {
          type: 'object',
          properties: {
            peakHours: { 
              type: 'array',
              items: { type: 'integer' }
            },
            baseThrottleDelay: { 
              type: 'integer',
              minimum: 0
            },
            peakThrottleDelay: { 
              type: 'integer',
              minimum: 0
            },
            adaptiveThrottlingEnabled: { type: 'boolean' },
            burstProtectionEnabled: { type: 'boolean' },
            burstThreshold: { 
              type: 'integer',
              minimum: 1
            },
            burstDelay: { 
              type: 'integer',
              minimum: 0
            },
            burstCooldown: { 
              type: 'integer',
              minimum: 1000
            }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              message: { type: 'string' }
            }
          }
        }
      }
    }, async (request, reply) => {
      try {
        const config = request.body as ConfigureThrottlingBody;
        
        if (config.peakHours !== undefined) {
          this.indexingThrottler.setPeakHours(config.peakHours);
        }
        
        if (config.adaptiveThrottlingEnabled !== undefined) {
          this.indexingThrottler.setAdaptiveThrottling(config.adaptiveThrottlingEnabled);
        }
        
        if (config.burstProtectionEnabled !== undefined) {
          this.indexingThrottler.setBurstProtection(config.burstProtectionEnabled);
        }
        
        if (config.burstThreshold !== undefined) {
          this.indexingThrottler.setBurstThreshold(config.burstThreshold);
        }
        
        if (config.burstDelay !== undefined) {
          this.indexingThrottler.setBurstDelay(config.burstDelay);
        }
        
        if (config.burstCooldown !== undefined) {
          this.indexingThrottler.setCooldownPeriod(config.burstCooldown);
        }
        
        return reply.send({ message: 'Indexing throttling configuration updated successfully' });
      } catch (error) {
        console.error('Error configuring indexing throttling:', error);
        return reply.status(500).send({ error: 'Internal server error' });
      }
    });
  }
}