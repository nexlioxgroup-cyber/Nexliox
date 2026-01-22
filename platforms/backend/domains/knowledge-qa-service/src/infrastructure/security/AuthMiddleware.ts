import { FastifyRequest, FastifyReply, DoneFuncWithErrOrRes } from 'fastify';
import * as crypto from 'crypto';
import { logger } from '@bootstrap/logger';
import { UserRole } from './RBACService';

// Define the structure of our JWT payload
interface JwtPayload {
  userId: string;
  email: string;
  role: UserRole;
  iat: number;
  exp: number;
}

export class AuthMiddleware {
  private secret: string;

  constructor(jwtSecret: string) {
    this.secret = jwtSecret;
  }

  async authenticate(request: FastifyRequest, reply: FastifyReply, done: DoneFuncWithErrOrRes): Promise<void> {
    try {
      const authHeader = request.headers.authorization;
      
      if (!authHeader) {
        await reply.status(401).send({
          error: 'Unauthorized',
          message: 'Missing authorization header'
        });
        return;
      }
      
      // Check if it starts with 'Bearer '
      if (!authHeader.startsWith('Bearer ')) {
        await reply.status(401).send({
          error: 'Unauthorized',
          message: 'Invalid token format'
        });
        return;
      }
      
      // Extract the token
      const token = authHeader.substring(7); // Remove 'Bearer ' prefix
      
      // Verify the token using crypto
      try {
        // Split the token into parts
        const parts = token.split('.');
        if (parts.length !== 3) {
          await reply.status(401).send({
            error: 'Unauthorized',
            message: 'Invalid JWT format'
          });
          return;
        }
        
        const [header, payload, signature] = parts;
        
        // Verify signature
        const data = `${header}.${payload}`;
        const expectedSignature = crypto.createHmac('sha256', this.secret).update(data).digest('base64url');
        
        if (signature !== expectedSignature) {
          await reply.status(401).send({
            error: 'Unauthorized',
            message: 'Invalid token signature'
          });
          return;
        }
        
        // Decode payload
        const decodedPayload = JSON.parse(Buffer.from(payload, 'base64url').toString()) as JwtPayload;
        
        // Check if the token is still valid
        const now = Math.floor(Date.now() / 1000);
        if (decodedPayload.exp && decodedPayload.exp < now) {
          await reply.status(401).send({
            error: 'Unauthorized',
            message: 'Token has expired'
          });
          return;
        }
        
        // Attach user info to the request
        (request as any).user = {
          id: decodedPayload.userId,
          email: decodedPayload.email,
          role: decodedPayload.role
        };
        
        logger.info({ userId: decodedPayload.userId }, 'User authenticated successfully');
        done();
      } catch (jwtError) {
        logger.warn({ error: jwtError }, 'JWT verification failed');
        await reply.status(401).send({
          error: 'Unauthorized',
          message: 'Invalid or expired token'
        });
        return;
      }
    } catch (error) {
      logger.error({ error }, 'Authentication error');
      await reply.status(500).send({
        error: 'Internal Server Error',
        message: 'Authentication failed'
      });
    }
  }
  
  authorize(roles: UserRole | UserRole[]) {
    return async (request: FastifyRequest, reply: FastifyReply, done: DoneFuncWithErrOrRes): Promise<void> => {
      try {
        // Check if user is authenticated
        if (!(request as any).user) {
          await reply.status(401).send({
            error: 'Unauthorized',
            message: 'Authentication required'
          });
          return;
        }
        
        // If roles are specified, check them
        if (roles) {
          const userRole = (request as any).user.role as UserRole;
          const requiredRoles = Array.isArray(roles) ? roles : [roles];
          
          // Check if user has any of the required roles
          const hasPermission = requiredRoles.includes(userRole);
          
          if (!hasPermission) {
            logger.warn({ 
              userId: (request as any).user.id, 
              userRole, 
              requiredRoles 
            }, 'Authorization check failed');
            
            await reply.status(403).send({
              error: 'Forbidden',
              message: 'Insufficient permissions'
            });
            return;
          }
          
          logger.info({ 
            userId: (request as any).user.id, 
            userRole, 
            requiredRoles 
          }, 'Authorization check passed');
        }
        
        done();
      } catch (error) {
        logger.error({ error }, 'Authorization error');
        await reply.status(500).send({
          error: 'Internal Server Error',
          message: 'Authorization check failed'
        });
      }
    };
  }
}