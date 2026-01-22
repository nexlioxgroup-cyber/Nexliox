import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { ContentFormatService } from '@application/services/ContentFormatService';
import { AuthMiddleware } from '@infrastructure/security/AuthMiddleware';
import { RBACService, UserRole, Permission } from '@infrastructure/security/RBACService';
import { logAudit, AuditLogEntry } from '@bootstrap/logger';

interface CreateContentFormatRequest {
  Body: {
    name: string;
    description?: string;
    formatSchema: any;
    isActive?: boolean;
  };
}

interface GetContentFormatRequest {
  Params: {
    id: string;
  };
}

interface GetContentFormatByNameRequest {
  Params: {
    name: string;
  };
}

interface UpdateContentFormatRequest {
  Params: {
    id: string;
  };
  Body: {
    name?: string;
    description?: string;
    formatSchema?: any;
    isActive?: boolean;
  };
}

interface DeleteContentFormatRequest {
  Params: {
    id: string;
  };
}

export class ContentFormatController {
  private authMiddleware: AuthMiddleware;
  private rbacService: RBACService;
  
  constructor(private contentFormatService: ContentFormatService) {
    this.authMiddleware = new AuthMiddleware();
    this.rbacService = new RBACService();
  }

  async registerRoutes(app: FastifyInstance): Promise<void> {
    // Public routes
    app.get('/content-formats/:id', this.getContentFormat.bind(this));
    app.get('/content-formats/name/:name', this.getContentFormatByName.bind(this));
    app.get('/content-formats/active', this.getActiveContentFormats.bind(this));
    app.get('/content-formats', this.getAllContentFormats.bind(this));
    
    // Authenticated routes with permissions
    app.post('/content-formats', {
      preHandler: this.authMiddleware.authorize([UserRole.MODERATOR, UserRole.ADMIN])
    }, (request, reply) => this.createContentFormat(request as FastifyRequest<CreateContentFormatRequest>, reply));
    
    app.put('/content-formats/:id', {
      preHandler: this.authMiddleware.authorize([UserRole.MODERATOR, UserRole.ADMIN])
    }, (request, reply) => this.updateContentFormat(request as FastifyRequest<UpdateContentFormatRequest>, reply));
    
    app.delete('/content-formats/:id', {
      preHandler: this.authMiddleware.authorize([UserRole.MODERATOR, UserRole.ADMIN])
    }, (request, reply) => this.deleteContentFormat(request as FastifyRequest<DeleteContentFormatRequest>, reply));
    
    app.post('/content-formats/:id/activate', {
      preHandler: this.authMiddleware.authorize([UserRole.MODERATOR, UserRole.ADMIN])
    }, (request, reply) => this.activateContentFormat(request as FastifyRequest<GetContentFormatRequest>, reply));
    
    app.post('/content-formats/:id/deactivate', {
      preHandler: this.authMiddleware.authorize([UserRole.MODERATOR, UserRole.ADMIN])
    }, (request, reply) => this.deactivateContentFormat(request as FastifyRequest<GetContentFormatRequest>, reply));
  }

  async createContentFormat(request: FastifyRequest<CreateContentFormatRequest>, reply: FastifyReply): Promise<void> {
    try {
      // Get the userId from the authenticated user
      const userId = (request as any).user.id;
      
      // Validate content format schema
      if (!request.body.formatSchema) {
        await reply.status(400).send({
          error: 'Bad Request',
          message: 'Content format schema is required'
        });
        return;
      }
      
      const contentFormat = await this.contentFormatService.createContentFormat({
        name: request.body.name,
        description: request.body.description,
        formatSchema: request.body.formatSchema,
        isActive: request.body.isActive,
        createdBy: userId
      });
      
      // Log audit trail
      const auditEntry: AuditLogEntry = {
        userId,
        action: 'CREATE_CONTENT_FORMAT',
        resourceType: 'content_format',
        resourceId: contentFormat.id,
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        statusCode: 201,
        details: {
          name: request.body.name
        }
      };
      logAudit(auditEntry);
      
      await reply.status(201).send(contentFormat);
    } catch (error: any) {
      // Log audit trail for failed attempt
      const auditEntry: AuditLogEntry = {
        userId: (request as any).user?.id,
        action: 'CREATE_CONTENT_FORMAT_FAILED',
        resourceType: 'content_format',
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        statusCode: 400,
        details: {
          name: request.body?.name,
          error: error.message
        }
      };
      logAudit(auditEntry);
      
      await reply.status(400).send({
        error: 'Bad Request',
        message: error.message
      });
    }
  }

