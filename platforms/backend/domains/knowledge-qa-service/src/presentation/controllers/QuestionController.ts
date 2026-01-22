import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { QuestionService } from '@application/services/QuestionService';
import { AuthMiddleware } from '@infrastructure/security/AuthMiddleware';
import { RBACService, UserRole, Permission } from '@infrastructure/security/RBACService';
import { logAudit, AuditLogEntry } from '@bootstrap/logger';

interface CreateQuestionRequest {
  Body: {
    title: string;
    body: string;
    topics: string[];
  }
}

interface GetQuestionRequest {
  Params: {
    id: string;
  }
}

interface UpdateQuestionRequest {
  Params: {
    id: string;
  }
  Body: {
    title?: string;
    body?: string;
    topics?: string[];
    status?: 'draft' | 'published' | 'archived';
  }
}

interface DeleteQuestionRequest {
  Params: {
    id: string;
  }
}

interface SearchQuestionsRequest {
  Querystring: {
    q: string;
    limit?: string;
    offset?: string;
  }
}

interface GenerateSummaryRequest {
  Params: {
    id: string;
  }
}

export class QuestionController {
  private authMiddleware: AuthMiddleware;
  private rbacService: RBACService;
  
  constructor(private questionService: QuestionService) {
    this.authMiddleware = new AuthMiddleware();
    this.rbacService = new RBACService();
  }

  async registerRoutes(app: FastifyInstance): Promise<void> {
    // Public routes
    app.get('/qa/questions/:id', this.getQuestion.bind(this));
    app.get('/qa/questions', this.searchQuestions.bind(this));
    
    // Authenticated routes
    app.post('/qa/questions', {
      preHandler: this.authMiddleware.authorize([UserRole.USER, UserRole.EXPERT, UserRole.MODERATOR, UserRole.ADMIN])
    }, (request, reply) => this.createQuestion(request as FastifyRequest<CreateQuestionRequest>, reply));
    
    app.patch('/qa/questions/:id', {
      preHandler: this.authMiddleware.authorize([UserRole.USER, UserRole.EXPERT, UserRole.MODERATOR, UserRole.ADMIN])
    }, (request, reply) => this.updateQuestion(request as FastifyRequest<UpdateQuestionRequest>, reply));
    
    app.delete('/qa/questions/:id', {
      preHandler: this.authMiddleware.authorize([UserRole.USER, UserRole.EXPERT, UserRole.MODERATOR, UserRole.ADMIN])
    }, (request, reply) => this.deleteQuestion(request as FastifyRequest<DeleteQuestionRequest>, reply));
    
    app.get('/qa/:id/summary', {
      preHandler: this.authMiddleware.authorize([UserRole.USER, UserRole.EXPERT, UserRole.MODERATOR, UserRole.ADMIN])
    }, (request, reply) => this.generateSummary(request as FastifyRequest<GenerateSummaryRequest>, reply));
  }

