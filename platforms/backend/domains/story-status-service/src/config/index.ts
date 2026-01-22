import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

export const config = {
  // Server configuration
  PORT: parseInt(process.env.PORT || '3005', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',
  
  // Database configuration
  DATABASE_URL: process.env.STORY_STATUS_DATABASE_URL || process.env.DATABASE_URL || 'postgresql://nexliox:password@localhost:5432/story_status_db',
  DATABASE_SSL: process.env.DATABASE_SSL === 'true',
  
  // JWT configuration
  JWT_SECRET: process.env.JWT_SECRET || 'story_status_service_default_secret',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '24h',
  
  // Redis configuration
  REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',
  
  // AWS S3 configuration for media storage
  AWS_ACCESS_KEY_ID: process.env.AWS_ACCESS_KEY_ID || '',
  AWS_SECRET_ACCESS_KEY: process.env.AWS_SECRET_ACCESS_KEY || '',
  AWS_REGION: process.env.AWS_REGION || 'us-east-1',
  S3_BUCKET_NAME: process.env.S3_BUCKET_NAME || 'nexliox-stories',
  
  // Service-specific configurations
  STORY_EXPIRY_HOURS: parseInt(process.env.STORY_EXPIRY_HOURS || '24', 10), // Stories expire after 24 hours by default
  MAX_STORY_MEDIA_SIZE: parseInt(process.env.MAX_STORY_MEDIA_SIZE || '10', 10), // 10 MB
  MAX_STORY_MEDIA_COUNT: parseInt(process.env.MAX_STORY_MEDIA_COUNT || '10', 10), // 10 media items per story
  
  // Logging configuration
  LOG_LEVEL: process.env.LOG_LEVEL || 'info',
  
  // API Rate limiting
  RATE_LIMIT_MAX: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
  RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10), // 1 minute
};