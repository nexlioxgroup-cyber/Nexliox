import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

export const config = {
  // Server configuration
  PORT: parseInt(process.env.PORT || '3009', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',
  
  // Database configuration
  DATABASE_URL: process.env.RECOMMENDATION_DATABASE_URL || process.env.DATABASE_URL || 'postgresql://nexliox:password@localhost:5432/recommendation_db',
  DATABASE_SSL: process.env.DATABASE_SSL === 'true',
  
  // JWT configuration
  JWT_SECRET: process.env.JWT_SECRET || 'recommendation_engine_default_secret',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '24h',
  
  // Redis configuration
  REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',
  
  // Recommendation-specific configurations
  RECOMMENDATION_ALGORITHM: process.env.RECOMMENDATION_ALGORITHM || 'collaborative_filtering', // collaborative_filtering, content_based, hybrid
  MAX_RECOMMENDATIONS_PER_REQUEST: parseInt(process.env.MAX_RECOMMENDATIONS_PER_REQUEST || '20', 10),
  RECOMMENDATION_CACHE_TTL: parseInt(process.env.RECOMMENDATION_CACHE_TTL || '3600', 10), // 1 hour in seconds
  RECOMMENDATION_REFRESH_INTERVAL: parseInt(process.env.RECOMMENDATION_REFRESH_INTERVAL || '3600000', 10), // 1 hour in milliseconds
  
  // AI/ML configurations
  ML_MODEL_PATH: process.env.ML_MODEL_PATH || './models/recommendation_model.json',
  MIN_USER_INTERACTIONS: parseInt(process.env.MIN_USER_INTERACTIONS || '10', 10), // Minimum interactions for personalized recommendations
  MIN_ITEM_RATINGS: parseInt(process.env.MIN_ITEM_RATINGS || '5', 10), // Minimum ratings for item recommendations
  
  // Logging configuration
  LOG_LEVEL: process.env.LOG_LEVEL || 'info',
  
  // API Rate limiting
  RATE_LIMIT_MAX: parseInt(process.env.RATE_LIMIT_MAX || '50', 10), // Lower rate limit for recommendation service
  RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10), // 1 minute
};