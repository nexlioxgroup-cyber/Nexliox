import { FastifyRequest, FastifyReply, HookHandlerDoneFunction } from 'fastify';
import { CentralizedRateLimitService } from './CentralizedRateLimitService';

/**
 * Rate limiting middleware for Fastify applications
 */
export class RateLimitMiddleware {
  private rateLimitService: CentralizedRateLimitService;

  constructor(rateLimitService: CentralizedRateLimitService) {
    this.rateLimitService = rateLimitService;
  }

  /**
   * Apply rate limiting to a request
   * @param request Fastify request object
   * @param reply Fastify reply object
   * @param done Callback function
   */
  async applyRateLimit(
    request: FastifyRequest, 
    reply: FastifyReply, 
    done: HookHandlerDoneFunction
  ): Promise<void> {
    try {
      // Get the client identifier (user ID or IP address)
      const clientId = this.getClientIdentifier(request);
      
      // Determine the operation based on the route
      const operation = this.getOperationFromRoute(request);
      
      // Get user type for rate limiting
      const userType = this.getUserType(request);
      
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
      const isAllowed = await this.rateLimitService.isAllowed(clientId, operation, undefined, userType);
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
      const rateLimitInfo = await this.rateLimitService.getRateLimitInfo(clientId, operation, undefined, userType);
      reply.header('X-RateLimit-Limit', rateLimitInfo.limit);
      reply.header('X-RateLimit-Remaining', rateLimitInfo.remaining);
      reply.header('X-RateLimit-Reset', new Date(rateLimitInfo.resetTime).toUTCString());
      
      done();
    } catch (error) {
      console.error('Error applying rate limit:', error);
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
   * Get user type from the request
   * @param request Fastify request object
   * @returns User type (standard, creator, business)
   */
  private getUserType(request: FastifyRequest): 'standard' | 'creator' | 'business' {
    // Try to get user type from JWT token or user object
    const userType = (request as any).user?.type;
    if (userType && ['standard', 'creator', 'business'].includes(userType)) {
      return userType as 'standard' | 'creator' | 'business';
    }
    
    // Default to standard user type
    return 'standard';
  }

  /**
   * Get operation identifier from the route
   * @param request Fastify request object
   * @returns Operation identifier
   */
  private getOperationFromRoute(request: FastifyRequest): string {
    // Map HTTP methods and routes to operations
    const method = request.method.toLowerCase();
    const route = request.routeOptions.url;
    
    // Check if route is defined
    if (!route) {
      return 'api:general';
    }
    
    // Authentication routes
    if (route.startsWith('/auth')) {
      if (route.includes('/login')) return 'auth:login';
      if (route.includes('/signup')) return 'auth:signup';
      if (route.includes('/otp')) return 'auth:otp';
      if (route.includes('/refresh')) return 'auth:refresh';
      return 'auth:general';
    }
    
    // User profile routes
    if (route.startsWith('/users') || route.startsWith('/profile')) {
      if (method === 'post' || method === 'put' || method === 'patch') {
        return 'user:profile_update';
      }
      return 'user:profile_read';
    }
    
    // Social feed routes
    if (route.startsWith('/posts')) {
      if (method === 'post') return 'user:post_create';
      return 'user:post_read';
    }
    
    // Comment routes
    if (route.startsWith('/comments')) {
      if (method === 'post') return 'user:comment_create';
      return 'user:comment_read';
    }
    
    // Like routes
    if (route.startsWith('/likes')) {
      return 'user:like';
    }
    
    // Payment routes
    if (route.startsWith('/payments')) {
      return 'payment:transaction';
    }
    
    // Video routes
    if (route.startsWith('/videos')) {
      if (route.includes('/upload')) return 'video:upload';
      return 'video:view';
    }
    
    // Default to general API operation
    if (method === 'get') return 'api:read';
    if (method === 'post' || method === 'put' || method === 'patch' || method === 'delete') {
      return 'api:write';
    }
    
    return 'api:general';
  }
}