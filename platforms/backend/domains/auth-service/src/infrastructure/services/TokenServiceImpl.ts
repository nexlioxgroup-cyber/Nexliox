import * as crypto from 'crypto';
import { TokenService } from "../../application/services/TokenService";

export class TokenServiceImpl implements TokenService {
  private readonly ACCESS_TOKEN_EXPIRY: string;
  private readonly REFRESH_TOKEN_EXPIRY: string;
  private JWT_SECRET: string;
  private JWT_PRIVATE_KEY: string | null = null;
  private JWT_PUBLIC_KEY: string | null = null;

  constructor() {    // Get access token expiry from environment or default to 15 minutes
    // Per specification, access token TTL should be 5-15 minutes
    const accessTokenExpiry = process.env.ACCESS_TOKEN_EXPIRY || "15m";

    // Validate access token expiry is within specification range (5-15 minutes)
    // We'll check if it's a valid time string and within range
    this.ACCESS_TOKEN_EXPIRY =
      this.validateAndNormalizeAccessTokenExpiry(accessTokenExpiry);

    // Get refresh token expiry from environment or default to 7 days
    this.REFRESH_TOKEN_EXPIRY = process.env.REFRESH_TOKEN_EXPIRY || "7d";
    
    // Get JWT secret from environment
    this.JWT_SECRET = process.env.JWT_SECRET || "default-secret-key-change-in-production";
  }

  private validateAndNormalizeAccessTokenExpiry(expiry: string): string {
    // If it's already in the correct format, use it
    // For simplicity, we'll trust the configuration but log a warning if it seems out of range
    const minutes = this.parseExpiryToMinutes(expiry);

    if (minutes !== null) {
      if (minutes < 5) {
        console.warn(
          `Access token expiry ${expiry} is less than recommended minimum of 5 minutes`,
        );
      } else if (minutes > 15) {
        console.warn(
          `Access token expiry ${expiry} is greater than recommended maximum of 15 minutes`,
        );
      }
    } else {
      console.warn(
        `Could not parse access token expiry ${expiry}, using default of 15 minutes`,
      );
      return "15m";
    }

    return expiry;
  }

  private parseExpiryToMinutes(expiry: string): number | null {
    // Parse common time formats
    if (expiry.endsWith("m")) {
      const minutes = parseInt(expiry.slice(0, -1), 10);
      return isNaN(minutes) ? null : minutes;
    }

    if (expiry.endsWith("s")) {
      const seconds = parseInt(expiry.slice(0, -1), 10);
      return isNaN(seconds) ? null : seconds / 60;
    }

    if (expiry.endsWith("h")) {
      const hours = parseInt(expiry.slice(0, -1), 10);
      return isNaN(hours) ? null : hours * 60;
    }

    // Try to parse as minutes if no suffix
    const minutes = parseInt(expiry, 10);
    return isNaN(minutes) ? null : minutes;
  }

  async generateAccessToken(userId: string, role: string): Promise<string> {
    const now = Math.floor(Date.now() / 1000);
    const exp = now + this.parseExpiryToSeconds(this.ACCESS_TOKEN_EXPIRY);
    
    // Add a small random component to ensure uniqueness even when called rapidly
    const nonce = Math.floor(Math.random() * 1000000);
    
    // Create header and payload
    const header = { alg: 'HS256', typ: 'JWT' };
    const payload = { 
      userId, 
      role,
      iat: now,
      exp,
      nonce // Add nonce to ensure uniqueness
    };
    
    // Encode header and payload
    const encodedHeader = Buffer.from(JSON.stringify(header)).toString('base64url');
    const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
    
    // Create signature
    const data = `${encodedHeader}.${encodedPayload}`;
    const signature = crypto.createHmac('sha256', this.JWT_SECRET).update(data).digest('base64url');
    
    // Combine into JWT
    const token = `${encodedHeader}.${encodedPayload}.${signature}`;
    
    return token;
  }

  async generateRefreshToken(userId: string): Promise<string> {
    const now = Math.floor(Date.now() / 1000);
    const exp = now + this.parseExpiryToSeconds(this.REFRESH_TOKEN_EXPIRY);
    
    // Add a small random component to ensure uniqueness even when called rapidly
    const nonce = Math.floor(Math.random() * 1000000);
    
    // Create header and payload
    const header = { alg: 'HS256', typ: 'JWT' };
    const payload = { 
      userId, 
      tokenId: this.generateUUID(), // Using our own UUID generator
      iat: now,
      exp,
      nonce // Add nonce to ensure uniqueness
    };
    
    // Encode header and payload
    const encodedHeader = Buffer.from(JSON.stringify(header)).toString('base64url');
    const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
    
    // Create signature
    const data = `${encodedHeader}.${encodedPayload}`;
    const signature = crypto.createHmac('sha256', this.JWT_SECRET).update(data).digest('base64url');
    
    // Combine into JWT
    const token = `${encodedHeader}.${encodedPayload}.${signature}`;
    
    return token;
  }

