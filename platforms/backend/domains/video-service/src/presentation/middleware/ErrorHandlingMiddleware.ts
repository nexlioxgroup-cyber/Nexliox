import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { Logger } from '../../infrastructure/logging/Logger';

// Define custom error types
export class AppError extends Error {
  constructor(
    public readonly message: string,
    public readonly code: string = 'INTERNAL_ERROR',
    public readonly statusCode: number = 500,
    public readonly details?: any
  ) {
    super(message);
    this.name = this.constructor.name;
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: any) {
    super(message, 'VALIDATION_ERROR', 400, details);
  }
}

export class AuthenticationError extends AppError {
  constructor(message: string = 'Authentication required') {
    super(message, 'AUTHENTICATION_ERROR', 401);
  }
}

export class AuthorizationError extends AppError {
  constructor(message: string = 'Access denied') {
    super(message, 'AUTHORIZATION_ERROR', 403);
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = 'Resource not found') {
    super(message, 'NOT_FOUND_ERROR', 404);
  }
}

export class BusinessLogicError extends AppError {
  constructor(message: string, details?: any) {
    super(message, 'BUSINESS_LOGIC_ERROR', 422, details);
  }
}

/**
 * Error handling middleware
 */
export class ErrorHandlingMiddleware {
  /**
   * Register the error handling middleware
   * @param fastify Fastify instance
   */
  static register(fastify: FastifyInstance) {
    // Global error handler
    fastify.setErrorHandler((error: any, request: FastifyRequest, reply: FastifyReply) => {
      // Log the error with context
      Logger.logException(error, 'GlobalErrorHandler', {
        url: request.url,
        method: request.method,
        requestId: request.headers['x-request-id'],
        userAgent: request.headers['user-agent'],
        ip: request.ip
      });

      // Handle known error types
      if (error instanceof AppError) {
        return reply.code(error.statusCode).send({
          code: error.code,
          message: error.message,
          details: error.details,
          timestamp: new Date().toISOString(),
          requestId: request.headers['x-request-id']
        });
      }

      // Handle validation errors from Fastify
      if (error.validation) {
        const validationError = new ValidationError('Validation failed', error.validation);
        return reply.code(400).send({
          code: validationError.code,
          message: validationError.message,
          details: validationError.details,
          timestamp: new Date().toISOString(),
          requestId: request.headers['x-request-id']
        });
      }

      // Handle JWT authentication errors
      if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
        const authError = new AuthenticationError('Invalid or expired token');
        return reply.code(401).send({
          code: authError.code,
          message: authError.message,
          timestamp: new Date().toISOString(),
          requestId: request.headers['x-request-id']
        });
      }

      // Handle 404 errors
      if (error.statusCode === 404) {
        const notFoundError = new NotFoundError();
        return reply.code(404).send({
          code: notFoundError.code,
          message: notFoundError.message,
          timestamp: new Date().toISOString(),
          requestId: request.headers['x-request-id']
        });
      }

      // Default error response for unknown errors
      const internalError = new AppError('Internal server error');
      return reply.code(500).send({
        code: internalError.code,
        message: internalError.message,
        timestamp: new Date().toISOString(),
        requestId: request.headers['x-request-id']
      });
    });

    // Handle uncaught exceptions
    process.on('uncaughtException', (error) => {
      Logger.logException(error, 'UncaughtException');
      process.exit(1);
    });

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (reason, promise) => {
      Logger.error('Unhandled Rejection at:', reason as any, { promise });
      process.exit(1);
    });
  }
}