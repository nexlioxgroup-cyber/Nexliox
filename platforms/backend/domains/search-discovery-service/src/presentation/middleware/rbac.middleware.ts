// RBAC middleware for search-discovery-service

import { FastifyRequest, FastifyReply, HookHandlerDoneFunction } from 'fastify';
import { RBACService, Role, UserContext } from '@infrastructure/security/RBACService';

export class RBACMiddleware {
  private rbacService: RBACService;

  constructor() {
    this.rbacService = new RBACService();
  }
  
  /**
   * Authorize a user for a specific resource and action
   * @param request Fastify request object
   * @param reply Fastify reply object
   * @param done Callback function
   * @param resource The resource to authorize access to
   * @param action The action to authorize
   */
  async authorize(
    request: FastifyRequest, 
    reply: FastifyReply, 
    done: HookHandlerDoneFunction,
    resource: string,
    action: string
  ): Promise<void> {
    try {
      // Get user context from request
      const userContext = this.getUserContext(request);
      
      if (!userContext) {
        reply.code(401).send({
          error: 'Unauthorized',
          message: 'User context not found',
        });
        return;
      }
      
      // Check if user has permission
      const isAuthorized = await this.rbacService.hasPermission(userContext, resource, action);
      
      if (!isAuthorized) {
        reply.code(403).send({
          error: 'Forbidden',
          message: `User does not have permission to ${action} ${resource}`,
        });
        return;
      }
      
      done();
    } catch (error) {
      console.error('Error during RBAC authorization:', error);
      reply.code(500).send({
        error: 'Internal Server Error',
        message: 'Authorization check failed',
      });
    }
  }
  
  /**
   * Extract user context from the request
   * @param request Fastify request object
   * @returns User context or null if not found
   */
  private getUserContext(request: FastifyRequest): UserContext | null {
    // Try to get user context from the request
    const user = (request as any).user;
    
    if (!user) {
      return null;
    }
    
    return {
      userId: user.id,
      role: user.role || Role.USER,
      tenantId: user.tenantId,
    };
  }
  
  /**
   * Get the RBAC service instance
   * @returns RBAC service instance
   */
  getRBACService(): RBACService {
    return this.rbacService;
  }
}