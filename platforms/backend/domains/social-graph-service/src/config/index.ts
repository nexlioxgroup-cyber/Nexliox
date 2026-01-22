import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

export const config = {
  // Server configuration
  PORT: parseInt(process.env.PORT || '3007', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',
  
  // Database configuration
  DATABASE_URL: process.env.SOCIAL_GRAPH_DATABASE_URL || process.env.DATABASE_URL || 'postgresql://nexliox:password@localhost:5432/social_graph_db',
  DATABASE_SSL: process.env.DATABASE_SSL === 'true',
  
  // JWT configuration
  JWT_SECRET: process.env.JWT_SECRET || 'social_graph_service_default_secret',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '24h',
  
  // Redis configuration
  REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',
  
  // Service-specific configurations
  MAX_FOLLOW_REQUESTS_PER_DAY: parseInt(process.env.MAX_FOLLOW_REQUESTS_PER_DAY || '50', 10),
  FOLLOW_REQUEST_EXPIRY_HOURS: parseInt(process.env.FOLLOW_REQUEST_EXPIRY_HOURS || '168', 10), // 7 days
  MAX_CONNECTIONS_PER_USER: parseInt(process.env.MAX_CONNECTIONS_PER_USER || '5000', 10),
  
  // Privacy settings
  DEFAULT_FOLLOW_PRIVACY: process.env.DEFAULT_FOLLOW_PRIVACY || 'public', // public, followers, private
  
  // Logging configuration
  LOG_LEVEL: process.env.LOG_LEVEL || 'info',
  
  // API Rate limiting
  RATE_LIMIT_MAX: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
  RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10), // 1 minute
};