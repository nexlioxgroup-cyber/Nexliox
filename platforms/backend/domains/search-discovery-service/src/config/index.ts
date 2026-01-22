import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

export const config = {
  // Server configuration
  PORT: parseInt(process.env.PORT || '3008', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',
  
  // Database configuration
  DATABASE_URL: process.env.SEARCH_DISCOVERY_DATABASE_URL || process.env.DATABASE_URL || 'postgresql://nexliox:password@localhost:5432/search_discovery_db',
  DATABASE_SSL: process.env.DATABASE_SSL === 'true',
  
  // JWT configuration
  JWT_SECRET: process.env.JWT_SECRET || 'search_discovery_service_default_secret',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '24h',
  
  // Redis configuration
  REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',
  
  // Elasticsearch configuration
  ELASTICSEARCH_URL: process.env.ELASTICSEARCH_URL || 'http://localhost:9200',
  ELASTICSEARCH_USERNAME: process.env.ELASTICSEARCH_USERNAME || 'elastic',
  ELASTICSEARCH_PASSWORD: process.env.ELASTICSEARCH_PASSWORD || 'changeme',
  
  // Search-specific configurations
  MAX_SEARCH_RESULTS: parseInt(process.env.MAX_SEARCH_RESULTS || '50', 10),
  DEFAULT_SEARCH_FUZZINESS: process.env.DEFAULT_SEARCH_FUZZINESS || 'AUTO',
  SEARCH_RESULT_HIGHLIGHTING: process.env.SEARCH_RESULT_HIGHLIGHTING === 'true',
  
  // Logging configuration
  LOG_LEVEL: process.env.LOG_LEVEL || 'info',
  
  // API Rate limiting
  RATE_LIMIT_MAX: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
  RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10), // 1 minute
};