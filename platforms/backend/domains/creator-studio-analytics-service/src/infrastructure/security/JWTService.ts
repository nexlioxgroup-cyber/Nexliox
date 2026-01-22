import * as crypto from 'crypto';

export interface JWTPayload {
  userId: string;
  email?: string;
  role?: string;
  [key: string]: any;
}

export class JWTService {
  private secret: string;

  constructor(secret: string) {
    this.secret = secret;
  }

  /**
   * Verify a JWT token
   * @param token The token to verify
   * @returns The decoded payload if valid, null otherwise
   */
  async verify(token: string): Promise<JWTPayload | null> {
    try {
      // Remove 'Bearer ' prefix if present
      const cleanToken = token.startsWith('Bearer ') ? token.substring(7) : token;
      
      // Split the token into parts
      const parts = cleanToken.split('.');
      if (parts.length !== 3) {
        return null;
      }
      
      const [header, payload, signature] = parts;
      
      // Verify signature (simplified)
      const data = `${header}.${payload}`;
      const expectedSignature = crypto.createHmac('sha256', this.secret).update(data).digest('base64url');
      
      if (signature !== expectedSignature) {
        return null;
      }
      
      // Decode payload
      const decodedPayload = JSON.parse(Buffer.from(payload, 'base64url').toString());
      
      // Check if the token is still valid
      const now = Math.floor(Date.now() / 1000);
      if (decodedPayload.exp && decodedPayload.exp < now) {
        return null;
      }
      
      return decodedPayload as JWTPayload;
    } catch (error) {
      return null;
    }
  }

  // Middleware function for Fastify using crypto
  authenticate() {
    return async (request: any, reply: any) => {
      try {
        const authHeader = request.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
          return reply
            .status(401)
            .send({ error: "Missing or invalid authorization header" });
        }

        const token = authHeader.substring(7);
        const payload = await this.verify(token);

        if (!payload) {
          return reply.status(401).send({ error: "Invalid or expired token" });
        }

        // Attach user info to the request
        request.user = {
          id: payload.userId,
          email: payload.email,
          role: payload.role,
        };
      } catch (error) {
        return reply.status(500).send({ error: "Authentication failed" });
      }
    };
  }
}
