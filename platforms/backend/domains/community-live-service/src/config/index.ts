import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

export const config = {
  // Server configuration
  PORT: parseInt(process.env.PORT || '3014', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',
  
  // JWT configuration
  JWT_SECRET: process.env.JWT_SECRET || 'community-live-service-secret-key',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '24h',
  
  // Database configuration
  DATABASE_URL: process.env.COMMUNITY_LIVE_DB_URL || 
                process.env.DATABASE_URL || 
                'postgresql://nexliox_user:password@localhost:5432/nexliox_community_live',
  
  // Redis configuration
  REDIS_URL: process.env.COMMUNITY_LIVE_REDIS_URL || 
             process.env.REDIS_URL || 
             'redis://localhost:6379',
  
  // Live streaming configuration
  RTMP_PORT: parseInt(process.env.RTMP_PORT || '1935', 10),
  HTTP_FLV_PORT: parseInt(process.env.HTTP_FLV_PORT || '8000', 10),
  HLS_PORT: parseInt(process.env.HLS_PORT || '8001', 10),
  WEBSOCKET_PORT: parseInt(process.env.WEBSOCKET_PORT || '8002', 10),
  
  // Community specific configurations
  MAX_COMMUNITY_MEMBERS: parseInt(process.env.MAX_COMMUNITY_MEMBERS || '10000', 10),
  MAX_LIVE_VIEWERS: parseInt(process.env.MAX_LIVE_VIEWERS || '50000', 10),
  MAX_LIVE_DURATION_MINUTES: parseInt(process.env.MAX_LIVE_DURATION_MINUTES || '360', 10), // 6 hours
  LIVE_STREAM_QUALITY: process.env.LIVE_STREAM_QUALITY || '720p', // Options: 360p, 480p, 720p, 1080p
  
  // CDN configuration
  CDN_BASE_URL: process.env.CDN_BASE_URL || 'https://cdn.nexliox.com',
  
  // External API configuration
  EXTERNAL_API_TIMEOUT: parseInt(process.env.EXTERNAL_API_TIMEOUT || '5000', 10), // in milliseconds
  
  // Logging configuration
  LOG_LEVEL: process.env.LOG_LEVEL || 'info',
  
  // Rate limiting
  RATE_LIMIT_MAX: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
  RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10), // in milliseconds
};