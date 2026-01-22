import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

export const config = {
  // Server configuration
  PORT: parseInt(process.env.PORT || '3012', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',
  
  // Database configuration
  DATABASE_URL: process.env.SETTINGS_PRIVACY_DATABASE_URL || process.env.DATABASE_URL || 'postgresql://nexliox:password@localhost:5432/settings_privacy_db',
  DATABASE_SSL: process.env.DATABASE_SSL === 'true',
  
  // JWT configuration
  JWT_SECRET: process.env.JWT_SECRET || 'settings_privacy_service_default_secret',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '24h',
  
  // Redis configuration
  REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',
  
  // Privacy and settings configurations
  DEFAULT_PRIVACY_LEVEL: process.env.DEFAULT_PRIVACY_LEVEL || 'friends', // public, friends, persona_only, private
  INVISIBLE_PROFILE_MODE_ENABLED: process.env.INVISIBLE_PROFILE_MODE_ENABLED === 'true',
  ZERO_ALGORITHM_MODE_ENABLED: process.env.ZERO_ALGORITHM_MODE_ENABLED === 'true',
  MAX_PERSONA_COUNT: parseInt(process.env.MAX_PERSONA_COUNT || '5', 10),
  
  // Data retention settings
  DATA_RETENTION_DAYS: parseInt(process.env.DATA_RETENTION_DAYS || '365', 10), // 1 year
  
  // Logging configuration
  LOG_LEVEL: process.env.LOG_LEVEL || 'info',
  
  // API Rate limiting
  RATE_LIMIT_MAX: parseInt(process.env.RATE_LIMIT_MAX || '50', 10), // Lower rate for settings changes
  RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10), // 1 minute
};