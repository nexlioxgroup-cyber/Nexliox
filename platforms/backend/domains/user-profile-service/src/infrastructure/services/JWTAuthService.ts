import { AuthService } from '../../application/services/AuthService';
import * as crypto from 'crypto';

export class JWTAuthService implements AuthService {
  private readonly SECRET: string;
  private readonly STEP_UP_DURATION: number = 24 * 60 * 60; // 24 hours in seconds

  constructor(secret: string) {
    this.SECRET = secret;
  }

  async verifySensitiveOperationAuth(userId: string, token: string): Promise<boolean> {
    try {
      // Remove 'Bearer ' prefix if present
      const cleanToken = token.startsWith('Bearer ') ? token.substring(7) : token;
      
      // Split the token into parts
      const parts = cleanToken.split('.');
      if (parts.length !== 3) {
        return false;
      }
      
      const [header, payload, signature] = parts;
      
      // Verify signature (simplified)
      const data = `${header}.${payload}`;
      const expectedSignature = crypto.createHmac('sha256', this.SECRET).update(data).digest('base64url');
      
      if (signature !== expectedSignature) {
        return false;
      }
      
      // Decode payload
      const decodedPayload = JSON.parse(Buffer.from(payload, 'base64url').toString());
      
      // Check if the token is for the correct user and is a step-up token
      if (decodedPayload.userId !== userId || !decodedPayload.stepUp) {
        return false;
      }
      
      // Check if the token is still valid
      const now = Math.floor(Date.now() / 1000);
      if (decodedPayload.exp && decodedPayload.exp < now) {
        return false;
      }
      
      return true;
    } catch (error) {
      return false;
    }
  }

  async requestStepUpAuth(userId: string): Promise<string> {
    const now = Math.floor(Date.now() / 1000);
    
    // Create header and payload
    const header = { alg: 'HS256', typ: 'JWT' };
    const payload = { 
      userId, 
      stepUp: true,
      exp: now + this.STEP_UP_DURATION,
      iat: now
    };
    
    // Encode header and payload
    const encodedHeader = Buffer.from(JSON.stringify(header)).toString('base64url');
    const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
    
    // Create signature
    const data = `${encodedHeader}.${encodedPayload}`;
    const signature = crypto.createHmac('sha256', this.SECRET).update(data).digest('base64url');
    
    // Combine into JWT
    const token = `${encodedHeader}.${encodedPayload}.${signature}`;
    
    return token;
  }
}