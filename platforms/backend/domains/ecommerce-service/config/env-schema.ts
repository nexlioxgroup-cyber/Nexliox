import Joi from 'joi';

/**
 * Environment variables schema validation
 */
export const envSchema = Joi.object({
  // Server configuration
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),
  PORT: Joi.number()
    .port()
    .default(3000),
  HOST: Joi.string()
    .default('0.0.0.0'),
  
  // Database configuration
  DB_HOST: Joi.string()
    .default('localhost'),
  DB_PORT: Joi.number()
    .port()
    .default(5432),
  DB_NAME: Joi.string()
    .default('ecommerce_service'),
  DB_USER: Joi.string()
    .default('postgres'),
  DB_PASSWORD: Joi.string()
    .default('postgres'),
  
  // Redis configuration
  REDIS_HOST: Joi.string()
    .default('localhost'),
  REDIS_PORT: Joi.number()
    .port()
    .default(6379),
  
  // CORS configuration
  CORS_ORIGIN: Joi.string()
    .default('https://app.nexliox.com,https://studio.nexliox.com'),
  
  // JWT configuration
  JWT_SECRET: Joi.string()
    .required(),
  JWT_EXPIRES_IN: Joi.string()
    .default('1h'),
  
  // Payment service configuration
  PAYMENT_SERVICE_URL: Joi.string()
    .uri()
    .default('http://localhost:3001'),
  
  // Delivery service configuration
  DELIVERY_SERVICE_URL: Joi.string()
    .uri()
    .default('http://localhost:3002'),
  
  // AI Gateway configuration
  AI_GATEWAY_URL: Joi.string()
    .uri()
    .default('http://localhost:3003'),
  
  // Rate limiting
  RATE_LIMIT_MAX: Joi.number()
    .default(100),
  RATE_LIMIT_WINDOW: Joi.string()
    .default('1 minute'),
  
  // Inventory lock configuration
  INVENTORY_LOCK_DURATION: Joi.number()
    .default(15), // minutes
  
  // Escrow configuration
  ESCROW_RELEASE_DAYS: Joi.number()
    .default(14), // days
  
  // Commission configuration
  PLATFORM_COMMISSION: Joi.number()
    .default(10), // percentage
  
  // Seller verification
  SELLER_MIN_KYC_LEVEL: Joi.string()
    .valid('level_1', 'level_2', 'level_3')
    .default('level_2'),
});

/**
 * Environment variables interface
 */
export interface EnvConfig {
  NODE_ENV: 'development' | 'production' | 'test';
  PORT: number;
  HOST: string;
  DB_HOST: string;
  DB_PORT: number;
  DB_NAME: string;
  DB_USER: string;
  DB_PASSWORD: string;
  REDIS_HOST: string;
  REDIS_PORT: number;
  CORS_ORIGIN: string;
  JWT_SECRET: string;
  JWT_EXPIRES_IN: string;
  PAYMENT_SERVICE_URL: string;
  DELIVERY_SERVICE_URL: string;
  AI_GATEWAY_URL: string;
  RATE_LIMIT_MAX: number;
  RATE_LIMIT_WINDOW: string;
  INVENTORY_LOCK_DURATION: number;
  ESCROW_RELEASE_DAYS: number;
  PLATFORM_COMMISSION: number;
  SELLER_MIN_KYC_LEVEL: 'level_1' | 'level_2' | 'level_3';
}