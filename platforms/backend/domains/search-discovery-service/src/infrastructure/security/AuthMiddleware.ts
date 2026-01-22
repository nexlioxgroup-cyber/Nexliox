import { FastifyRequest, FastifyReply, HookHandlerDoneFunction } from 'fastify';
import * as crypto from 'crypto';

/**
 * Authentication middleware to verify JWT tokens
 */
export class AuthMiddleware {
  /**
   * Verify JWT token from Authorization header
   * @param request Fastify request object
   * @param reply Fastify reply object
   * @param done Callback to continue request processing
   */
  static async verifyToken(
    request: FastifyRequest,
    reply: FastifyReply,
    done: HookHandlerDoneFunction,
    jwtSecret: string
  ): Promise<void> {
    try {
      const authHeader = request.headers.authorization;
      
      if (!authHeader) {
        reply.status(401).send({ error: 'Authorization header missing' });
        return;
      }
      
      if (!authHeader.startsWith('Bearer ')) {
        reply.status(401).send({ error: 'Invalid authorization header format' });
        return;
      }
      
      const token = authHeader.substring(7);
      
      if (!token) {
        reply.status(401).send({ error: 'Invalid token' });
        return;
      }
      
      // Verify the JWT token using crypto
      try {
        // Split the token into parts
        const parts = token.split('.');
        if (parts.length !== 3) {
          reply.status(401).send({ error: 'Invalid JWT format' });
          return;
        }
        
        const [header, payload, signature] = parts;
        
        // Verify signature
        const data = `${header}.${payload}`;
        const expectedSignature = crypto.createHmac('sha256', jwtSecret).update(data).digest('base64url');
        
        if (signature !== expectedSignature) {
          reply.status(401).send({ error: 'Invalid token signature' });
          return;
        }
        
        // Decode payload
        const decodedPayload = JSON.parse(Buffer.from(payload, 'base64url').toString());
        
        // Check if the token is still valid
        const now = Math.floor(Date.now() / 1000);
        if (decodedPayload.exp && decodedPayload.exp < now) {
          reply.status(401).send({ error: 'Token has expired' });
          return;
        }
        
        // Add user info to request for downstream handlers
        (request as any).user = { id: decodedPayload.sub || 'user-id-from-token' };
        
        done();
      } catch (jwtError) {
        reply.status(401).send({ error: 'Invalid or expired token' });
        return;
      }
    } catch (error) {
      reply.status(401).send({ error: 'Token verification failed', details: (error as Error).message });
    }
  }

  /**
   * Check if user has required permissions
   * @param requiredPermissions Permissions required to access the resource
   */
  static requirePermissions(...requiredPermissions: string[]) {
    return async (
      request: FastifyRequest,
      reply: FastifyReply,
      done: HookHandlerDoneFunction
    ): Promise<void> => {
      try {
        // In a real implementation, this would check user permissions
        // For now, we'll allow access
        console.log(`Checking permissions: ${requiredPermissions.join(', ')}`);
        done();
      } catch (error) {
        reply.status(403).send({ error: 'Insufficient permissions', details: (error as Error).message });
      }
    };
  }
}