import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

export const config = {
  // Server configuration
  PORT: parseInt(process.env.PORT || '3010', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',
  
  // Database configuration
  DATABASE_URL: process.env.VIDEO_DATABASE_URL || process.env.DATABASE_URL || 'postgresql://nexliox:password@localhost:5432/video_db',
  DATABASE_SSL: process.env.DATABASE_SSL === 'true',
  
  // JWT configuration
  JWT_SECRET: process.env.JWT_SECRET || 'video_service_default_secret',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '24h',
  
  // Redis configuration
  REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',
  
  // AWS S3 configuration for video storage
  AWS_ACCESS_KEY_ID: process.env.AWS_ACCESS_KEY_ID || '',
  AWS_SECRET_ACCESS_KEY: process.env.AWS_SECRET_ACCESS_KEY || '',
  AWS_REGION: process.env.AWS_REGION || 'us-east-1',
  S3_BUCKET_NAME: process.env.S3_BUCKET_NAME || 'nexliox-videos',
  
  // Video processing configurations
  MAX_VIDEO_SIZE: parseInt(process.env.MAX_VIDEO_SIZE || '500', 10), // 500 MB
  MAX_VIDEO_DURATION: parseInt(process.env.MAX_VIDEO_DURATION || '300', 10), // 5 minutes in seconds
  VIDEO_QUALITY_PRESETS: process.env.VIDEO_QUALITY_PRESETS || '1080p,720p,480p,360p', // Comma-separated list
  DEFAULT_VIDEO_QUALITY: process.env.DEFAULT_VIDEO_QUALITY || '720p',
  
  // Thumbnail generation
  THUMBNAIL_WIDTH: parseInt(process.env.THUMBNAIL_WIDTH || '1280', 10),
  THUMBNAIL_HEIGHT: parseInt(process.env.THUMBNAIL_HEIGHT || '720', 10),
  THUMBNAIL_COUNT: parseInt(process.env.THUMBNAIL_COUNT || '3', 10), // Number of thumbnails to generate
  
  // CDN configuration
  CDN_URL: process.env.CDN_URL || 'https://cdn.nexliox.com',
  CDN_SIGNING_KEY: process.env.CDN_SIGNING_KEY || 'default_signing_key',
  
  // Video transcoding
  FFMPEG_PATH: process.env.FFMPEG_PATH || 'ffmpeg',
  FFPROBE_PATH: process.env.FFPROBE_PATH || 'ffprobe',
  
  // Processing queue
  PROCESSING_QUEUE_NAME: process.env.PROCESSING_QUEUE_NAME || 'video-processing-queue',
  
  // Logging configuration
  LOG_LEVEL: process.env.LOG_LEVEL || 'info',
  
  // API Rate limiting
  RATE_LIMIT_MAX: parseInt(process.env.RATE_LIMIT_MAX || '10', 10), // Lower rate for video uploads
  RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10), // 1 minute
};