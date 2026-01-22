import { FastifyRequest, FastifyReply, FastifyInstance, HookHandlerDoneFunction } from 'fastify';
import logger from '@nexliox/logger';
import { ServiceError } from '@nexliox/types';

// Error handling middleware
export function errorHandler(
  error: Error | ServiceError,
  request: FastifyRequest,
  reply: FastifyReply
) {
  logger.error('Unhandled error', { 
    error: error.message, 
    stack: (error as Error).stack,
    url: request.url,
    method: request.method
  });

  // If it's a service error, use its properties
  if ('code' in error && 'message' in error) {
    const serviceError = error as ServiceError;
    return reply.status(500).send({
      success: false,
      error: {
        code: serviceError.code,
        message: serviceError.message,
        details: serviceError.details
      }
    });
  }

  // Default error response
  return reply.status(500).send({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred'
    }
  });
}

// Logging middleware
export function requestLogger(
  request: FastifyRequest,
  reply: FastifyReply,
  done: HookHandlerDoneFunction
) {
  const startTime = Date.now();
  
  // Log the incoming request
  logger.info('Incoming request', {
    method: request.method,
    url: request.url,
    headers: request.headers,
    body: request.body,
    query: request.query,
    timestamp: new Date().toISOString()
  });

  // Capture the response
  reply.raw.on('finish', () => {
    const duration = Date.now() - startTime;
    
    logger.info('Outgoing response', {
      method: request.method,
      url: request.url,
      statusCode: reply.statusCode,
      duration: `${duration}ms`,
      timestamp: new Date().toISOString()
    });
  });

  done();
}

// Authentication middleware
export function authMiddleware(
  request: FastifyRequest,
  reply: FastifyReply,
  done: HookHandlerDoneFunction
): void {
  const authHeader = request.headers.authorization;
  
  if (!authHeader) {
    reply.status(401).send({
      success: false,
      error: {
        code: 'UNAUTHORIZED',
        message: 'Authorization header is required'
      }
    });
    return;
  }
  
  // In a real implementation, you would validate the token here
  // For now, we'll just check if it starts with "Bearer "
  if (!authHeader.startsWith('Bearer ')) {
    reply.status(401).send({
      success: false,
      error: {
        code: 'INVALID_TOKEN',
        message: 'Invalid authorization token'
      }
    });
    return;
  }
  
  // Extract the token (in a real implementation, you would validate it)
  const token = authHeader.substring(7);
  (request as any).user = { id: 'user-id-from-token' }; // Mock user data
  
  done();
}

// Rate limiting middleware
export function rateLimiter(maxRequests: number = 100, windowMs: number = 60000) {
  const requests = new Map<string, { count: number; resetTime: number }>();
  
  return (
    request: FastifyRequest,
    reply: FastifyReply,
    done: HookHandlerDoneFunction
  ) => {
    const clientId = request.ip || 'unknown';
    const now = Date.now();
    
    if (!requests.has(clientId)) {
      requests.set(clientId, { count: 1, resetTime: now + windowMs });
      done();
      return;
    }
    
    const clientData = requests.get(clientId)!;
    
    if (now > clientData.resetTime) {
      // Reset the window
      clientData.count = 1;
      clientData.resetTime = now + windowMs;
      done();
      return;
    }
    
    if (clientData.count >= maxRequests) {
      reply.status(429).send({
        success: false,
        error: {
          code: 'RATE_LIMIT_EXCEEDED',
          message: 'Too many requests, please try again later'
        }
      });
      return;
    }
    
    clientData.count++;
    done();
  };
}