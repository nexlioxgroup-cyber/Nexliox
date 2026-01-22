// RBAC middleware for Recommendation Engine

import { Role, Permission, RBACService } from '../../infrastructure/security/RBACService';

export class RBACMiddleware {
  private rbacService: RBACService;

  constructor() {
    this.rbacService = new RBACService();
  }

  /**
   * Middleware to check if user has required permission
   * @param requiredPermission The permission required to access the resource
   */
  async authorize(requiredPermission: Permission) {
    return async (request: any, reply: any, done: any) => {
      try {
        // Extract user role from request
        // In a real implementation, this would come from JWT token or session
        const userRole = request.headers['x-user-role'] || Role.USER;
        
        // Check if user has required permission
        const hasPermission = await this.rbacService.hasPermission(userRole as Role, requiredPermission);
        
        if (!hasPermission) {
          return reply.status(403).send({
            error: 'Forbidden',
            message: 'Insufficient permissions'
          });
        }
        
        done();
      } catch (error) {
        return reply.status(500).send({
          error: 'Internal Server Error',
          message: 'Failed to check permissions'
        });
      }
    };
  }

  /**
   * Middleware to check if user has any of the required permissions
   * @param requiredPermissions List of permissions, user needs at least one
   */
  async authorizeAny(requiredPermissions: Permission[]) {
    return async (request: any, reply: any, done: any) => {
      try {
        // Extract user role from request
        // In a real implementation, this would come from JWT token or session
        const userRole = request.headers['x-user-role'] || Role.USER;
        
        // Check if user has any of the required permissions
        const hasPermission = await this.rbacService.hasAnyPermission(userRole as Role, requiredPermissions);
        
        if (!hasPermission) {
          return reply.status(403).send({
            error: 'Forbidden',
            message: 'Insufficient permissions'
          });
        }
        
        done();
      } catch (error) {
        return reply.status(500).send({
          error: 'Internal Server Error',
          message: 'Failed to check permissions'
        });
      }
    };
  }

  /**
   * Middleware to check if user has all of the required permissions
   * @param requiredPermissions List of permissions, user needs all of them
   */
  async authorizeAll(requiredPermissions: Permission[]) {
    return async (request: any, reply: any, done: any) => {
      try {
        // Extract user role from request
        // In a real implementation, this would come from JWT token or session
        const userRole = request.headers['x-user-role'] || Role.USER;
        
        // Check if user has all of the required permissions
        const hasPermission = await this.rbacService.hasAllPermissions(userRole as Role, requiredPermissions);
        
        if (!hasPermission) {
          return reply.status(403).send({
            error: 'Forbidden',
            message: 'Insufficient permissions'
          });
        }
        
        done();
      } catch (error) {
        return reply.status(500).send({
          error: 'Internal Server Error',
          message: 'Failed to check permissions'
        });
      }
    };
  }
}