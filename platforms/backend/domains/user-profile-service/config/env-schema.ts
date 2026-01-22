import { object, string, number, boolean } from 'joi';

export const envSchema = object({
  // Server configuration
  NEXLIOX_USER_PROFILE_PORT: number().port().default(3001),
  NEXLIOX_USER_PROFILE_HOST: string().default('0.0.0.0'),
  NEXLIOX_USER_PROFILE_CORS_ORIGIN: string().default('*'),

  // JWT configuration
  NEXLIOX_USER_PROFILE_JWT_SECRET: string().required(),
  NEXLIOX_USER_PROFILE_JWT_ALG: string().default('RS256'),

  // Database configuration
  NEXLIOX_DB_HOST: string().required(),
  NEXLIOX_DB_PORT: number().port().default(5432),
  NEXLIOX_DB_NAME: string().required(),
  NEXLIOX_DB_USER: string().required(),
  NEXLIOX_DB_PASSWORD_REF: string().required(),

  // Redis configuration
  NEXLIOX_REDIS_URL: string().uri().required(),

  // Kafka configuration
  NEXLIOX_KAFKA_BROKERS: string().required(),
}).unknown();