  async getContentFormat(request: FastifyRequest<GetContentFormatRequest>, reply: FastifyReply): Promise<void> {
    try {
      const contentFormat = await this.contentFormatService.getContentFormatById(request.params.id);
      
      if (!contentFormat) {
        // Log audit trail for not found
        const auditEntry: AuditLogEntry = {
          userId: (request as any).user?.id,
          action: 'GET_CONTENT_FORMAT_NOT_FOUND',
          resourceType: 'content_format',
          resourceId: request.params.id,
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
          statusCode: 404
        };
        logAudit(auditEntry);
        
        await reply.status(404).send({
          error: 'Not Found',
          message: `Content format with id ${request.params.id} not found`
        });
        return;
      }
      
      // Log audit trail
      const auditEntry: AuditLogEntry = {
        userId: (request as any).user?.id,
        action: 'GET_CONTENT_FORMAT',
        resourceType: 'content_format',
        resourceId: contentFormat.id,
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        statusCode: 200
      };
      logAudit(auditEntry);
      
      await reply.send(contentFormat);
    } catch (error: any) {
      // Log audit trail for error
      const auditEntry: AuditLogEntry = {
        userId: (request as any).user?.id,
        action: 'GET_CONTENT_FORMAT_ERROR',
        resourceType: 'content_format',
        resourceId: request.params.id,
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        statusCode: 500,
        details: {
          error: error.message
        }
      };
      logAudit(auditEntry);
      
      await reply.status(500).send({
        error: 'Internal Server Error',
        message: error.message
      });
    }
  }

  async getContentFormatByName(request: FastifyRequest<GetContentFormatByNameRequest>, reply: FastifyReply): Promise<void> {
    try {
      const contentFormat = await this.contentFormatService.getContentFormatByName(request.params.name);
      
      if (!contentFormat) {
        // Log audit trail for not found
        const auditEntry: AuditLogEntry = {
          userId: (request as any).user?.id,
          action: 'GET_CONTENT_FORMAT_BY_NAME_NOT_FOUND',
          resourceType: 'content_format',
          resourceId: request.params.name,
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
          statusCode: 404
        };
        logAudit(auditEntry);
        
        await reply.status(404).send({
          error: 'Not Found',
          message: `Content format with name ${request.params.name} not found`
        });
        return;
      }
      
      // Log audit trail
      const auditEntry: AuditLogEntry = {
        userId: (request as any).user?.id,
        action: 'GET_CONTENT_FORMAT_BY_NAME',
        resourceType: 'content_format',
        resourceId: contentFormat.id,
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        statusCode: 200
      };
      logAudit(auditEntry);
      
      await reply.send(contentFormat);
    } catch (error: any) {
      // Log audit trail for error
      const auditEntry: AuditLogEntry = {
        userId: (request as any).user?.id,
        action: 'GET_CONTENT_FORMAT_BY_NAME_ERROR',
        resourceType: 'content_format',
        resourceId: request.params.name,
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        statusCode: 500,
        details: {
          error: error.message
        }
      };
      logAudit(auditEntry);
      
      await reply.status(500).send({
        error: 'Internal Server Error',
        message: error.message
      });
    }
  }

  async getActiveContentFormats(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    try {
      const contentFormats = await this.contentFormatService.getActiveContentFormats();
      
      // Log audit trail
      const auditEntry: AuditLogEntry = {
        userId: (request as any).user?.id,
        action: 'GET_ACTIVE_CONTENT_FORMATS',
        resourceType: 'content_format',
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        statusCode: 200,
        details: {
          count: contentFormats.length
        }
      };
      logAudit(auditEntry);
      
      await reply.send(contentFormats);
    } catch (error: any) {
      // Log audit trail for error
      const auditEntry: AuditLogEntry = {
        userId: (request as any).user?.id,
        action: 'GET_ACTIVE_CONTENT_FORMATS_ERROR',
        resourceType: 'content_format',
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        statusCode: 500,
        details: {
          error: error.message
        }
      };
      logAudit(auditEntry);
      
      await reply.status(500).send({
        error: 'Internal Server Error',
        message: error.message
      });
    }
  }

  async getAllContentFormats(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    try {
      const contentFormats = await this.contentFormatService.getAllContentFormats();
      
      // Log audit trail
      const auditEntry: AuditLogEntry = {
        userId: (request as any).user?.id,
        action: 'GET_ALL_CONTENT_FORMATS',
        resourceType: 'content_format',
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        statusCode: 200,
        details: {
          count: contentFormats.length
        }
      };
      logAudit(auditEntry);
      
      await reply.send(contentFormats);
    } catch (error: any) {
      // Log audit trail for error
      const auditEntry: AuditLogEntry = {
        userId: (request as any).user?.id,
        action: 'GET_ALL_CONTENT_FORMATS_ERROR',
        resourceType: 'content_format',
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        statusCode: 500,
        details: {
          error: error.message
        }
      };
      logAudit(auditEntry);
      
      await reply.status(500).send({
        error: 'Internal Server Error',
        message: error.message
      });
    }
  }

