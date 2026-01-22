import { z } from 'zod';

export const envSchema = z.object({
  // Server configuration
  PORT: z.string().default('3003'),
  HOST: z.string().default('0.0.0.0'),
  
  // Database configuration
  DATABASE_URL: z.string(),
  DATABASE_POOL_SIZE: z.string().default('10'),
  DATABASE_SSL: z.string().default('false'),
  
  // Authentication
  JWT_SECRET: z.string(),
  
  // CORS
  CORS_ORIGINS: z.string().default('http://localhost:3000,https://nexliox.com'),
  
  // Kafka configuration
  KAFKA_BROKERS: z.string().default(''),
  KAFKA_SSL: z.string().default('false'),
  
  // Redis configuration (optional)
  REDIS_URL: z.string().optional(),
  
  // Celebrity account protection
  CELEBRITY_THRESHOLD: z.string().default('10000'),
  CELEBRITY_THROTTLE_LIMIT: z.string().default('100'),
  
  // Logging
  LOG_LEVEL: z.string().default('info'),
});

export type EnvConfig = z.infer<typeof envSchema>;