  async createQuestion(request: FastifyRequest<CreateQuestionRequest>, reply: FastifyReply): Promise<void> {
    try {
      // Get the authorId from the authenticated user
      const authorId = (request as any).user.id;
      
      const question = await this.questionService.createQuestion({
        title: request.body.title,
        body: request.body.body,
        topics: request.body.topics,
        authorId
      });
      
      // Log audit trail
      const auditEntry: AuditLogEntry = {
        userId: authorId,
        action: 'CREATE_QUESTION',
        resourceType: 'question',
        resourceId: question.id,
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        statusCode: 201,
        details: {
          title: request.body.title,
          topics: request.body.topics
        }
      };
      logAudit(auditEntry);
      
      await reply.status(201).send(question);
    } catch (error: any) {
      // Log audit trail for failed attempt
      const auditEntry: AuditLogEntry = {
        userId: (request as any).user?.id,
        action: 'CREATE_QUESTION_FAILED',
        resourceType: 'question',
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        statusCode: 400,
        details: {
          title: request.body?.title,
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

  async getQuestion(request: FastifyRequest<GetQuestionRequest>, reply: FastifyReply): Promise<void> {
    try {
      const question = await this.questionService.getQuestionById(request.params.id);
      
      if (!question) {
        // Log audit trail for not found
        const auditEntry: AuditLogEntry = {
          userId: (request as any).user?.id,
          action: 'GET_QUESTION_NOT_FOUND',
          resourceType: 'question',
          resourceId: request.params.id,
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
          statusCode: 404
        };
        logAudit(auditEntry);
        
        await reply.status(404).send({
          error: 'Not Found',
          message: `Question with id ${request.params.id} not found`
        });
        return;
      }
      
      // Log audit trail
      const auditEntry: AuditLogEntry = {
        userId: (request as any).user?.id,
        action: 'GET_QUESTION',
        resourceType: 'question',
        resourceId: question.id,
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        statusCode: 200
      };
      logAudit(auditEntry);
      
      await reply.send(question);
    } catch (error: any) {
      // Log audit trail for error
      const auditEntry: AuditLogEntry = {
        userId: (request as any).user?.id,
        action: 'GET_QUESTION_ERROR',
        resourceType: 'question',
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

  async updateQuestion(request: FastifyRequest<UpdateQuestionRequest>, reply: FastifyReply): Promise<void> {
    try {
      // Check if user can update this question
      const userId = (request as any).user.id;
      const userRole = (request as any).user.role as UserRole;
      const question = await this.questionService.getQuestionById(request.params.id);
      
      if (!question) {
        // Log audit trail for not found
        const auditEntry: AuditLogEntry = {
          userId: (request as any).user?.id,
          action: 'UPDATE_QUESTION_NOT_FOUND',
          resourceType: 'question',
          resourceId: request.params.id,
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
          statusCode: 404
        };
        logAudit(auditEntry);
        
        await reply.status(404).send({
          error: 'Not Found',
          message: `Question with id ${request.params.id} not found`
        });
        return;
      }
      
      // Check if user is the author or has admin privileges
      const canUpdate = userId === question.authorId || 
                       await this.rbacService.hasPermission(userRole, Permission.UPDATE_ANY_QUESTION);
      
      if (!canUpdate) {
        // Log audit trail for unauthorized access
        const auditEntry: AuditLogEntry = {
          userId: (request as any).user?.id,
          action: 'UPDATE_QUESTION_UNAUTHORIZED',
          resourceType: 'question',
          resourceId: question.id,
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
          statusCode: 403,
          details: {
            userRole,
            questionAuthorId: question.authorId
          }
        };
        logAudit(auditEntry);
        
        await reply.status(403).send({
          error: 'Forbidden',
          message: 'You do not have permission to update this question'
        });
        return;
      }
      
      const updatedQuestion = await this.questionService.updateQuestion({
        id: request.params.id,
        title: request.body.title,
        body: request.body.body,
        topics: request.body.topics,
        status: request.body.status
      });
      
      // Log audit trail
      const updatedFields: string[] = [];
      if (request.body.title !== undefined) updatedFields.push('title');
      if (request.body.body !== undefined) updatedFields.push('body');
      if (request.body.topics !== undefined) updatedFields.push('topics');
      if (request.body.status !== undefined) updatedFields.push('status');
      
      const auditEntry: AuditLogEntry = {
        userId: (request as any).user?.id,
        action: 'UPDATE_QUESTION',
        resourceType: 'question',
        resourceId: updatedQuestion.id,
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        statusCode: 200,
        details: {
          updatedFields
        }
      };
      logAudit(auditEntry);
      
      await reply.send(updatedQuestion);
    } catch (error: any) {
      // Log audit trail for error
      const auditEntry: AuditLogEntry = {
        userId: (request as any).user?.id,
        action: 'UPDATE_QUESTION_ERROR',
        resourceType: 'question',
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

  async deleteQuestion(request: FastifyRequest<DeleteQuestionRequest>, reply: FastifyReply): Promise<void> {
    try {
      // Check if user can delete this question
      const userId = (request as any).user.id;
      const userRole = (request as any).user.role as UserRole;
      const question = await this.questionService.getQuestionById(request.params.id);
      
      if (!question) {
        // Log audit trail for not found
        const auditEntry: AuditLogEntry = {
          userId: (request as any).user?.id,
          action: 'DELETE_QUESTION_NOT_FOUND',
          resourceType: 'question',
          resourceId: request.params.id,
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
          statusCode: 404
        };
        logAudit(auditEntry);
        
        await reply.status(404).send({
          error: 'Not Found',
          message: `Question with id ${request.params.id} not found`
        });
        return;
      }
      
      // Check if user is the author or has admin privileges
      const canDelete = userId === question.authorId || 
                       await this.rbacService.hasPermission(userRole, Permission.DELETE_ANY_QUESTION);
      
      if (!canDelete) {
        // Log audit trail for unauthorized access
        const auditEntry: AuditLogEntry = {
          userId: (request as any).user?.id,
          action: 'DELETE_QUESTION_UNAUTHORIZED',
          resourceType: 'question',
          resourceId: question.id,
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
          statusCode: 403,
          details: {
            userRole,
            questionAuthorId: question.authorId
          }
        };
        logAudit(auditEntry);
        
        await reply.status(403).send({
          error: 'Forbidden',
          message: 'You do not have permission to delete this question'
        });
        return;
      }
      
      const result = await this.questionService.deleteQuestion(request.params.id);
      
      if (!result) {
        // Log audit trail for not found
        const auditEntry: AuditLogEntry = {
          userId: (request as any).user?.id,
          action: 'DELETE_QUESTION_NOT_FOUND',
          resourceType: 'question',
          resourceId: request.params.id,
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
          statusCode: 404
        };
        logAudit(auditEntry);
        
        await reply.status(404).send({
          error: 'Not Found',
          message: `Question with id ${request.params.id} not found`
        });
        return;
      }
      
      // Log audit trail
      const auditEntry: AuditLogEntry = {
        userId: (request as any).user?.id,
        action: 'DELETE_QUESTION',
        resourceType: 'question',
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
        action: 'DELETE_QUESTION_ERROR',
        resourceType: 'question',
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

  async searchQuestions(request: FastifyRequest<SearchQuestionsRequest>, reply: FastifyReply): Promise<void> {
    try {
      const query = request.query.q;
      const limit = request.query.limit ? parseInt(request.query.limit, 10) : 10;
      const offset = request.query.offset ? parseInt(request.query.offset, 10) : 0;
      
      const questions = await this.questionService.searchQuestions(query, limit, offset);
      
      // Log audit trail
      const auditEntry: AuditLogEntry = {
        userId: (request as any).user?.id,
        action: 'SEARCH_QUESTIONS',
        resourceType: 'question',
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        statusCode: 200,
        details: {
          query,
          limit,
          offset,
          resultCount: questions.length
        }
      };
      logAudit(auditEntry);
      
      await reply.send(questions);
    } catch (error: any) {
      // Log audit trail for error
      const auditEntry: AuditLogEntry = {
        userId: (request as any).user?.id,
        action: 'SEARCH_QUESTIONS_ERROR',
        resourceType: 'question',
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        statusCode: 400,
        details: {
          query: request.query.q,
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

  async generateSummary(request: FastifyRequest<GenerateSummaryRequest>, reply: FastifyReply): Promise<void> {
    try {
      const summary = await this.questionService.generateSummary(request.params.id);
      
      // Log audit trail
      const auditEntry: AuditLogEntry = {
        userId: (request as any).user?.id,
        action: 'GENERATE_SUMMARY',
        resourceType: 'question',
        resourceId: request.params.id,
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        statusCode: 200,
        details: {
          summaryLength: summary.length
        }
      };
      logAudit(auditEntry);
      
      await reply.send({
        questionId: request.params.id,
        summary
      });
    } catch (error: any) {
      // Log audit trail for error
      const auditEntry: AuditLogEntry = {
        userId: (request as any).user?.id,
        action: 'GENERATE_SUMMARY_ERROR',
        resourceType: 'question',
        resourceId: request.params.id,
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        statusCode: error.message.includes('not found') ? 404 : 500,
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
        await reply.status(500).send({
          error: 'Internal Server Error',
          message: error.message
        });
      }
    }
  }
}