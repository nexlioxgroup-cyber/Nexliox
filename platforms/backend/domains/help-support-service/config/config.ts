// Configuration management
import { SecretsResolver } from './secrets';

export interface Config {
  // Server configuration
  port: number;
  host: string;
  corsOrigin: string;
  
  // Security configuration
  jwtSecret: string;
  jwtExpiration: string;
  
  // Database configuration
  db: {
    host: string;
    port: number;
    database: string;
    user: string;
    password: string;
    ssl: boolean;
    maxConnections: number;
  };
  
  // Redis configuration (for caching and sessions)
  redis: {
    host: string;
    port: number;
    password: string;
  };
  
  // Kafka configuration (for event streaming)
  kafka: {
    brokers: string[];
    clientId: string;
  };
  
  // Rate limiting configuration
  rateLimit: {
    maxRequests: number;
    timeWindow: string;
  };
  
  // SLA configuration
  sla: {
    defaultTier: string;
    autoCloseDays: number;
    slaCheckInterval: number; // in minutes
  };
  
  // Logging configuration
  logLevel: string;
  
  // External service configuration
  externalServices: {
    openaiApiKey: string;
    embeddingServiceUrl: string;
  };
}

// Async function to load configuration with resolved secrets
export async function loadConfig(): Promise<Config> {
  // Resolve secrets
  const jwtSecret = await SecretsResolver.resolveJwtSecret();
  const dbPassword = await SecretsResolver.resolveDatabasePassword();
  const redisPassword = await SecretsResolver.resolveRedisPassword();
  const openaiApiKey = await SecretsResolver.resolveOpenAiApiKey();
  
  return {
    // Server configuration
    port: parseInt(process.env.PORT || '3000', 10),
    host: process.env.HOST || 'localhost',
    corsOrigin: process.env.CORS_ORIGIN || '*',
    
    // Security configuration
    jwtSecret,
    jwtExpiration: process.env.JWT_EXPIRATION || '24h',
    
    // Database configuration
    db: {
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432', 10),
      database: process.env.DB_NAME || 'help_support_db',
      user: process.env.DB_USER || 'help_support_user',
      password: dbPassword,
      ssl: process.env.DB_SSL === 'true',
      maxConnections: parseInt(process.env.DB_MAX_CONNECTIONS || '10', 10)
    },
    
    // Redis configuration
    redis: {
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379', 10),
      password: redisPassword
    },
    
    // Kafka configuration
    kafka: {
      brokers: process.env.KAFKA_BROKERS?.split(',') || ['localhost:9092'],
      clientId: process.env.KAFKA_CLIENT_ID || 'help-support-service'
    },
    
    // Rate limiting configuration
    rateLimit: {
      maxRequests: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
      timeWindow: process.env.RATE_LIMIT_WINDOW || '1 minute'
    },
    
    // SLA configuration
    sla: {
      defaultTier: process.env.SLA_DEFAULT_TIER || 'standard',
      autoCloseDays: parseInt(process.env.SLA_AUTO_CLOSE_DAYS || '30', 10),
      slaCheckInterval: parseInt(process.env.SLA_CHECK_INTERVAL || '5', 10)
    },
    
    // Logging configuration
    logLevel: process.env.LOG_LEVEL || 'info',
    
    // External service configuration
    externalServices: {
      openaiApiKey,
      embeddingServiceUrl: process.env.EMBEDDING_SERVICE_URL || 'http://localhost:8000/embed'
    }
  };
}