  async updateContentFormat(request: FastifyRequest<UpdateContentFormatRequest>, reply: FastifyReply): Promise<void> {
    try {
      // Check if user can update this content format
      const userId = (request as any).user.id;
      const userRole = (request as any).user.role as UserRole;
      
      // Only moderators and admins can update content formats
      const canUpdate = await this.rbacService.hasPermission(userRole, Permission.UPDATE_CONTENT_FORMAT);
      
      if (!canUpdate) {
        // Log audit trail for unauthorized access
        const auditEntry: AuditLogEntry = {
          userId,
          action: 'UPDATE_CONTENT_FORMAT_UNAUTHORIZED',
          resourceType: 'content_format',
          resourceId: request.params.id,
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
          statusCode: 403,
          details: {
            userRole
          }
        };
        logAudit(auditEntry);
        
        await reply.status(403).send({
          error: 'Forbidden',
          message: 'You do not have permission to update this content format'
        });
        return;
      }
      
      const contentFormat = await this.contentFormatService.updateContentFormat({
        id: request.params.id,
        name: request.body.name,
        description: request.body.description,
        formatSchema: request.body.formatSchema,
        isActive: request.body.isActive
      });
      
      // Log audit trail
      const updatedFields: string[] = [];
      if (request.body.name !== undefined) updatedFields.push('name');
      if (request.body.description !== undefined) updatedFields.push('description');
      if (request.body.formatSchema !== undefined) updatedFields.push('formatSchema');
      if (request.body.isActive !== undefined) updatedFields.push('isActive');
      
      const auditEntry: AuditLogEntry = {
        userId,
        action: 'UPDATE_CONTENT_FORMAT',
        resourceType: 'content_format',
        resourceId: contentFormat.id,
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        statusCode: 200,
        details: {
          updatedFields
        }
      };
      logAudit(auditEntry);
      
      await reply.send(contentFormat);
    } catch (error: any) {
      // Log audit trail for error
      const auditEntry: AuditLogEntry = {
        userId: (request as any).user?.id,
        action: 'UPDATE_CONTENT_FORMAT_ERROR',
        resourceType: 'content_format',
        resourceId: request.params.id,
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        statusCode: 400,
        details: {
          error: error.message
        }
      };
      logAudit(auditEntry);
      
      await reply.status(400).send({
        error: 'Bad Request',
        message: error.message
      });
    }
  }

  async activateContentFormat(request: FastifyRequest<GetContentFormatRequest>, reply: FastifyReply): Promise<void> {
    try {
      // Check if user can activate this content format
      const userId = (request as any).user.id;
      const userRole = (request as any).user.role as UserRole;
      
      // Only moderators and admins can activate content formats
      const canActivate = await this.rbacService.hasPermission(userRole, Permission.UPDATE_CONTENT_FORMAT);
      
      if (!canActivate) {
        // Log audit trail for unauthorized access
        const auditEntry: AuditLogEntry = {
          userId,
          action: 'ACTIVATE_CONTENT_FORMAT_UNAUTHORIZED',
          resourceType: 'content_format',
          resourceId: request.params.id,
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
          statusCode: 403,
          details: {
            userRole
          }
        };
        logAudit(auditEntry);
        
        await reply.status(403).send({
          error: 'Forbidden',
          message: 'You do not have permission to activate this content format'
        });
        return;
      }
      
      const contentFormat = await this.contentFormatService.activateContentFormat(request.params.id);
      
      if (!contentFormat) {
        // Log audit trail for not found
        const auditEntry: AuditLogEntry = {
          userId,
          action: 'ACTIVATE_CONTENT_FORMAT_NOT_FOUND',
          resourceType: 'content_format',
          resourceId: request.params.id,
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
          statusCode: 404
        };
        logAudit(auditEntry);
        
        await reply.status(404).send({
          error: 'Not Found',
          message: `Content format with id ${request.params.id} not found`
        });
        return;
      }
      
      // Log audit trail
      const auditEntry: AuditLogEntry = {
        userId,
        action: 'ACTIVATE_CONTENT_FORMAT',
        resourceType: 'content_format',
        resourceId: contentFormat.id,
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        statusCode: 200
      };
      logAudit(auditEntry);
      
      await reply.send(contentFormat);
    } catch (error: any) {
      // Log audit trail for error
      const auditEntry: AuditLogEntry = {
        userId: (request as any).user?.id,
        action: 'ACTIVATE_CONTENT_FORMAT_ERROR',
        resourceType: 'content_format',
        resourceId: request.params.id,
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        statusCode: 500,
        details: {
          error: error.message
        }
      };
      logAudit(auditEntry);
      
      await reply.status(500).send({
        error: 'Internal Server Error',
        message: error.message
      });
    }
  }