  async verifyAccessToken(
    token: string,
  ): Promise<{ userId: string; role: string; iat: number; exp: number } | null> {
    try {
      // Split the token into parts
      const parts = token.split('.');
      if (parts.length !== 3) {
        return null;
      }
      
      const [header, payload, signature] = parts;
      
      // Verify signature
      const data = `${header}.${payload}`;
      const expectedSignature = crypto.createHmac('sha256', this.JWT_SECRET).update(data).digest('base64url');
      
      if (signature !== expectedSignature) {
        return null;
      }
      
      // Decode payload
      const decodedString = Buffer.from(payload, 'base64url').toString();
      // console.log('Decoded payload string:', decodedString);
      
      const decodedPayload = JSON.parse(decodedString);
      // console.log('Parsed payload:', decodedPayload);
      
      // Check if the token is still valid
      const now = Math.floor(Date.now() / 1000);
      if (decodedPayload.exp && decodedPayload.exp <= now) {  // Changed from < to <=
        return null;
      }
      
      return {
        userId: decodedPayload.userId as string,
        role: decodedPayload.role as string,
        iat: decodedPayload.iat as number,
        exp: decodedPayload.exp as number,
      };
    } catch (error) {
      // Log the error for debugging
      // console.error('Error verifying access token:', error);
      return null;
    }
  }

  async verifyRefreshToken(token: string): Promise<{ userId: string; tokenId: string; iat: number; exp: number } | null> {
    try {
      // Split the token into parts
      const parts = token.split('.');
      if (parts.length !== 3) {
        return null;
      }
      
      const [header, payload, signature] = parts;
      
      // Verify signature
      const data = `${header}.${payload}`;
      const expectedSignature = crypto.createHmac('sha256', this.JWT_SECRET).update(data).digest('base64url');
      
      if (signature !== expectedSignature) {
        return null;
      }
      
      // Decode payload
      const decodedString = Buffer.from(payload, 'base64url').toString();
      // console.log('Decoded refresh payload string:', decodedString);
      
      const decodedPayload = JSON.parse(decodedString);
      // console.log('Parsed refresh payload:', decodedPayload);
      
      // Check if the token is still valid
      const now = Math.floor(Date.now() / 1000);
      if (decodedPayload.exp && decodedPayload.exp <= now) {  // Changed from < to <=
        return null;
      }
      
      return {
        userId: decodedPayload.userId as string,
        tokenId: decodedPayload.tokenId as string,
        iat: decodedPayload.iat as number,
        exp: decodedPayload.exp as number,
      };
    } catch (error) {
      // Log the error for debugging
      // console.error('Error verifying refresh token:', error);
      return null;
    }
  }

  private parseExpiryToMilliseconds(expiry: string): number {
    // Parse common time formats to milliseconds
    if (expiry.endsWith("s")) {
      const seconds = parseInt(expiry.slice(0, -1), 10);
      return isNaN(seconds) ? 15 * 60 * 1000 : seconds * 1000; // Default to 15 minutes
    }

    if (expiry.endsWith("m")) {
      const minutes = parseInt(expiry.slice(0, -1), 10);
      return isNaN(minutes) ? 15 * 60 * 1000 : minutes * 60 * 1000;
    }

    if (expiry.endsWith("h")) {
      const hours = parseInt(expiry.slice(0, -1), 10);
      return isNaN(hours) ? 15 * 60 * 1000 : hours * 60 * 60 * 1000;
    }

    if (expiry.endsWith("d")) {
      const days = parseInt(expiry.slice(0, -1), 10);
      return isNaN(days) ? 7 * 24 * 60 * 60 * 1000 : days * 24 * 60 * 60 * 1000;
    }

    // Try to parse as minutes if no suffix
    const minutes = parseInt(expiry, 10);
    return isNaN(minutes) ? 15 * 60 * 1000 : minutes * 60 * 1000;
  }

  private parseExpiryToSeconds(expiry: string): number {
    // Parse common time formats to seconds
    if (expiry.endsWith("s")) {
      const seconds = parseInt(expiry.slice(0, -1), 10);
      return isNaN(seconds) ? 15 * 60 : seconds; // Default to 15 minutes
    }

    if (expiry.endsWith("m")) {
      const minutes = parseInt(expiry.slice(0, -1), 10);
      return isNaN(minutes) ? 15 * 60 : minutes * 60;
    }

    if (expiry.endsWith("h")) {
      const hours = parseInt(expiry.slice(0, -1), 10);
      return isNaN(hours) ? 15 * 60 : hours * 60 * 60;
    }

    if (expiry.endsWith("d")) {
      const days = parseInt(expiry.slice(0, -1), 10);
      return isNaN(days) ? 7 * 24 * 60 * 60 : days * 24 * 60 * 60;
    }

    // Try to parse as minutes if no suffix
    const minutes = parseInt(expiry, 10);
    return isNaN(minutes) ? 15 * 60 : minutes * 60;
  }

  async setJwtKeys(privateKey: string, publicKey: string): Promise<void> {
    this.JWT_PRIVATE_KEY = privateKey;
    this.JWT_PUBLIC_KEY = publicKey;
  }

  // Add a helper method to generate UUIDs using crypto
  private generateUUID(): string {
    // Generate a random UUID v4 using crypto
    const bytes = crypto.randomBytes(16);
    bytes[6] = (bytes[6] & 0x0f) | 0x40; // Set version to 4
    bytes[8] = (bytes[8] & 0x3f) | 0x80; // Set variant to RFC4122
    
    const hex = bytes.toString('hex');
    return [
      hex.substring(0, 8),
      hex.substring(8, 12),
      hex.substring(12, 16),
      hex.substring(16, 20),
      hex.substring(20, 32)
    ].join('-');
  }
}