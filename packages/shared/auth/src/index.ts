import jwt from 'jsonwebtoken';
import logger from '@nexliox/logger';
import { config } from '@nexliox/config';
import { User, AuthToken } from '@nexliox/types';

const loggerInstance = logger;

export interface JwtPayload {
  userId: string;
  email: string;
  role: string;
  iat: number;
  exp: number;
}

export class AuthService {
  private static instance: AuthService;
  private jwtSecret: string;

  private constructor() {
    this.jwtSecret = config.getJwtSecret();
  }

  public static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  // Generate JWT token
  generateToken(user: User, role: string = 'user'): AuthToken {
    const payload: JwtPayload = {
      userId: user.id,
      email: user.email,
      role,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + (60 * 60 * 24) // 24 hours
    };

    const accessToken = jwt.sign(payload, this.jwtSecret, { algorithm: 'HS256' });
    const refreshToken = jwt.sign(
      { userId: user.id, type: 'refresh' },
      this.jwtSecret,
      { algorithm: 'HS256', expiresIn: '7d' }
    );

    loggerInstance.info('Generated new JWT tokens', { userId: user.id });

    return {
      accessToken,
      refreshToken,
      expiresIn: 24 * 60 * 60 // 24 hours in seconds
    };
  }

  // Verify JWT token
  verifyToken(token: string): JwtPayload | null {
    try {
      const decoded = jwt.verify(token, this.jwtSecret) as JwtPayload;
      return decoded;
    } catch (error) {
      loggerInstance.error('Token verification failed', { error });
      return null;
    }
  }

  // Refresh JWT token
  refreshToken(refreshToken: string): AuthToken | null {
    try {
      const decoded = jwt.verify(refreshToken, this.jwtSecret) as { userId: string; type: string };
      
      if (decoded.type !== 'refresh') {
        throw new Error('Invalid refresh token');
      }

      // In a real implementation, you would fetch the user from the database
      const mockUser: User = {
        id: decoded.userId,
        username: 'user',
        email: 'user@example.com',
        phone: '+1234567890',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      return this.generateToken(mockUser);
    } catch (error) {
      loggerInstance.error('Refresh token failed', { error });
      return null;
    }
  }

  // Validate user permissions
  hasPermission(token: string, requiredRole: string): boolean {
    const payload = this.verifyToken(token);
    if (!payload) {
      return false;
    }

    // In a real implementation, you would have more complex role hierarchies
    return payload.role === requiredRole || payload.role === 'admin';
  }
}

export const authService = AuthService.getInstance();