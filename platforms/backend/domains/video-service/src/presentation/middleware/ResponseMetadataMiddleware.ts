import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { randomUUID } from 'crypto';

export interface ResponseMetadata {
  requestId: string;
  timestamp: string;
  version: string;
  environment: string;
  responseTime?: number;
  path?: string;
  method?: string;
  userAgent?: string;
  ip?: string;
}

declare module 'fastify' {
  interface FastifyRequest {
    metadata?: {
      startTime: number;
      requestId: string;
    };
  }
  
  interface FastifyReply {
    metadata?: ResponseMetadata;
    sendWithMetadata?: (data: any, statusCode?: number) => Promise<FastifyReply>;
  }
}

/**
 * Middleware to enrich API responses with metadata
 */
export class ResponseMetadataMiddleware {
  /**
   * Register the response metadata middleware
   * @param fastify Fastify instance
   */
  static register(fastify: FastifyInstance) {
    // Add request hook to capture start time and generate request ID
    fastify.addHook('onRequest', async (request: FastifyRequest, reply: FastifyReply) => {
      // Generate unique request ID
      const requestId = randomUUID();
      
      // Capture start time for response time calculation
      const startTime = Date.now();
      
      // Attach metadata to request
      request.metadata = {
        startTime,
        requestId
      };
      
      // Add basic headers
      reply.header('X-Request-ID', requestId);
      reply.header('X-Response-Time', '0ms');
      
      // Add utility method to reply object
      reply.sendWithMetadata = async (data: any, statusCode: number = 200) => {
        return ResponseMetadataMiddleware.sendWithMetadata(reply, data, statusCode);
      };
    });
    
    // Add pre-handler hook to add version and environment info
    fastify.addHook('preHandler', async (request: FastifyRequest, reply: FastifyReply) => {
      // Prepare response metadata
      reply.metadata = {
        requestId: request.metadata?.requestId || randomUUID(),
        timestamp: new Date().toISOString(),
        version: process.env.SERVICE_VERSION || '1.0.0',
        environment: process.env.NODE_ENV || 'development',
        path: request.url,
        method: request.method,
        userAgent: request.headers['user-agent'] as string,
        ip: request.ip
      };
    });
    
    // Add pre-serialization hook to enrich JSON responses with metadata
    fastify.addHook('preSerialization', async (request: FastifyRequest, reply: FastifyReply, payload: any) => {
      // Only enrich successful JSON responses (status codes 2xx)
      if (reply.statusCode >= 200 && reply.statusCode < 300 && reply.getHeader('content-type')?.toString().includes('application/json')) {
        // Calculate response time
        const responseTime = request.metadata?.startTime 
          ? Date.now() - request.metadata.startTime 
          : 0;
        
        // Update response time header
        reply.header('X-Response-Time', `${responseTime}ms`);
        
        // Enrich the response with metadata
        return {
          data: payload,
          metadata: {
            ...reply.metadata,
            responseTime,
            statusCode: reply.statusCode
          }
        };
      }
      
      return payload;
    });
    
    // Add onResponse hook to ensure headers are properly set
    fastify.addHook('onResponse', async (request: FastifyRequest, reply: FastifyReply) => {
      // Calculate response time
      const responseTime = request.metadata?.startTime 
        ? Date.now() - request.metadata.startTime 
        : 0;
      
      // Update response time header
      reply.header('X-Response-Time', `${responseTime}ms`);
    });
  }
  
  /**
   * Utility function to create a response with metadata
   * @param reply Fastify reply object
   * @param data Response data
   * @param statusCode HTTP status code
   */
  static async sendWithMetadata(
    reply: FastifyReply, 
    data: any, 
    statusCode: number = 200
  ) {
    // Calculate response time
    const responseTime = reply.request.metadata?.startTime 
      ? Date.now() - reply.request.metadata.startTime 
      : 0;
    
    // Update response time header
    reply.header('X-Response-Time', `${responseTime}ms`);
    
    // Enrich the response with metadata
    const enrichedResponse = {
      data,
      metadata: {
        ...reply.metadata,
        responseTime,
        statusCode
      }
    };
    
    // Send the enriched response
    return reply.status(statusCode).send(enrichedResponse);
  }
  
  /**
   * Utility function to create an error response with metadata
   * @param reply Fastify reply object
   * @param error Error object or message
   * @param statusCode HTTP status code
   */
  static async sendErrorWithMetadata(
    reply: FastifyReply,
    error: string | Error,
    statusCode: number = 500
  ) {
    // Calculate response time
    const responseTime = reply.request.metadata?.startTime 
      ? Date.now() - reply.request.metadata.startTime 
      : 0;
    
    // Update response time header
    reply.header('X-Response-Time', `${responseTime}ms`);
    
    // Prepare error response
    const errorResponse = {
      error: typeof error === 'string' ? error : error.message,
      ...(typeof error !== 'string' && { code: (error as Error).name }),
      timestamp: new Date().toISOString(),
      requestId: reply.request.metadata?.requestId,
      statusCode
    };
    
    // Send the error response
    return reply.status(statusCode).send(errorResponse);
  }
}