import { FastifyRequest, FastifyReply, HookHandlerDoneFunction } from 'fastify';
import { CentralizedRateLimitService } from '@infrastructure/rate-limiting/CentralizedRateLimitService';
import { getConfig } from '@bootstrap/config';

/**
 * Rate limiting middleware for search and discovery operations
 */
export class SearchRateLimitMiddleware {
  private rateLimitService: CentralizedRateLimitService;

  constructor() {
    const config = getConfig();
    const redisUrl = `redis://${config.redisHost}:${config.redisPort}`;
    this.rateLimitService = new CentralizedRateLimitService(redisUrl);
  }

  /**
   * Apply rate limiting to search operations
   * @param request Fastify request object
   * @param reply Fastify reply object
   * @param done Callback function
   */
  async applySearchRateLimit(
    request: FastifyRequest, 
    reply: FastifyReply, 
    done: HookHandlerDoneFunction
  ): Promise<void> {
    try {
      // Get the client identifier (user ID or IP address)
      const clientId = this.getClientIdentifier(request);
      
      // Determine the operation based on the route
      const operation = this.getSearchOperationFromRoute(request);
      
      // Check if the client is blocked
      const isBlocked = await this.rateLimitService.isIdentifierBlocked(clientId, operation);
      if (isBlocked) {
        reply.code(429).send({
          error: 'Too Many Requests',
          message: 'Rate limit exceeded and client is temporarily blocked',
        });
        return;
      }
      
      // Check if the operation is allowed
      const isAllowed = await this.rateLimitService.isAllowed(clientId, operation);
      if (!isAllowed) {
        // Block the client for 10 minutes if they've exceeded the rate limit
        await this.rateLimitService.blockIdentifier(clientId, operation, 600);
        
        reply.code(429).send({
          error: 'Too Many Requests',
          message: 'Rate limit exceeded',
        });
        return;
      }
      
      // Record the operation
      await this.rateLimitService.recordOperation(clientId, operation);
      
      // Add rate limit headers
      const rateLimitInfo = await this.rateLimitService.getRateLimitInfo(clientId, operation);
      reply.header('X-RateLimit-Limit', rateLimitInfo.limit);
      reply.header('X-RateLimit-Remaining', rateLimitInfo.remaining);
      reply.header('X-RateLimit-Reset', new Date(rateLimitInfo.resetTime).toUTCString());
      
      done();
    } catch (error) {
      console.error('Error applying search rate limit:', error);
      // Allow request to proceed if rate limiting fails
      done();
    }
  }

  /**
   * Get client identifier for rate limiting
   * @param request Fastify request object
   * @returns Client identifier (user ID or IP address)
   */
  private getClientIdentifier(request: FastifyRequest): string {
    // Try to get user ID from JWT token
    const userId = (request as any).user?.id;
    if (userId) {
      return userId;
    }
    
    // Fallback to IP address
    return request.ip || 'unknown';
  }

  /**
   * Get search operation identifier from the route
   * @param request Fastify request object
   * @returns Operation identifier
   */
  private getSearchOperationFromRoute(request: FastifyRequest): string {
    // Map HTTP methods and routes to search operations
    const method = request.method.toLowerCase();
    const route = request.routeOptions.url;
    
    // Check if route is defined
    if (!route) {
      return 'search:general';
    }
    
    // Search routes
    if (route.startsWith('/search')) {
      if (route.includes('/semantic')) return 'search:semantic';
      if (route.includes('/autocomplete')) return 'search:autocomplete';
      if (route.includes('/bulk-index')) return 'search:bulk_index';
      return 'search:general';
    }
    
    // Discovery routes
    if (route.startsWith('/discovery')) {
      if (route.includes('/trending')) return 'discovery:trending';
      return 'discovery:general';
    }
    
    // Compliance routes
    if (route.startsWith('/compliance')) {
      return 'compliance:general';
    }
    
    // Default to general search operation
    if (method === 'get') return 'search:read';
    if (method === 'post' || method === 'put' || method === 'patch' || method === 'delete') {
      return 'search:write';
    }
    
    return 'search:general';
  }
}