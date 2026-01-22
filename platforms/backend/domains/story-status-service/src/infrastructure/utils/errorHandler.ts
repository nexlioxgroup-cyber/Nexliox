import { FastifyReply, FastifyRequest } from 'fastify';
import { CustomError } from '../../application/errors/CustomError';
import logger from '../observability/logging';

interface ErrorResponse {
  error: string;
  message: string;
  statusCode: number;
  errorCode?: string;
  details?: Record<string, any>;
  timestamp: string;
  path?: string;
}

export function handleErrorResponse(error: any, request: FastifyRequest, reply: FastifyReply): void {
  // Log the error with context
  logger.error('Request error', {
    error: error.message,
    stack: error.stack,
    url: request.url,
    method: request.method,
    headers: request.headers,
    params: request.params,
    query: request.query,
    body: request.body,
    user: (request as any).user?.id || 'anonymous'
  });

  // Handle custom errors
  if (error instanceof CustomError) {
    const errorResponse: ErrorResponse = {
      error: error.name,
      message: error.message,
      statusCode: error.statusCode,
      errorCode: error.errorCode,
      details: error.details,
      timestamp: new Date().toISOString(),
      path: request.url
    };

    reply.status(error.statusCode).send(errorResponse);
    return;
  }

  // Handle Fastify validation errors
  if (error.validation) {
    const errorResponse: ErrorResponse = {
      error: 'ValidationError',
      message: 'Validation failed',
      statusCode: 400,
      errorCode: 'VALIDATION_ERROR',
      details: {
        validation: error.validation
      },
      timestamp: new Date().toISOString(),
      path: request.url
    };

    reply.status(400).send(errorResponse);
    return;
  }

  // Handle generic errors
  const errorResponse: ErrorResponse = {
    error: 'InternalServerError',
    message: 'An unexpected error occurred',
    statusCode: 500,
    errorCode: 'INTERNAL_SERVER_ERROR',
    timestamp: new Date().toISOString(),
    path: request.url
  };

  reply.status(500).send(errorResponse);
}

export function handleNotFoundError(request: FastifyRequest, reply: FastifyReply): void {
  const errorResponse: ErrorResponse = {
    error: 'NotFoundError',
    message: 'The requested resource was not found',
    statusCode: 404,
    errorCode: 'NOT_FOUND_ERROR',
    timestamp: new Date().toISOString(),
    path: request.url
  };

  reply.status(404).send(errorResponse);
}