import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { VideoService } from '../../application/services/VideoService';
import { withSpan, addSpanAttributes } from '../../infrastructure/observability/tracing';

interface AuthenticatedRequest extends FastifyRequest {
  user?: {
    id: string;
    role?: string;
    [key: string]: any;
  };
}

export class DataRetentionController {
  constructor(private videoService: VideoService) {}

  async registerRoutes(fastify: FastifyInstance) {
    // Get all data retention policies for the video service
    fastify.get('/data-retention/policies', {
      schema: {
        description: 'Get all data retention policies for the video service',
        tags: ['Data Retention'],
        response: {
          200: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                serviceName: { type: 'string' },
                dataType: { type: 'string' },
                retentionPeriod: { type: 'number' },
                retentionType: { type: 'string', enum: ['delete', 'anonymize', 'archive'] },
                legalHold: { type: 'boolean' },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        // Check if user is admin
        const userId = (request as AuthenticatedRequest).user?.id;
        const userRole = (request as AuthenticatedRequest).user?.role;
        
        if (userRole !== 'admin') {
          return reply.status(403).send({
            error: 'Forbidden',
            message: 'Only administrators can access data retention policies'
          });
        }

        // In a real implementation, we would get the data retention service
        // For now, we'll return a mock response
        return reply.send([]);
      } catch (error) {
        console.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Create a new data retention policy
    fastify.post('/data-retention/policies', {
      schema: {
        description: 'Create a new data retention policy',
        tags: ['Data Retention'],
        body: {
          type: 'object',
          required: ['dataType', 'retentionPeriod', 'retentionType'],
          properties: {
            dataType: { type: 'string' },
            retentionPeriod: { type: 'number' },
            retentionType: { type: 'string', enum: ['delete', 'anonymize', 'archive'] }
          }
        },
        response: {
          201: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              serviceName: { type: 'string' },
              dataType: { type: 'string' },
              retentionPeriod: { type: 'number' },
              retentionType: { type: 'string', enum: ['delete', 'anonymize', 'archive'] },
              legalHold: { type: 'boolean' },
              createdAt: { type: 'string', format: 'date-time' },
              updatedAt: { type: 'string', format: 'date-time' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ 
      Body: { 
        dataType: string; 
        retentionPeriod: number; 
        retentionType: 'delete' | 'anonymize' | 'archive' 
      } 
    }>, reply: FastifyReply) => {
      try {
        // Check if user is admin
        const userId = (request as AuthenticatedRequest).user?.id;
        const userRole = (request as AuthenticatedRequest).user?.role;
        
        if (userRole !== 'admin') {
          return reply.status(403).send({
            error: 'Forbidden',
            message: 'Only administrators can create data retention policies'
          });
        }

        // In a real implementation, we would create the policy through the data retention service
        // For now, we'll return a mock response
        const policy = {
          id: `drp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          serviceName: 'video-service',
          dataType: request.body.dataType,
          retentionPeriod: request.body.retentionPeriod,
          retentionType: request.body.retentionType,
          legalHold: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };

        return reply.status(201).send(policy);
      } catch (error) {
        console.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Update an existing data retention policy
    fastify.put('/data-retention/policies/:policyId', {
      schema: {
        description: 'Update an existing data retention policy',
        tags: ['Data Retention'],
        params: {
          type: 'object',
          required: ['policyId'],
          properties: {
            policyId: { type: 'string' }
          }
        },
        body: {
          type: 'object',
          properties: {
            retentionPeriod: { type: 'number' },
            retentionType: { type: 'string', enum: ['delete', 'anonymize', 'archive'] },
            legalHold: { type: 'boolean' }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              serviceName: { type: 'string' },
              dataType: { type: 'string' },
              retentionPeriod: { type: 'number' },
              retentionType: { type: 'string', enum: ['delete', 'anonymize', 'archive'] },
              legalHold: { type: 'boolean' },
              createdAt: { type: 'string', format: 'date-time' },
              updatedAt: { type: 'string', format: 'date-time' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ 
      Params: { policyId: string }; 
      Body: { 
        retentionPeriod?: number; 
        retentionType?: 'delete' | 'anonymize' | 'archive'; 
        legalHold?: boolean 
      } 
    }>, reply: FastifyReply) => {
      try {
        // Check if user is admin
        const userId = (request as AuthenticatedRequest).user?.id;
        const userRole = (request as AuthenticatedRequest).user?.role;
        
        if (userRole !== 'admin') {
          return reply.status(403).send({
            error: 'Forbidden',
            message: 'Only administrators can update data retention policies'
          });
        }

        // In a real implementation, we would update the policy through the data retention service
        // For now, we'll return a mock response
        const policy = {
          id: request.params.policyId,
          serviceName: 'video-service',
          dataType: 'video_views', // This would be fetched from the existing policy
          retentionPeriod: request.body.retentionPeriod || 90,
          retentionType: request.body.retentionType || 'delete',
          legalHold: request.body.legalHold || false,
          createdAt: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
          updatedAt: new Date().toISOString()
        };

        return reply.send(policy);
      } catch (error) {
        console.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Delete a data retention policy
    fastify.delete('/data-retention/policies/:policyId', {
      schema: {
        description: 'Delete a data retention policy',
        tags: ['Data Retention'],
        params: {
          type: 'object',
          required: ['policyId'],
          properties: {
            policyId: { type: 'string' }
          }
        },
        response: {
          204: {
            type: 'null'
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { policyId: string } }>, reply: FastifyReply) => {
      try {
        // Check if user is admin
        const userId = (request as AuthenticatedRequest).user?.id;
        const userRole = (request as AuthenticatedRequest).user?.role;
        
        if (userRole !== 'admin') {
          return reply.status(403).send({
            error: 'Forbidden',
            message: 'Only administrators can delete data retention policies'
          });
        }

        // In a real implementation, we would delete the policy through the data retention service
        // For now, we'll just return a 204 No Content response
        return reply.status(204).send();
      } catch (error) {
        console.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Manually trigger data retention enforcement for a specific data type
    fastify.post('/data-retention/enforce', {
      schema: {
        description: 'Manually trigger data retention enforcement for a specific data type',
        tags: ['Data Retention'],
        body: {
          type: 'object',
          required: ['dataType'],
          properties: {
            dataType: { type: 'string' }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              message: { type: 'string' },
              recordsProcessed: { type: 'number' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Body: { dataType: string } }>, reply: FastifyReply) => {
      try {
        // Check if user is admin
        const userId = (request as AuthenticatedRequest).user?.id;
        const userRole = (request as AuthenticatedRequest).user?.role;
        
        if (userRole !== 'admin') {
          return reply.status(403).send({
            error: 'Forbidden',
            message: 'Only administrators can trigger data retention enforcement'
          });
        }

        // In a real implementation, we would trigger enforcement through the data retention service
        // For now, we'll return a mock response
        return reply.send({
          message: `Data retention enforcement completed for ${request.body.dataType}`,
          recordsProcessed: Math.floor(Math.random() * 1000)
        });
      } catch (error) {
        console.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get data retention statistics
    fastify.get('/data-retention/stats', {
      schema: {
        description: 'Get data retention statistics',
        tags: ['Data Retention'],
        response: {
          200: {
            type: 'object',
            properties: {
              totalPolicies: { type: 'number' },
              activePolicies: { type: 'number' },
              policiesWithLegalHold: { type: 'number' },
              estimatedRecordsToDelete: { type: 'number' },
              lastEnforcementRun: { type: 'string', format: 'date-time' }
            }
          }
        }
      }
    }, async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        // Check if user is admin
        const userId = (request as AuthenticatedRequest).user?.id;
        const userRole = (request as AuthenticatedRequest).user?.role;
        
        if (userRole !== 'admin') {
          return reply.status(403).send({
            error: 'Forbidden',
            message: 'Only administrators can access data retention statistics'
          });
        }

        // In a real implementation, we would get statistics from the data retention service
        // For now, we'll return mock statistics
        return reply.send({
          totalPolicies: 8,
          activePolicies: 7,
          policiesWithLegalHold: 1,
          estimatedRecordsToDelete: 15420,
          lastEnforcementRun: new Date(Date.now() - 3600000).toISOString() // 1 hour ago
        });
      } catch (error) {
        console.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });
  }
}