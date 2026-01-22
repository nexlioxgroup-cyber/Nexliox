import { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { logger } from '@src/bootstrap/logger';

export async function errorHandler(
  error: FastifyError,
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  // Generate a unique error ID for tracking
  const errorId = generateErrorId();
  
  // Log the full error details for debugging (not exposed to client)
  logger.error({
    msg: 'Request error',
    errorId,
    error: error.message,
    stack: error.stack,
    url: request.url,
    method: request.method,
    headers: sanitizeHeaders(request.headers),
    body: sanitizeBody(request.body),
    query: request.query,
    params: request.params,
    userId: (request as any).user?.id
  });

  // Handle validation errors
  if (error.validation) {
    // Log validation error details
    logger.warn({
      msg: 'Validation error',
      errorId,
      url: request.url,
      method: request.method,
      validationErrors: error.validation
    });
    
    await reply.status(400).send({
      error: 'Validation Error',
      message: 'The request contains invalid data',
      errorId
    });
    return;
  }

  // Handle custom application errors
  if (error.statusCode) {
    // For client errors (4xx), we can be more specific
    if (error.statusCode >= 400 && error.statusCode < 500) {
      await reply.status(error.statusCode).send({
        error: error.name || 'Client Error',
        message: error.message,
        errorId
      });
    } else {
      // For server errors (5xx), don't expose internal details
      await reply.status(error.statusCode).send({
        error: error.name || 'Server Error',
        message: 'An error occurred while processing your request',
        errorId
      });
    }
    return;
  }

  // Handle internal server errors - don't expose internal details
  await reply.status(500).send({
    error: 'Internal Server Error',
    message: 'An unexpected error occurred while processing your request',
    errorId
  });
}

// Generate a unique error ID for tracking
function generateErrorId(): string {
  return 'err_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// Sanitize headers to remove sensitive information
function sanitizeHeaders(headers: any): any {
  const sanitized: any = {};
  const sensitiveKeys = ['authorization', 'cookie', 'x-api-key', 'x-auth-token'];
  
  for (const [key, value] of Object.entries(headers)) {
    if (!sensitiveKeys.includes(key.toLowerCase())) {
      sanitized[key] = value;
    } else {
      sanitized[key] = '[REDACTED]';
    }
  }
  
  return sanitized;
}

// Sanitize body to remove sensitive information
function sanitizeBody(body: any): any {
  if (!body || typeof body !== 'object') {
    return body;
  }
  
  const sanitized: any = {};
  const sensitiveKeys = ['password', 'secret', 'token', 'apikey', 'api_key'];
  
  for (const [key, value] of Object.entries(body)) {
    if (!sensitiveKeys.includes(key.toLowerCase())) {
      sanitized[key] = value;
    } else {
      sanitized[key] = '[REDACTED]';
    }
  }
  
  return sanitized;
}