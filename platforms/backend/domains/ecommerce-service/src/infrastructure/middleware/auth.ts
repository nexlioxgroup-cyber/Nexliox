import { FastifyRequest, FastifyReply, DoneFuncWithErrOrRes } from 'fastify';
import { AppConfig } from '../../../config/app-config';
import * as crypto from 'crypto';

/**
 * Authentication middleware to verify JWT tokens
 */
export async function authenticate(request: FastifyRequest, reply: FastifyReply, done: DoneFuncWithErrOrRes) {
  try {
    const authHeader = request.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      reply.status(401).send({ error: 'Missing or invalid authorization header' });
      return;
    }
    
    const token = authHeader.substring(7);
    const config = AppConfig.getInstance();
    const secret = config.get('JWT_SECRET');
    
    // Remove 'Bearer ' prefix if present
    const cleanToken = token.startsWith('Bearer ') ? token.substring(7) : token;
    
    // Split the token into parts
    const parts = cleanToken.split('.');
    if (parts.length !== 3) {
      reply.status(401).send({ error: 'Invalid JWT format' });
      return;
    }
    
    const [header, payload, signature] = parts;
    
    // Verify signature (simplified)
    const data = `${header}.${payload}`;
    const expectedSignature = crypto.createHmac('sha256', secret).update(data).digest('base64url');
    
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
    
    // Attach user info to the request
    (request as any).user = decodedPayload;
    
    done();
  } catch (err) {
    reply.status(401).send({ error: 'Unauthorized' });
  }
}

/**
 * Authorization middleware to check user roles
 */
export function authorize(roles: string[]) {
  return async (request: FastifyRequest, reply: FastifyReply, done: DoneFuncWithErrOrRes) => {
    try {
      const user = (request as any).user;
      if (!user || !roles.includes(user.role)) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }
      done();
    } catch (err) {
      reply.status(403).send({ error: 'Forbidden' });
    }
  };
}

/**
 * Register JWT plugin with Fastify
 * @param app Fastify instance
 */
export async function registerAuth(app: any) {
  // Authentication is now handled by custom middleware using jose library
  // No plugin registration needed
}