import { FastifyError, FastifyRequest, FastifyReply } from 'fastify';
import { ServiceError } from '@nexliox/types';

// Remove the local ServiceError interface definition since we're importing it

export class AppError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly statusCode: number = 500,
    public readonly details?: any
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: any) {
    super('VALIDATION_ERROR', message, 400, details);
    this.name = 'ValidationError';
  }
}

export class AuthenticationError extends AppError {
  constructor(message: string = 'Authentication required') {
    super('AUTHENTICATION_ERROR', message, 401);
    this.name = 'AuthenticationError';
  }
}

export class AuthorizationError extends AppError {
  constructor(message: string = 'Access denied') {
    super('AUTHORIZATION_ERROR', message, 403);
    this.name = 'AuthorizationError';
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = 'Resource not found') {
    super('NOT_FOUND_ERROR', message, 404);
    this.name = 'NotFoundError';
  }
}

export function errorHandler(error: FastifyError | AppError | Error, request: FastifyRequest, reply: FastifyReply) {
  // Log the error
  console.error('Error occurred:', {
    error: error.message,
    stack: error.stack,
    url: request.url,
    method: request.method,
    headers: request.headers,
    body: request.body,
    query: request.query,
    timestamp: new Date().toISOString()
  });

  // Handle known error types
  if (error instanceof AppError) {
    return reply.status(error.statusCode).send({
      success: false,
      error: {
        code: error.code,
        message: error.message,
        details: error.details
      },
      statusCode: error.statusCode
    });
  }

  // Handle Fastify errors
  if ((error as FastifyError).statusCode) {
    const fastifyError = error as FastifyError;
    const statusCode = fastifyError.statusCode || 500;
    return reply.status(statusCode).send({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: fastifyError.message,
        details: fastifyError.validation
      },
      statusCode: statusCode
    });
  }

  // Default error response
  return reply.status(500).send({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    },
    statusCode: 500
  });
}