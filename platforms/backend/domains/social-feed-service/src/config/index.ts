import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

export const config = {
  // Server configuration
  PORT: parseInt(process.env.PORT || '3003', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',
  
  // JWT configuration
  JWT_SECRET: process.env.JWT_SECRET || 'default_secret_key_for_development',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '24h',
  REFRESH_TOKEN_SECRET: process.env.REFRESH_TOKEN_SECRET || 'default_refresh_secret',
  REFRESH_TOKEN_EXPIRES_IN: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d',
  
  // Database configuration
  DATABASE_URL: process.env.DATABASE_URL || 'postgresql://user:password@localhost:5432/nexliox_social_feed',
  DATABASE_SSL: process.env.DATABASE_SSL === 'true',
  
  // Redis configuration
  REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',
  
  // Security configuration
  BCRYPT_SALT_ROUNDS: parseInt(process.env.BCRYPT_SALT_ROUNDS || '12'),
  ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000', 'https://nexliox.com'],
  
  // Rate limiting
  RATE_LIMIT_MAX: parseInt(process.env.RATE_LIMIT_MAX || '100'),
  RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 minutes
  
  // Feed configuration
  FEED_PAGE_SIZE: parseInt(process.env.FEED_PAGE_SIZE || '20'),
  MAX_FEED_ITEMS: parseInt(process.env.MAX_FEED_ITEMS || '1000'),
  
  // Mood inference configuration
  MOOD_INFERENCE_ENABLED: process.env.MOOD_INFERENCE_ENABLED === 'true',
  MOOD_INFERENCE_CACHE_TTL: parseInt(process.env.MOOD_INFERENCE_CACHE_TTL || '300'), // 5 minutes
  
  // AI Gateway configuration
  AI_GATEWAY_URL: process.env.AI_GATEWAY_URL || 'http://localhost:3004',
  AI_GATEWAY_API_KEY: process.env.AI_GATEWAY_API_KEY || 'default_api_key',
  
  // Logging
  LOG_LEVEL: process.env.LOG_LEVEL || 'info',
  
  // API Keys
  KNOX_KEY: process.env.KNOX_KEY || 'default_knox_key',
  
  // Encryption
  ENCRYPTION_KEY: process.env.ENCRYPTION_KEY || 'default_encryption_key_for_dev',
};

// Validate required environment variables
const requiredEnvVars = [
  'JWT_SECRET',
  'DATABASE_URL',
  'REDIS_URL',
];

const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);

if (missingEnvVars.length > 0) {
  console.error(`Missing required environment variables: ${missingEnvVars.join(', ')}`);
  process.exit(1);
}