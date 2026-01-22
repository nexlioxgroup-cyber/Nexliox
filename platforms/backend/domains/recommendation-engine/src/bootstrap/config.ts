import dotenv from 'dotenv';
import { z } from 'zod';

// Load environment variables
dotenv.config();

const configSchema = z.object({
  port: z.number().default(3000),
  databaseUrl: z.string().url(),
  redisUrl: z.string().url(),
  jwtSecret: z.string(),
  logLevel: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
  otelCollectorUrl: z.string().optional(),
  serviceName: z.string().default('recommendation-engine'),
});

export type Config = z.infer<typeof configSchema>;

export function loadConfig(): Config {
  const config = {
    port: parseInt(process.env.PORT || '3000', 10),
    databaseUrl: process.env.DATABASE_URL || 'postgresql://localhost:5432/recommendation_engine',
    redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
    jwtSecret: process.env.JWT_SECRET || 'recommendation-engine-secret',
    logLevel: process.env.LOG_LEVEL || 'info',
    otelCollectorUrl: process.env.OTEL_COLLECTOR_URL,
    serviceName: process.env.SERVICE_NAME || 'recommendation-engine',
  };

  try {
    return configSchema.parse(config);
  } catch (error) {
    throw new Error(`Invalid configuration: ${error}`);
  }
}