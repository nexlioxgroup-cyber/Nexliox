import { FastifyInstance, FastifyRequest } from 'fastify';
import { RBACMiddleware } from '@presentation/middleware/rbac.middleware';
import { Role } from '@infrastructure/security/RBACService';
import { DsrService } from '@application/services/DsrService';

interface ReindexBody {
  contentType?: string;
  since?: string;
}

interface DeleteUserDataBody {
  userId: string;
}

interface AnonymizeUserDataBody {
  userId: string;
}

export class ComplianceController {
  private rbacMiddleware: RBACMiddleware;
  private dsrService: DsrService;

  constructor() {
    this.rbacMiddleware = new RBACMiddleware();
    this.dsrService = new DsrService();
  }

  async registerRoutes(server: FastifyInstance): Promise<void> {
    // Apply RBAC middleware to compliance routes
    server.addHook('preHandler', (request, reply, done) => {
      if (request.routeOptions.url?.startsWith('/compliance')) {
        // For compliance routes, we'll check permissions in the individual handlers
        done();
      } else {
        done();
      }
    });

    // Reindex content endpoint (admin only)
    server.post('/compliance/reindex', async (request: FastifyRequest<{ Body: ReindexBody }>, reply) => {
      try {
        // Check RBAC permissions
        await new Promise<void>((resolve, reject) => {
          this.rbacMiddleware.authorize(
            request, 
            reply, 
            (err) => {
              if (err) reject(err);
              else resolve();
            },
            'admin',
            'update'
          );
        });

        const { contentType, since } = request.body;
        
        // In a real implementation, this would trigger reindexing
        // For now, we'll just return a success response
        return reply.send({ 
          message: 'Reindexing initiated successfully', 
          contentType: contentType || 'all',
          since: since || 'beginning of time'
        });
      } catch (error) {
        console.error('Reindex error:', error);
        return reply.status(500).send({ error: 'Internal server error' });
      }
    });

    // Delete user data endpoint (admin only)
    server.post('/compliance/delete-user-data', async (request: FastifyRequest<{ Body: DeleteUserDataBody }>, reply) => {
      try {
        // Check RBAC permissions
        await new Promise<void>((resolve, reject) => {
          this.rbacMiddleware.authorize(
            request, 
            reply, 
            (err) => {
              if (err) reject(err);
              else resolve();
            },
            'admin',
            'update'
          );
        });

        const { userId } = request.body;
        
        if (!userId) {
          return reply.status(400).send({ error: 'userId is required' });
        }
        
        // In a real implementation, this would delete user data
        // For now, we'll just return a success response
        const deletedCount = await this.dsrService.deleteUserData(userId);
        
        return reply.send({ 
          message: `User data deletion initiated for user ${userId}`,
          userId,
          deletedCount
        });
      } catch (error) {
        console.error('Delete user data error:', error);
        return reply.status(500).send({ error: 'Internal server error' });
      }
    });

    // Anonymize user data endpoint (admin only)
    server.post('/compliance/anonymize-user-data', async (request: FastifyRequest<{ Body: AnonymizeUserDataBody }>, reply) => {
      try {
        // Check RBAC permissions
        await new Promise<void>((resolve, reject) => {
          this.rbacMiddleware.authorize(
            request, 
            reply, 
            (err) => {
              if (err) reject(err);
              else resolve();
            },
            'admin',
            'update'
          );
        });

        const { userId } = request.body;
        
        if (!userId) {
          return reply.status(400).send({ error: 'userId is required' });
        }
        
        // In a real implementation, this would anonymize user data
        // For now, we'll just return a success response
        const anonymizedCount = await this.dsrService.anonymizeUserData(userId);
        
        return reply.send({ 
          message: `User data anonymization initiated for user ${userId}`,
          userId,
          anonymizedCount
        });
      } catch (error) {
        console.error('Anonymize user data error:', error);
        return reply.status(500).send({ error: 'Internal server error' });
      }
    });

    // Get compliance status endpoint (admin only)
    server.get('/compliance/status', async (request: FastifyRequest, reply) => {
      try {
        // Check RBAC permissions
        await new Promise<void>((resolve, reject) => {
          this.rbacMiddleware.authorize(
            request, 
            reply, 
            (err) => {
              if (err) reject(err);
              else resolve();
            },
            'admin',
            'read'
          );
        });

        // In a real implementation, this would return compliance status
        // For now, we'll just return a mock response
        return reply.send({ 
          message: 'Compliance status retrieved successfully',
          status: 'compliant',
          lastAudit: new Date().toISOString(),
          nextAudit: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // 1 week from now
        });
      } catch (error) {
        console.error('Get compliance status error:', error);
        return reply.status(500).send({ error: 'Internal server error' });
      }
    });
  }
}