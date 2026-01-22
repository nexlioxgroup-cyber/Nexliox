import dotenv from 'dotenv';
import Joi from 'joi';

// Load environment variables
dotenv.config();

// Configuration schema
const configSchema = Joi.object({
  // Server configuration
  NEXLIOX_ENV: Joi.string().valid('development', 'staging', 'production').default('development'),
  NEXLIOX_STORY_PORT: Joi.number().port().default(3000),
  NEXLIOX_STORY_HOST: Joi.string().default('0.0.0.0'),
  NEXLIOX_STORY_CORS_ORIGIN: Joi.string().default('*'),
  
  // Database configuration
  NEXLIOX_STORY_DB_HOST: Joi.string().default('localhost'),
  NEXLIOX_STORY_DB_PORT: Joi.number().port().default(5432),
  NEXLIOX_STORY_DB_NAME: Joi.string().default('nexliox_story'),
  NEXLIOX_STORY_DB_USER: Joi.string().default('postgres'),
  NEXLIOX_STORY_DB_PASSWORD: Joi.string().default('password'),
  
  // Redis configuration
  NEXLIOX_STORY_REDIS_URL: Joi.string().default('redis://localhost:6379'),
  
  // Kafka configuration
  NEXLIOX_STORY_KAFKA_BROKERS: Joi.string().default('localhost:9092'),
  
  // JWT configuration
  NEXLIOX_STORY_JWT_SECRET: Joi.string().required(),
  
  // Logging configuration
  NEXLIOX_STORY_LOG_LEVEL: Joi.string().valid('error', 'warn', 'info', 'debug').default('info'),
  
  // Business logic configuration
  NEXLIOX_STORY_TTL_HOURS: Joi.number().integer().positive().default(24),
  NEXLIOX_STORY_HIGHLIGHT_LIMIT: Joi.number().integer().positive().default(100),
  NEXLIOX_STORY_DRAFT_RETENTION_DAYS: Joi.number().integer().positive().default(30),
});

// Validate and load configuration
const { error, value: config } = configSchema.validate(process.env, { abortEarly: false });

if (error) {
  throw new Error(`Configuration validation error: ${error.message}`);
}

export interface AppConfig {
  // Server configuration
  env: string;
  port: number;
  host: string;
  corsOrigin: string;
  
  // Database configuration
  dbHost: string;
  dbPort: number;
  dbName: string;
  dbUser: string;
  dbPassword: string;
  
  // Redis configuration
  redisUrl: string;
  
  // Kafka configuration
  kafkaBrokers: string;
  
  // JWT configuration
  jwtSecret: string;
  
  // Logging configuration
  logLevel: string;
  
  // Business logic configuration
  storyTtlHours: number;
  highlightLimit: number;
  draftRetentionDays: number;
}

export const appConfig: AppConfig = {
  // Server configuration
  env: config.NEXLIOX_ENV,
  port: config.NEXLIOX_STORY_PORT,
  host: config.NEXLIOX_STORY_HOST,
  corsOrigin: config.NEXLIOX_STORY_CORS_ORIGIN,
  
  // Database configuration
  dbHost: config.NEXLIOX_STORY_DB_HOST,
  dbPort: config.NEXLIOX_STORY_DB_PORT,
  dbName: config.NEXLIOX_STORY_DB_NAME,
  dbUser: config.NEXLIOX_STORY_DB_USER,
  dbPassword: config.NEXLIOX_STORY_DB_PASSWORD,
  
  // Redis configuration
  redisUrl: config.NEXLIOX_STORY_REDIS_URL,
  
  // Kafka configuration
  kafkaBrokers: config.NEXLIOX_STORY_KAFKA_BROKERS,
  
  // JWT configuration
  jwtSecret: config.NEXLIOX_STORY_JWT_SECRET,
  
  // Logging configuration
  logLevel: config.NEXLIOX_STORY_LOG_LEVEL,
  
  // Business logic configuration
  storyTtlHours: config.NEXLIOX_STORY_TTL_HOURS,
  highlightLimit: config.NEXLIOX_STORY_HIGHLIGHT_LIMIT,
  draftRetentionDays: config.NEXLIOX_STORY_DRAFT_RETENTION_DAYS,
};

export function validateConfig(): void {
  const { error } = configSchema.validate(process.env, { abortEarly: false });
  if (error) {
    throw new Error(`Configuration validation error: ${error.message}`);
  }
}