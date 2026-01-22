import { z } from 'zod';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Define environment schema
const envSchema = z.object({
  // Server
  PORT: z.string().default('3002'),
  HOST: z.string().default('0.0.0.0'),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  
  // Database
  DATABASE_URL: z.string(),
  DATABASE_POOL_SIZE: z.string().transform(Number).default('10'),
  DATABASE_SSL: z.string().transform(val => val === 'true').default('false'),
  
  // Authentication
  JWT_SECRET: z.string(),
  
  // CORS
  CORS_ORIGINS: z.string().default('http://localhost:3000,https://nexliox.com'),
  
  // Kafka
  KAFKA_BROKERS: z.string(),
  KAFKA_SSL: z.string().transform(val => val === 'true').default('false'),
  
  // Service dependencies
  USER_SERVICE_URL: z.string().default('http://user-profile-service:3001'),
  AUTH_SERVICE_URL: z.string().default('http://auth-service:3000'),
});

// Parse and validate environment variables
const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error('❌ Invalid environment variables:', result.error.format());
  throw new Error('Invalid environment variables');
}

export const config = result.data;