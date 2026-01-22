import * as jwt from 'jsonwebtoken';
import { createHash, timingSafeEqual } from 'crypto';

export interface TokenPayload {
  sub: string;
  iss: string;
  aud: string;
  exp: number;
  iat: number;
  scope: string[];
  roles: string[];
}

export class ZeroTrustSecurityService {
  private jwtSecret: string;
  private allowedIssuers: Set<string>;
  private allowedAudiences: Set<string>;

  constructor(jwtSecret: string, allowedIssuers: string[], allowedAudiences: string[]) {
    this.jwtSecret = jwtSecret;
    this.allowedIssuers = new Set(allowedIssuers);
    this.allowedAudiences = new Set(allowedAudiences);
  }

  async validateToken(token: string): Promise<TokenPayload | null> {
    try {
      const decoded: any = jwt.verify(token, this.jwtSecret, {
        algorithms: ['HS256']
      });

      // Additional validation
      if (!decoded.sub || !decoded.iss || !decoded.aud) {
        return null;
      }

      // Check if issuer is allowed
      if (!this.allowedIssuers.has(decoded.iss)) {
        return null;
      }

      // Check if audience is allowed
      const audiences = Array.isArray(decoded.aud) ? decoded.aud : [decoded.aud];
      const hasAllowedAudience = audiences.some((aud: string) => this.allowedAudiences.has(aud));
      if (!hasAllowedAudience) {
        return null;
      }

      // Cast to TokenPayload
      return decoded as TokenPayload;
    } catch (error) {
      console.error('Token validation failed:', error);
      return null;
    }
  }

  async generateToken(payload: Omit<TokenPayload, 'iat' | 'exp'>, expiresIn: string = '1h'): Promise<string> {
    const fullPayload: any = {
      ...payload,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + (parseInt(expiresIn) || 3600)
    };

    return jwt.sign(fullPayload, this.jwtSecret, {
      algorithm: 'HS256'
    });
  }

  async validateServiceIdentity(serviceToken: string, expectedServiceName: string): Promise<boolean> {
    const payload = await this.validateToken(serviceToken);
    if (!payload) {
      return false;
    }

    // Check if this is a service token
    if (!payload.scope.includes('service')) {
      return false;
    }

    // Check if it's the expected service
    if (payload.sub !== expectedServiceName) {
      return false;
    }

    return true;
  }

  async hashSensitiveData(data: string): Promise<string> {
    return createHash('sha256').update(data).digest('hex');
  }

  async compareSensitiveData(provided: string, hashed: string): Promise<boolean> {
    try {
      const providedHash = await this.hashSensitiveData(provided);
      return timingSafeEqual(Buffer.from(providedHash, 'hex'), Buffer.from(hashed, 'hex'));
    } catch (error) {
      return false;
    }
  }

  async enforceLeastPrivilege(payload: TokenPayload, requiredScope: string): Promise<boolean> {
    return payload.scope.includes(requiredScope);
  }

  async rotateSecret(oldSecret: string, newSecret: string): Promise<boolean> {
    // In a real implementation, this would update the secret in a secure store
    // For now, we'll just update the instance variable
    if (oldSecret === this.jwtSecret) {
      this.jwtSecret = newSecret;
      return true;
    }
    return false;
  }
}