/**
 * Security configuration
 */
export interface SecurityConfig {
  jwt: {
    secret: string;
    expiresIn: string;
    issuer: string;
    audience: string;
  };
  rateLimit: {
    windowMs: number;
    max: number;
    message: string;
  };
  cors: {
    origin: string[];
    credentials: boolean;
  };
  privacy: {
    defaultSearchVisibility: boolean;
    piiMasking: boolean;
  };
}

/**
 * Get security configuration
 * @returns Security configuration
 */
export function getSecurityConfig(): SecurityConfig {
  return {
    jwt: {
      secret: process.env.JWT_SECRET || 'search-discovery-jwt-secret',
      expiresIn: process.env.JWT_EXPIRES_IN || '1h',
      issuer: process.env.JWT_ISSUER || 'search-discovery-service',
      audience: process.env.JWT_AUDIENCE || 'nexliox-platform'
    },
    rateLimit: {
      windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10), // 15 minutes
      max: parseInt(process.env.RATE_LIMIT_MAX || '100', 10), // 100 requests
      message: process.env.RATE_LIMIT_MESSAGE || 'Too many requests, please try again later.'
    },
    cors: {
      origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : ['http://localhost:3000'],
      credentials: process.env.CORS_CREDENTIALS === 'true'
    },
    privacy: {
      defaultSearchVisibility: process.env.DEFAULT_SEARCH_VISIBILITY !== 'false',
      piiMasking: process.env.PII_MASKING === 'true'
    }
  };
}