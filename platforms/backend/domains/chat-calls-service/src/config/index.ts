import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

export const config = {
  // Server configuration
  PORT: parseInt(process.env.PORT || '3006', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',
  
  // Database configuration
  DATABASE_URL: process.env.CHAT_CALLS_DATABASE_URL || process.env.DATABASE_URL || 'postgresql://nexliox:password@localhost:5432/chat_calls_db',
  DATABASE_SSL: process.env.DATABASE_SSL === 'true',
  
  // JWT configuration
  JWT_SECRET: process.env.JWT_SECRET || 'chat_calls_service_default_secret',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '24h',
  
  // Redis configuration
  REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',
  
  // AWS S3 configuration for media storage
  AWS_ACCESS_KEY_ID: process.env.AWS_ACCESS_KEY_ID || '',
  AWS_SECRET_ACCESS_KEY: process.env.AWS_SECRET_ACCESS_KEY || '',
  AWS_REGION: process.env.AWS_REGION || 'us-east-1',
  S3_BUCKET_NAME: process.env.S3_BUCKET_NAME || 'nexliox-chat-media',
  
  // Service-specific configurations
  MAX_MESSAGE_LENGTH: parseInt(process.env.MAX_MESSAGE_LENGTH || '10000', 10), // 10,000 characters
  MAX_MEDIA_SIZE: parseInt(process.env.MAX_MEDIA_SIZE || '25', 10), // 25 MB
  MESSAGE_HISTORY_DAYS: parseInt(process.env.MESSAGE_HISTORY_DAYS || '365', 10), // 1 year
  
  // Ephemeral message settings
  EPHEMERAL_MESSAGE_TTL_HOURS: parseInt(process.env.EPHEMERAL_MESSAGE_TTL_HOURS || '24', 10), // 24 hours
  
  // Call settings
  MAX_CALL_DURATION_MINUTES: parseInt(process.env.MAX_CALL_DURATION_MINUTES || '360', 10), // 6 hours
  WEBRTC_TURN_SERVER: process.env.WEBRTC_TURN_SERVER || '',
  WEBRTC_STUN_SERVER: process.env.WEBRTC_STUN_SERVER || 'stun:stun.l.google.com:19302',
  
  // Logging configuration
  LOG_LEVEL: process.env.LOG_LEVEL || 'info',
  
  // API Rate limiting
  RATE_LIMIT_MAX: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
  RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10), // 1 minute
};