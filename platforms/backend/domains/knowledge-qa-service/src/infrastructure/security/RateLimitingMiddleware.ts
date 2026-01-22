import { FastifyRequest, FastifyReply, DoneFuncWithErrOrRes } from 'fastify';
import { logger } from '@bootstrap/logger';

// Simple in-memory store for rate limiting
// In a production environment, this should use Redis or another distributed store
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

export class RateLimitingMiddleware {
  private windowMs: number;
  private maxRequests: number;
  
  constructor(windowMs: number = 60000, maxRequests: number = 100) {
    this.windowMs = windowMs;
    this.maxRequests = maxRequests;
    
    // Periodically clean up old entries
    setInterval(() => {
      const now = Date.now();
      for (const [key, value] of rateLimitStore.entries()) {
        if (value.resetTime < now) {
          rateLimitStore.delete(key);
        }
      }
    }, 60000); // Clean up every minute
  }
  
  limit(request: FastifyRequest, reply: FastifyReply, done: DoneFuncWithErrOrRes): void {
    try {
      // Get client IP
      const clientIp = request.ip || 'unknown';
      
      // Get current time
      const now = Date.now();
      
      // Get or create rate limit info for this IP
      let rateLimitInfo = rateLimitStore.get(clientIp);
      
      // If no info exists or the window has expired, reset
      if (!rateLimitInfo || rateLimitInfo.resetTime < now) {
        rateLimitInfo = {
          count: 0,
          resetTime: now + this.windowMs
        };
        rateLimitStore.set(clientIp, rateLimitInfo);
      }
      
      // Increment request count
      rateLimitInfo.count++;
      
      // Check if limit exceeded
      if (rateLimitInfo.count > this.maxRequests) {
        const retryAfter = Math.ceil((rateLimitInfo.resetTime - now) / 1000);
        
        reply.header('Retry-After', retryAfter);
        reply.status(429).send({
          error: 'Too Many Requests',
          message: 'Rate limit exceeded. Please try again later.'
        });
        return;
      }
      
      // Set rate limit headers
      reply.header('X-RateLimit-Limit', this.maxRequests);
      reply.header('X-RateLimit-Remaining', this.maxRequests - rateLimitInfo.count);
      reply.header('X-RateLimit-Reset', new Date(rateLimitInfo.resetTime).toISOString());
      
      done();
    } catch (error) {
      logger.error({ error }, 'Rate limiting error');
      done();
    }
  }
}