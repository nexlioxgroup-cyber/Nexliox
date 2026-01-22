import { FastifyRequest, FastifyReply, DoneFuncWithErrOrRes } from 'fastify';
import { jwtVerify, SignJWT } from 'jose';
import { createSecretKey } from 'crypto';

export interface JWTConfig {
  algorithm?: string;
  expiresIn?: string;
  issuer?: string;
  audience?: string;
}

export interface JWTPayload {
  userId: string;
  email?: string;
  role?: string;
  [key: string]: any;
}

export class JWTService {
  private secret: string;
  private config: JWTConfig;

  constructor(secret: string, config: JWTConfig = {}) {
    this.secret = secret;
    this.config = {
      algorithm: 'RS256',
      expiresIn: '15m',
      issuer: 'nexliox',
      audience: 'nexliox-users',
      ...config
    };
  }

  /**
   * Generate a JWT token
   * @param payload The payload to include in the token
   * @returns The signed JWT token
   */
  async generateToken(payload: JWTPayload): Promise<string> {
    try {
      // For RS256, we need to convert the secret to a KeyObject
      const secretKey = createSecretKey(Buffer.from(this.secret));
      
      const jwt = new SignJWT(payload)
        .setProtectedHeader({ alg: this.config.algorithm })
        .setIssuedAt()
        .setIssuer(this.config.issuer!)
        .setAudience(this.config.audience!)
        .setExpirationTime(this.config.expiresIn!);
      
      return await jwt.sign(secretKey);
    } catch (error) {
      throw new Error(`Failed to generate JWT token: ${error}`);
    }
  }

  /**
   * Verify a JWT token
   * @param token The token to verify
   * @returns The decoded payload if valid, null otherwise
   */
  async verifyToken(token: string): Promise<JWTPayload | null> {
    try {
      // For RS256, we need to convert the secret to a KeyObject
      const secretKey = createSecretKey(Buffer.from(this.secret));
      
      const { payload } = await jwtVerify(token, secretKey, {
        issuer: this.config.issuer,
        audience: this.config.audience
      });
      
      return payload as JWTPayload;
    } catch (error) {
      return null;
    }
  }

  /**
   * Fastify middleware for authentication
   */
  authenticate() {
    return async (request: FastifyRequest, reply: FastifyReply, done: DoneFuncWithErrOrRes) => {
      try {
        const authHeader = request.headers.authorization;
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
          return reply.status(401).send({ 
            error: 'Unauthorized', 
            message: 'Missing or invalid authorization header' 
          });
        }
        
        const token = authHeader.substring(7);
        const payload = await this.verifyToken(token);
        
        if (!payload) {
          return reply.status(401).send({ 
            error: 'Unauthorized', 
            message: 'Invalid or expired token' 
          });
        }
        
        // Attach user info to the request
        (request as any).user = {
          id: payload.userId,
          email: payload.email,
          role: payload.role
        };
        
        done();
      } catch (error) {
        return reply.status(500).send({ 
          error: 'Internal Server Error', 
          message: 'Authentication failed' 
        });
      }
    };
  }
}