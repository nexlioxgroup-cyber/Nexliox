import { FastifyRequest, FastifyReply, HookHandlerDoneFunction } from 'fastify';

/**
 * Rate limiter to prevent abuse of search endpoints
 */
export class RateLimiter {
  private static requestCounts: Map<string, { count: number; resetTime: number }> = new Map();
  private static readonly WINDOW_SIZE_MS = 60000; // 1 minute
  private static readonly MAX_REQUESTS = 60; // 60 requests per minute

  /**
   * Apply rate limiting to requests
   * @param request Fastify request object
   * @param reply Fastify reply object
   * @param done Callback to continue request processing
   */
  static async apply(
    request: FastifyRequest,
    reply: FastifyReply,
    done: HookHandlerDoneFunction
  ): Promise<void> {
    try {
      const clientId = this.getClientId(request);
      const now = Date.now();
      
      let clientData = this.requestCounts.get(clientId);
      
      // Reset count if window has expired
      if (!clientData || clientData.resetTime <= now) {
        clientData = {
          count: 0,
          resetTime: now + this.WINDOW_SIZE_MS
        };
        this.requestCounts.set(clientId, clientData);
      }
      
      // Increment request count
      clientData.count++;
      
      // Check if limit exceeded
      if (clientData.count > this.MAX_REQUESTS) {
        reply.status(429).send({ 
          error: 'Rate limit exceeded', 
          message: `Maximum ${this.MAX_REQUESTS} requests per minute allowed` 
        });
        return;
      }
      
      // Add rate limit headers
      reply.header('X-RateLimit-Limit', this.MAX_REQUESTS);
      reply.header('X-RateLimit-Remaining', this.MAX_REQUESTS - clientData.count);
      reply.header('X-RateLimit-Reset', new Date(clientData.resetTime).toISOString());
      
      done();
    } catch (error) {
      console.error('Rate limiting error:', error);
      done(); // Allow request to proceed if rate limiting fails
    }
  }

  /**
   * Get client identifier for rate limiting
   * @param request Fastify request object
   * @returns Client identifier
   */
  private static getClientId(request: FastifyRequest): string {
    // Use IP address as client identifier
    // In a real implementation, you might also use API keys or user IDs
    return request.ip || 'unknown';
  }

  /**
   * Reset rate limit for a specific client
   * @param clientId Client identifier
   */
  static resetClient(clientId: string): void {
    this.requestCounts.delete(clientId);
  }

  /**
   * Clear all rate limit data
   */
  static clearAll(): void {
    this.requestCounts.clear();
  }
}