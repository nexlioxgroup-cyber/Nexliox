import { FastifyRequest, FastifyReply } from 'fastify';
import Joi from 'joi';

/**
 * Validation middleware for the Help & Support Service.
 * This module provides request validation for all API endpoints using Joi schemas.
 */

// Validation schemas for different request types

/**
 * Schema for creating a new ticket.
 */
const createTicketSchema = Joi.object({
  subject: Joi.string().min(1).max(255).required(),
  body: Joi.string().min(1).required(),
  channelId: Joi.string().valid('in_app', 'email', 'phone', 'chat').required(),
  priority: Joi.string().valid('low', 'medium', 'high', 'urgent').optional()
});

/**
 * Schema for updating an existing ticket.
 */
const updateTicketSchema = Joi.object({
  subject: Joi.string().min(1).max(255).optional(),
  body: Joi.string().min(1).optional(),
  status: Joi.string().valid('open', 'in_progress', 'resolved', 'closed', 'escalated').optional(),
  priority: Joi.string().valid('low', 'medium', 'high', 'urgent').optional(),
  assigneeId: Joi.string().uuid().optional().allow(null)
});

/**
 * Schema for creating a new comment.
 */
const createCommentSchema = Joi.object({
  body: Joi.string().min(1).required(),
  isInternal: Joi.boolean().optional().default(false)
});

/**
 * Schema for updating an existing comment.
 */
const updateCommentSchema = Joi.object({
  body: Joi.string().min(1).optional()
});

/**
 * Schema for creating a new SLA policy.
 */
const createSLAPolicySchema = Joi.object({
  tier: Joi.string().valid('standard', 'premium', 'vip').required(),
  responseTimeTarget: Joi.number().integer().min(1).required(),
  resolutionTimeTarget: Joi.number().integer().min(1).required(),
  queueId: Joi.string().uuid().required()
});

/**
 * Schema for updating an existing SLA policy.
 */
const updateSLAPolicySchema = Joi.object({
  tier: Joi.string().valid('standard', 'premium', 'vip').optional(),
  responseTimeTarget: Joi.number().integer().min(1).optional(),
  resolutionTimeTarget: Joi.number().integer().min(1).optional(),
  queueId: Joi.string().uuid().optional()
});

/**
 * Schema for triage requests.
 */
const triageRequestSchema = Joi.object({
  content: Joi.string().required()
});

/**
 * Schema for creating a new knowledge base article.
 */
const createArticleSchema = Joi.object({
  title: Joi.string().min(1).max(255).required(),
  content: Joi.string().min(1).required(),
  tags: Joi.array().items(Joi.string()).required()
});

/**
 * Schema for updating an existing knowledge base article.
 */
const updateArticleSchema = Joi.object({
  title: Joi.string().min(1).max(255).optional(),
  content: Joi.string().min(1).optional(),
  tags: Joi.array().items(Joi.string()).optional()
});

/**
 * Schema for exporting audit logs.
 */
const exportAuditLogsSchema = Joi.object({
  userId: Joi.string().uuid().required()
});

/**
 * Generic validation middleware function.
 * Validates the request body against a Joi schema and returns appropriate error responses.
 * @param schema - Joi schema to validate against
 * @returns Fastify preHandler function
 */
export const validateRequest = (schema: Joi.ObjectSchema) => {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { error, value } = schema.validate(request.body);
      if (error) {
        return reply.status(400).send({
          error: {
            code: 'VALIDATION_ERROR',
            message: error.details[0].message
          }
        });
      }
      request.body = value;
    } catch (err) {
      request.log.error(err);
      return reply.status(500).send({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Internal server error'
        }
      });
    }
  };
};

// Export individual validation middlewares

/**
 * Validation middleware for creating tickets.
 */
export const validateCreateTicket = validateRequest(createTicketSchema);

/**
 * Validation middleware for updating tickets.
 */
export const validateUpdateTicket = validateRequest(updateTicketSchema);

/**
 * Validation middleware for creating comments.
 */
export const validateCreateComment = validateRequest(createCommentSchema);

/**
 * Validation middleware for updating comments.
 */
export const validateUpdateComment = validateRequest(updateCommentSchema);

/**
 * Validation middleware for creating SLA policies.
 */
export const validateCreateSLAPolicy = validateRequest(createSLAPolicySchema);

/**
 * Validation middleware for updating SLA policies.
 */
export const validateUpdateSLAPolicy = validateRequest(updateSLAPolicySchema);

/**
 * Validation middleware for triage requests.
 */
export const validateTriageRequest = validateRequest(triageRequestSchema);

/**
 * Validation middleware for creating knowledge base articles.
 */
export const validateCreateArticle = validateRequest(createArticleSchema);

/**
 * Validation middleware for updating knowledge base articles.
 */
export const validateUpdateArticle = validateRequest(updateArticleSchema);

/**
 * Validation middleware for exporting audit logs.
 */
export const validateExportAuditLogs = validateRequest(exportAuditLogsSchema);