import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { AnswerService } from '@application/services/AnswerService';
import { AuthMiddleware } from '@infrastructure/security/AuthMiddleware';
import { RBACService, UserRole, Permission } from '@infrastructure/security/RBACService';
import { logAudit, AuditLogEntry } from '@bootstrap/logger';

interface CreateAnswerRequest {
  Params: {
    questionId: string;
  }
  Body: {
    body: string;
  }
}

interface GetAnswerRequest {
  Params: {
    id: string;
  }
}

interface UpdateAnswerRequest {
  Params: {
    id: string;
  }
  Body: {
    body?: string;
    isAccepted?: boolean;
  }
}

interface DeleteAnswerRequest {
  Params: {
    id: string;
  }
}

interface VoteAnswerRequest {
  Params: {
    id: string;
  }
  Body: {
    value: 1 | -1;
  }
}

interface AcceptAnswerRequest {
  Params: {
    id: string;
  }
}

interface GenerateSuggestedAnswerRequest {
  Params: {
    questionId: string;
  }
}

export class AnswerController {
  private authMiddleware: AuthMiddleware;
  private rbacService: RBACService;
  
  constructor(private answerService: AnswerService) {
    this.authMiddleware = new AuthMiddleware();
    this.rbacService = new RBACService();
  }

  async registerRoutes(app: FastifyInstance): Promise<void> {
    // Public routes
    app.get('/qa/answers/:id', this.getAnswer.bind(this));
    
    // Authenticated routes
    app.post('/qa/questions/:questionId/answers', {
      preHandler: this.authMiddleware.authorize([UserRole.USER, UserRole.EXPERT, UserRole.MODERATOR, UserRole.ADMIN])
    }, (request, reply) => this.createAnswer(request as FastifyRequest<CreateAnswerRequest>, reply));
    
    app.patch('/qa/answers/:id', {
      preHandler: this.authMiddleware.authorize([UserRole.USER, UserRole.EXPERT, UserRole.MODERATOR, UserRole.ADMIN])
    }, (request, reply) => this.updateAnswer(request as FastifyRequest<UpdateAnswerRequest>, reply));
    
    app.delete('/qa/answers/:id', {
      preHandler: this.authMiddleware.authorize([UserRole.USER, UserRole.EXPERT, UserRole.MODERATOR, UserRole.ADMIN])
    }, (request, reply) => this.deleteAnswer(request as FastifyRequest<DeleteAnswerRequest>, reply));
    
    app.post('/qa/answers/:id/vote', {
      preHandler: this.authMiddleware.authorize([UserRole.USER, UserRole.EXPERT, UserRole.MODERATOR, UserRole.ADMIN])
    }, (request, reply) => this.voteAnswer(request as FastifyRequest<VoteAnswerRequest>, reply));
    
    app.post('/qa/answers/:id/accept', {
      preHandler: this.authMiddleware.authorize([UserRole.USER, UserRole.EXPERT, UserRole.MODERATOR, UserRole.ADMIN])
    }, (request, reply) => this.acceptAnswer(request as FastifyRequest<AcceptAnswerRequest>, reply));
    
    app.post('/qa/answer/generate-suggestion', {
      preHandler: this.authMiddleware.authorize([UserRole.USER, UserRole.EXPERT, UserRole.MODERATOR, UserRole.ADMIN])
    }, (request, reply) => this.generateSuggestedAnswer(request as FastifyRequest<GenerateSuggestedAnswerRequest>, reply));
  }

