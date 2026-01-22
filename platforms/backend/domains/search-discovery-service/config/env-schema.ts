/**
 * Environment variable schema validation
 */
export interface EnvConfig {
  // Server configuration
  PORT: number;
  HOST: string;
  NODE_ENV: 'development' | 'production' | 'test';
  
  // Database configuration
  DATABASE_URL: string;
  DATABASE_SSL: boolean;
  
  // Elasticsearch configuration
  ELASTICSEARCH_URL: string;
  ELASTICSEARCH_USERNAME?: string;
  ELASTICSEARCH_PASSWORD?: string;
  
  // Redis configuration
  REDIS_URL: string;
  
  // Kafka configuration
  KAFKA_BROKERS: string;
  KAFKA_USERNAME?: string;
  KAFKA_PASSWORD?: string;
  
  // Security configuration
  JWT_SECRET: string;
  JWT_EXPIRES_IN: string;
  
  // Rate limiting
  RATE_LIMIT_WINDOW_MS: number;
  RATE_LIMIT_MAX_REQUESTS: number;
  
  // Privacy settings
  DEFAULT_SEARCH_VISIBILITY: boolean;
  
  // Logging
  LOG_LEVEL: 'error' | 'warn' | 'info' | 'debug';
  LOG_FORMAT: 'json' | 'simple';
}

/**
 * Validate environment variables
 * @param env Process environment variables
 * @returns Validated environment configuration
 */
export function validateEnv(env: NodeJS.ProcessEnv): EnvConfig {
  const config: any = {};
  
  // Server configuration
  config.PORT = parseInt(env.PORT || '3000', 10);
  config.HOST = env.HOST || '0.0.0.0';
  config.NODE_ENV = env.NODE_ENV || 'development';
  
  // Database configuration
  config.DATABASE_URL = env.DATABASE_URL || 'postgresql://localhost:5432/search_discovery';
  config.DATABASE_SSL = env.DATABASE_SSL === 'true';
  
  // Elasticsearch configuration
  config.ELASTICSEARCH_URL = env.ELASTICSEARCH_URL || 'http://localhost:9200';
  config.ELASTICSEARCH_USERNAME = env.ELASTICSEARCH_USERNAME;
  config.ELASTICSEARCH_PASSWORD = env.ELASTICSEARCH_PASSWORD;
  
  // Redis configuration
  config.REDIS_URL = env.REDIS_URL || 'redis://localhost:6379';
  
  // Kafka configuration
  config.KAFKA_BROKERS = env.KAFKA_BROKERS || 'localhost:9092';
  config.KAFKA_USERNAME = env.KAFKA_USERNAME;
  config.KAFKA_PASSWORD = env.KAFKA_PASSWORD;
  
  // Security configuration
  config.JWT_SECRET = env.JWT_SECRET || 'search-discovery-secret-key';
  config.JWT_EXPIRES_IN = env.JWT_EXPIRES_IN || '1h';
  
  // Rate limiting
  config.RATE_LIMIT_WINDOW_MS = parseInt(env.RATE_LIMIT_WINDOW_MS || '60000', 10);
  config.RATE_LIMIT_MAX_REQUESTS = parseInt(env.RATE_LIMIT_MAX_REQUESTS || '60', 10);
  
  // Privacy settings
  config.DEFAULT_SEARCH_VISIBILITY = env.DEFAULT_SEARCH_VISIBILITY !== 'false';
  
  // Logging
  config.LOG_LEVEL = env.LOG_LEVEL || 'info';
  config.LOG_FORMAT = env.LOG_FORMAT || 'json';
  
  return config;
}