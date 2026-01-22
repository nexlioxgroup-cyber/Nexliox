import { z } from 'zod';

/**
 * Environment variables schema for User Settings & Privacy Service
 */
export const envSchema = z.object({
  // Server configuration
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().default('8080'),
  HOST: z.string().default('0.0.0.0'),
  
  // Database configuration
  DATABASE_URL: z.string().url(),
  DATABASE_SSL: z.boolean().default(false),
  
  // Redis configuration
  REDIS_URL: z.string().url(),
  
  // JWT configuration
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default('1h'),
  
  // CORS configuration
  CORS_ORIGIN: z.string().optional(),
  
  // Kafka configuration
  KAFKA_BROKERS: z.string().optional(),
  KAFKA_SSL: z.boolean().default(false),
});

export type Env = z.infer<typeof envSchema>;