  async createAnswer(request: FastifyRequest<CreateAnswerRequest>, reply: FastifyReply): Promise<void> {
    try {
      // Get the authorId from the authenticated user
      const authorId = (request as any).user.id;
      
      const answer = await this.answerService.createAnswer({
        questionId: request.params.questionId,
        authorId,
        body: request.body.body
      });
      
      // Log audit trail
      const auditEntry: AuditLogEntry = {
        userId: authorId,
        action: 'CREATE_ANSWER',
        resourceType: 'answer',
        resourceId: answer.id,
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        statusCode: 201,
        details: {
          questionId: request.params.questionId,
          bodyLength: request.body.body.length
        }
      };
      logAudit(auditEntry);
      
      await reply.status(201).send(answer);
    } catch (error: any) {
      // Log audit trail for failed attempt
      const auditEntry: AuditLogEntry = {
        userId: (request as any).user?.id,
        action: 'CREATE_ANSWER_FAILED',
        resourceType: 'answer',
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        statusCode: 400,
        details: {
          questionId: request.params.questionId,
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

  async getAnswer(request: FastifyRequest<GetAnswerRequest>, reply: FastifyReply): Promise<void> {
    try {
      const answer = await this.answerService.getAnswerById(request.params.id);
      
      if (!answer) {
        // Log audit trail for not found
        const auditEntry: AuditLogEntry = {
          userId: (request as any).user?.id,
          action: 'GET_ANSWER_NOT_FOUND',
          resourceType: 'answer',
          resourceId: request.params.id,
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
          statusCode: 404
        };
        logAudit(auditEntry);
        
        await reply.status(404).send({
          error: 'Not Found',
          message: `Answer with id ${request.params.id} not found`
        });
        return;
      }
      
      // Log audit trail
      const auditEntry: AuditLogEntry = {
        userId: (request as any).user?.id,
        action: 'GET_ANSWER',
        resourceType: 'answer',
        resourceId: answer.id,
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        statusCode: 200
      };
      logAudit(auditEntry);
      
      await reply.send(answer);
    } catch (error: any) {
      // Log audit trail for error
      const auditEntry: AuditLogEntry = {
        userId: (request as any).user?.id,
        action: 'GET_ANSWER_ERROR',
        resourceType: 'answer',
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

  async updateAnswer(request: FastifyRequest<UpdateAnswerRequest>, reply: FastifyReply): Promise<void> {
    try {
      // Check if user can update this answer
      const userId = (request as any).user.id;
      const userRole = (request as any).user.role as UserRole;
      const answer = await this.answerService.getAnswerById(request.params.id);
      
      if (!answer) {
        // Log audit trail for not found
        const auditEntry: AuditLogEntry = {
          userId: (request as any).user?.id,
          action: 'UPDATE_ANSWER_NOT_FOUND',
          resourceType: 'answer',
          resourceId: request.params.id,
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
          statusCode: 404
        };
        logAudit(auditEntry);
        
        await reply.status(404).send({
          error: 'Not Found',
          message: `Answer with id ${request.params.id} not found`
        });
        return;
      }
      
      // Check if user is the author or has admin privileges
      const canUpdate = userId === answer.authorId || 
                       await this.rbacService.hasPermission(userRole, Permission.UPDATE_ANY_ANSWER);
      
      if (!canUpdate) {
        // Log audit trail for unauthorized access
        const auditEntry: AuditLogEntry = {
          userId: (request as any).user?.id,
          action: 'UPDATE_ANSWER_UNAUTHORIZED',
          resourceType: 'answer',
          resourceId: answer.id,
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
          statusCode: 403,
          details: {
            userRole,
            answerAuthorId: answer.authorId
          }
        };
        logAudit(auditEntry);
        
        await reply.status(403).send({
          error: 'Forbidden',
          message: 'You do not have permission to update this answer'
        });
        return;
      }
      
      const updatedAnswer = await this.answerService.updateAnswer({
        id: request.params.id,
        body: request.body.body,
        isAccepted: request.body.isAccepted
      });
      
      // Log audit trail
      const updatedFields: string[] = [];
      if (request.body.body !== undefined) updatedFields.push('body');
      if (request.body.isAccepted !== undefined) updatedFields.push('isAccepted');
      
      const auditEntry: AuditLogEntry = {
        userId: (request as any).user?.id,
        action: 'UPDATE_ANSWER',
        resourceType: 'answer',
        resourceId: updatedAnswer.id,
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        statusCode: 200,
        details: {
          updatedFields
        }
      };
      logAudit(auditEntry);
      
      await reply.send(updatedAnswer);
    } catch (error: any) {
      // Log audit trail for error
      const auditEntry: AuditLogEntry = {
        userId: (request as any).user?.id,
        action: 'UPDATE_ANSWER_ERROR',
        resourceType: 'answer',
        resourceId: request.params.id,
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        statusCode: 400,
        details: {
          error: error.message
        }
      };
      logAudit(auditEntry);
      
      if (error.message.includes('not found')) {
        await reply.status(404).send({
          error: 'Not Found',
          message: error.message
        });
      } else {
        await reply.status(400).send({
          error: 'Bad Request',
          message: error.message
        });
      }
    }
  }

  async deleteAnswer(request: FastifyRequest<DeleteAnswerRequest>, reply: FastifyReply): Promise<void> {
    try {
      // Check if user can delete this answer
      const userId = (request as any).user.id;
      const userRole = (request as any).user.role as UserRole;
      const answer = await this.answerService.getAnswerById(request.params.id);
      
      if (!answer) {
        // Log audit trail for not found
        const auditEntry: AuditLogEntry = {
          userId: (request as any).user?.id,
          action: 'DELETE_ANSWER_NOT_FOUND',
          resourceType: 'answer',
          resourceId: request.params.id,
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
          statusCode: 404
        };
        logAudit(auditEntry);
        
        await reply.status(404).send({
          error: 'Not Found',
          message: `Answer with id ${request.params.id} not found`
        });
        return;
      }
      
      // Check if user is the author or has admin privileges
      const canDelete = userId === answer.authorId || 
                       await this.rbacService.hasPermission(userRole, Permission.DELETE_ANY_ANSWER);
      
      if (!canDelete) {
        // Log audit trail for unauthorized access
        const auditEntry: AuditLogEntry = {
          userId: (request as any).user?.id,
          action: 'DELETE_ANSWER_UNAUTHORIZED',
          resourceType: 'answer',
          resourceId: answer.id,
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
          statusCode: 403,
          details: {
            userRole,
            answerAuthorId: answer.authorId
          }
        };
        logAudit(auditEntry);
        
        await reply.status(403).send({
          error: 'Forbidden',
          message: 'You do not have permission to delete this answer'
        });
        return;
      }
      
      const result = await this.answerService.deleteAnswer(request.params.id);
      
      if (!result) {
        // Log audit trail for not found
        const auditEntry: AuditLogEntry = {
          userId: (request as any).user?.id,
          action: 'DELETE_ANSWER_NOT_FOUND',
          resourceType: 'answer',
          resourceId: request.params.id,
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
          statusCode: 404
        };
        logAudit(auditEntry);
        
        await reply.status(404).send({
          error: 'Not Found',
          message: `Answer with id ${request.params.id} not found`
        });
        return;
      }
      
      // Log audit trail
      const auditEntry: AuditLogEntry = {
        userId: (request as any).user?.id,
        action: 'DELETE_ANSWER',
        resourceType: 'answer',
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
        action: 'DELETE_ANSWER_ERROR',
        resourceType: 'answer',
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

  async voteAnswer(request: FastifyRequest<VoteAnswerRequest>, reply: FastifyReply): Promise<void> {
    try {
      // Get the userId from the authenticated user
      const userId = (request as any).user.id;
      
      const newScore = await this.answerService.vote({
        answerId: request.params.id,
        userId,
        value: request.body.value
      });
      
      // Log audit trail
      const auditEntry: AuditLogEntry = {
        userId: (request as any).user?.id,
        action: 'VOTE_ANSWER',
        resourceType: 'answer',
        resourceId: request.params.id,
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        statusCode: 200,
        details: {
          voteValue: request.body.value,
          newScore
        }
      };
      logAudit(auditEntry);
      
      await reply.send({
        answerId: request.params.id,
        newScore
      });
    } catch (error: any) {
      // Log audit trail for error
      const auditEntry: AuditLogEntry = {
        userId: (request as any).user?.id,
        action: 'VOTE_ANSWER_ERROR',
        resourceType: 'answer',
        resourceId: request.params.id,
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        statusCode: 400,
        details: {
          voteValue: request.body?.value,
          error: error.message
        }
      };
      logAudit(auditEntry);
      
      if (error.message.includes('not found')) {
        await reply.status(404).send({
          error: 'Not Found',
          message: error.message
        });
      } else {
        await reply.status(400).send({
          error: 'Bad Request',
          message: error.message
        });
      }
    }
  }

  async acceptAnswer(request: FastifyRequest<AcceptAnswerRequest>, reply: FastifyReply): Promise<void> {
    try {
      // Get the userId from the authenticated user
      const userId = (request as any).user.id;
      const userRole = (request as any).user.role as UserRole;
      
      // Check if user can accept this answer (must be the question author or admin)
      const answer = await this.answerService.getAnswerById(request.params.id);
      if (!answer) {
        // Log audit trail for not found
        const auditEntry: AuditLogEntry = {
          userId: (request as any).user?.id,
          action: 'ACCEPT_ANSWER_NOT_FOUND',
          resourceType: 'answer',
          resourceId: request.params.id,
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
          statusCode: 404
        };
        logAudit(auditEntry);
        
        await reply.status(404).send({
          error: 'Not Found',
          message: `Answer with id ${request.params.id} not found`
        });
        return;
      }
      
      // Check if user has permission to accept answers
      const canAccept = await this.rbacService.hasPermission(userRole, Permission.ACCEPT_ANSWER);
      
      if (!canAccept) {
        // Log audit trail for unauthorized access
        const auditEntry: AuditLogEntry = {
          userId: (request as any).user?.id,
          action: 'ACCEPT_ANSWER_UNAUTHORIZED',
          resourceType: 'answer',
          resourceId: answer.id,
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
          message: 'You do not have permission to accept this answer'
        });
        return;
      }
      
      const acceptedAnswer = await this.answerService.acceptAnswer(request.params.id, userId);
      
      // Log audit trail
      const auditEntry: AuditLogEntry = {
        userId: (request as any).user?.id,
        action: 'ACCEPT_ANSWER',
        resourceType: 'answer',
        resourceId: acceptedAnswer.id,
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        statusCode: 200
      };
      logAudit(auditEntry);
      
      await reply.send(acceptedAnswer);
    } catch (error: any) {
      // Log audit trail for error
      const auditEntry: AuditLogEntry = {
        userId: (request as any).user?.id,
        action: 'ACCEPT_ANSWER_ERROR',
        resourceType: 'answer',
        resourceId: request.params.id,
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        statusCode: 400,
        details: {
          error: error.message
        }
      };
      logAudit(auditEntry);
      
      if (error.message.includes('not found')) {
        await reply.status(404).send({
          error: 'Not Found',
          message: error.message
        });
      } else {
        await reply.status(400).send({
          error: 'Bad Request',
          message: error.message
        });
      }
    }
  }

  async generateSuggestedAnswer(request: FastifyRequest<GenerateSuggestedAnswerRequest>, reply: FastifyReply): Promise<void> {
    try {
      const suggestion = await this.answerService.generateSuggestedAnswer(request.params.questionId);
      
      // Log audit trail
      const auditEntry: AuditLogEntry = {
        userId: (request as any).user?.id,
        action: 'GENERATE_SUGGESTED_ANSWER',
        resourceType: 'answer',
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        statusCode: 200,
        details: {
          questionId: request.params.questionId,
          suggestionLength: suggestion.length
        }
      };
      logAudit(auditEntry);
      
      await reply.send({
        questionId: request.params.questionId,
        suggestion
      });
    } catch (error: any) {
      // Log audit trail for error
      const auditEntry: AuditLogEntry = {
        userId: (request as any).user?.id,
        action: 'GENERATE_SUGGESTED_ANSWER_ERROR',
        resourceType: 'answer',
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        statusCode: 500,
        details: {
          questionId: request.params.questionId,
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