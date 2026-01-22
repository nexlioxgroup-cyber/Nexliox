// Security Configuration for Video Service
import { envSchema } from './env-schema';

// Add Node.js types
declare var process: {
  env: Record<string, string | undefined>;
};

// Security policies configuration
export const securityConfig = {
  // OPA (Open Policy Agent) configuration
  opa: {
    enabled: true,
    url: process.env.NEXLIOX_VIDEO_OPA_URL || 'http://opa:8181',
    policies: {
      rbac: '/config/policies/rbac.rego',
      compliance: '/config/policies/compliance.rego',
      moderation: '/config/policies/moderation.rego',
      encryption: '/config/policies/encryption.rego'
    }
  },

  // JWT configuration
  jwt: {
    algorithm: process.env.NEXLIOX_VIDEO_JWT_ALG || 'RS256',
    issuer: 'nexliox-video-service',
    audience: 'nexliox-platform',
    expiresIn: '1h'
  },

  // Rate limiting
  rateLimiting: {
    global: {
      max: 1000,
      windowMs: 15 * 60 * 1000 // 15 minutes
    },
    upload: {
      max: 10,
      windowMs: 60 * 60 * 1000 // 1 hour
    },
    view: {
      max: 100,
      windowMs: 60 * 1000 // 1 minute
    }
  },

  // CORS configuration
  cors: {
    origin: process.env.NEXLIOX_VIDEO_CORS_ORIGIN?.split(',') || ['https://app.nexliox.com', 'https://studio.nexliox.com'],
    credentials: true
  },

  // Helmet security headers
  helmet: {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "https:"],
        scriptSrc: ["'self'"],
        connectSrc: ["'self'", "https://*.nexliox.com"],
      },
    },
    hsts: {
      maxAge: 31536000, // 1 year
      includeSubDomains: true,
      preload: true
    }
  },

  // mTLS configuration
  mtls: {
    enabled: process.env.NEXLIOX_VIDEO_MTLS_ENABLED === 'true',
    caCertPath: process.env.NEXLIOX_VIDEO_MTLS_CA_CERT || '/certs/ca.crt',
    serverCertPath: process.env.NEXLIOX_VIDEO_MTLS_SERVER_CERT || '/certs/server.crt',
    serverKeyPath: process.env.NEXLIOX_VIDEO_MTLS_SERVER_KEY || '/certs/server.key'
  },

  // WAF configuration
  waf: {
    enabled: true,
    rules: [
      'OWASP_CRS',
      'Nexliox_Custom_Rules'
    ]
  }
};

// Export the complete configuration
export const config = {
  env: envSchema.validate(process.env).value,
  security: securityConfig
};