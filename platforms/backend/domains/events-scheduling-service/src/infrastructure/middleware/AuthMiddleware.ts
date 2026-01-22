import { FastifyRequest, FastifyReply } from 'fastify';
import { UnauthorizedError, ForbiddenError } from '../errors/CustomErrors';
import { JWTService } from './JWTService';

export interface AuthOptions {
  roles?: string[];
  permissions?: string[];
}

let jwtService: JWTService | null = null;

export function initializeJWTService(secret: string) {
  jwtService = new JWTService(secret);
}

export function getJWTService(): JWTService | null {
  return jwtService;
}

export async function authenticate(request: FastifyRequest<any, any, any, any, any, any, any, any, any>, reply: FastifyReply<any, any, any, any, any, any, any, any, any>) {
  if (!jwtService) {
    throw new Error('JWT service not initialized');
  }
  
  try {
    const authHeader = request.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('Missing or invalid authorization header');
    }
    
    const token = authHeader.substring(7);
    const payload = await jwtService.verify(token);
    
    if (!payload) {
      throw new UnauthorizedError('Invalid or expired token');
    }
    
    // Attach user info to the request
    (request as any).user = {
      id: payload.sub
    };
    
    // Check if user is authenticated
    if (!(request as any).user) {
      throw new UnauthorizedError('Authentication required');
    }
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      throw error;
    }
    throw new UnauthorizedError('Invalid or missing authentication token');
  }
}

export function authorize(options: AuthOptions = {}) {
  return async (request: FastifyRequest<any, any, any, any, any, any, any, any, any>, reply: FastifyReply<any, any, any, any, any, any, any, any, any>) => {
    // This would check user roles/permissions in a real implementation
    // For now, we'll just verify the user is authenticated
    if (!(request as any).user) {
      throw new ForbiddenError('Insufficient permissions');
    }
    
    // Additional role/permission checks would go here
    if (options.roles && options.roles.length > 0) {
      // Check user roles
      const userRoles = (request as any).user?.roles || [];
      const hasRequiredRole = options.roles.some(role => userRoles.includes(role));
      if (!hasRequiredRole) {
        throw new ForbiddenError('Insufficient permissions');
      }
    }
    
    if (options.permissions && options.permissions.length > 0) {
      // Check user permissions
      const userPermissions = (request as any).user?.permissions || [];
      const hasRequiredPermission = options.permissions.some(permission => userPermissions.includes(permission));
      if (!hasRequiredPermission) {
        throw new ForbiddenError('Insufficient permissions');
      }
    }
  };
}

export function requireAuth(options: AuthOptions = {}) {
  return [authenticate, authorize(options)];
}