import * as crypto from 'crypto';

export interface JWTPayload {
  sub: string;
  [key: string]: any;
}

export class JWTService {
  private secret: string;

  constructor(secret: string) {
    this.secret = secret;
  }

  /**
   * Sign a JWT token
   * @param payload The payload to sign
   * @returns The signed JWT token
   */
  sign(payload: any): string {
    // Add expiration if not present
    if (!payload.exp) {
      payload.exp = Math.floor(Date.now() / 1000) + 3600; // 1 hour from now
    }
    
    // Create header
    const header = {
      alg: 'HS256',
      typ: 'JWT'
    };
    
    // Encode header and payload
    const encodedHeader = Buffer.from(JSON.stringify(header)).toString('base64url');
    const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
    
    // Create signature
    const data = `${encodedHeader}.${encodedPayload}`;
    const signature = crypto.createHmac('sha256', this.secret).update(data).digest('base64url');
    
    // Return the complete token
    return `${data}.${signature}`;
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
      if (!payload) {
        return null;
      }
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
}