  async deactivateContentFormat(request: FastifyRequest<GetContentFormatRequest>, reply: FastifyReply): Promise<void> {
    try {
      // Check if user can deactivate this content format
      const userId = (request as any).user.id;
      const userRole = (request as any).user.role as UserRole;
      
      // Only moderators and admins can deactivate content formats
      const canDeactivate = await this.rbacService.hasPermission(userRole, Permission.UPDATE_CONTENT_FORMAT);
      
      if (!canDeactivate) {
        // Log audit trail for unauthorized access
        const auditEntry: AuditLogEntry = {
          userId,
          action: 'DEACTIVATE_CONTENT_FORMAT_UNAUTHORIZED',
          resourceType: 'content_format',
          resourceId: request.params.id,
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
          statusCode: 403,
          details: {
            userRole
          }
        };
        logAudit(auditEntry);
        
        await reply.status(403).send({
          error: 'Forbidden',
          message: 'You do not have permission to deactivate this content format'
        });
        return;
      }
      
      const contentFormat = await this.contentFormatService.deactivateContentFormat(request.params.id);
      
      if (!contentFormat) {
        // Log audit trail for not found
        const auditEntry: AuditLogEntry = {
          userId,
          action: 'DEACTIVATE_CONTENT_FORMAT_NOT_FOUND',
          resourceType: 'content_format',
          resourceId: request.params.id,
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
          statusCode: 404
        };
        logAudit(auditEntry);
        
        await reply.status(404).send({
          error: 'Not Found',
          message: `Content format with id ${request.params.id} not found`
        });
        return;
      }
      
      // Log audit trail
      const auditEntry: AuditLogEntry = {
        userId,
        action: 'DEACTIVATE_CONTENT_FORMAT',
        resourceType: 'content_format',
        resourceId: contentFormat.id,
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        statusCode: 200
      };
      logAudit(auditEntry);
      
      await reply.send(contentFormat);
    } catch (error: any) {
      // Log audit trail for error
      const auditEntry: AuditLogEntry = {
        userId: (request as any).user?.id,
        action: 'DEACTIVATE_CONTENT_FORMAT_ERROR',
        resourceType: 'content_format',
        resourceId: request.params.id,
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        statusCode: 500,
        details: {
          error: error.message
        }
      };
      logAudit(auditEntry);
      
      await reply.status(500).send({
        error: 'Internal Server Error',
        message: error.message
      });
    }
  }

  async deleteContentFormat(request: FastifyRequest<DeleteContentFormatRequest>, reply: FastifyReply): Promise<void> {
    try {
      // Check if user can delete this content format
      const userId = (request as any).user.id;
      const userRole = (request as any).user.role as UserRole;
      
      // Only admins can delete content formats
      const canDelete = await this.rbacService.hasPermission(userRole, Permission.DELETE_CONTENT_FORMAT);
      
      if (!canDelete) {
        // Log audit trail for unauthorized access
        const auditEntry: AuditLogEntry = {
          userId,
          action: 'DELETE_CONTENT_FORMAT_UNAUTHORIZED',
          resourceType: 'content_format',
          resourceId: request.params.id,
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
          statusCode: 403,
          details: {
            userRole
          }
        };
        logAudit(auditEntry);
        
        await reply.status(403).send({
          error: 'Forbidden',
          message: 'You do not have permission to delete this content format'
        });
        return;
      }
      
      const result = await this.contentFormatService.deleteContentFormat(request.params.id);
      
      if (!result) {
        // Log audit trail for not found
        const auditEntry: AuditLogEntry = {
          userId,
          action: 'DELETE_CONTENT_FORMAT_NOT_FOUND',
          resourceType: 'content_format',
          resourceId: request.params.id,
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
          statusCode: 404
        };
        logAudit(auditEntry);
        
        await reply.status(404).send({
          error: 'Not Found',
          message: `Content format with id ${request.params.id} not found`
        });
        return;
      }
      
      // Log audit trail
      const auditEntry: AuditLogEntry = {
        userId,
        action: 'DELETE_CONTENT_FORMAT',
        resourceType: 'content_format',
        resourceId: request.params.id,
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        statusCode: 204
      };
      logAudit(auditEntry);
      
      await reply.status(204).send();
    } catch (error: any) {
      // Log audit trail for error
      const auditEntry: AuditLogEntry = {
        userId: (request as any).user?.id,
        action: 'DELETE_CONTENT_FORMAT_ERROR',
        resourceType: 'content_format',
        resourceId: request.params.id,
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        statusCode: 500,
        details: {
          error: error.message
        }
      };
      logAudit(auditEntry);
      
      await reply.status(500).send({
        error: 'Internal Server Error',
        message: error.message
      });
    }
  }
}