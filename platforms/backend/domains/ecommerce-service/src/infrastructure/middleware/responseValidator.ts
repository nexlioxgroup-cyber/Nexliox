import { FastifyReply, FastifyRequest } from 'fastify';
import { EcommerceError } from '../errors/ErrorHandler';

/**
 * Response validator middleware to ensure consistent API responses
 */
export async function validateResponse(request: FastifyRequest, reply: FastifyReply) {
  // Add timestamp to all responses
  reply.headers({
    'X-Response-Time': new Date().toISOString(),
    'X-API-Version': '1.0.0'
  });
}

/**
 * Global error handler with standardized error responses
 */
export function handleGlobalError(error: Error, request: FastifyRequest, reply: FastifyReply) {
  // Log the error
  request.log.error(error);
  
  // Handle custom ecommerce errors
  if (error instanceof EcommerceError) {
    return reply.status(error.statusCode).send({
      error: {
        code: error.code,
        message: error.message,
        details: error.details,
        timestamp: new Date().toISOString(),
        path: request.url
      }
    });
  }
  
  // Handle validation errors from Fastify
  if ((error as any).validation) {
    return reply.status(400).send({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Request validation failed',
        details: (error as any).validation,
        timestamp: new Date().toISOString(),
        path: request.url
      }
    });
  }
  
  // Handle database errors
  if (error.name === 'DatabaseError') {
    return reply.status(500).send({
      error: {
        code: 'DATABASE_ERROR',
        message: 'Database operation failed',
        details: error.message,
        timestamp: new Date().toISOString(),
        path: request.url
      }
    });
  }
  
  // Default error response
  return reply.status(500).send({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred',
      timestamp: new Date().toISOString(),
      path: request.url
    }
  });
}