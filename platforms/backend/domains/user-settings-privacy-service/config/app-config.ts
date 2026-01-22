import { envSchema, Env } from './env-schema';

/**
 * Load and validate application configuration from environment variables
 * @returns Validated environment configuration
 */
export function loadConfig(): Env {
  try {
    const env = {
      NODE_ENV: process.env.NODE_ENV,
      PORT: process.env.PORT,
      HOST: process.env.HOST,
      DATABASE_URL: process.env.DATABASE_URL,
      DATABASE_SSL: process.env.DATABASE_SSL === 'true',
      REDIS_URL: process.env.REDIS_URL,
      JWT_SECRET: process.env.JWT_SECRET,
      JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN,
      CORS_ORIGIN: process.env.CORS_ORIGIN,
      KAFKA_BROKERS: process.env.KAFKA_BROKERS,
      KAFKA_SSL: process.env.KAFKA_SSL === 'true',
    };

    return envSchema.parse(env);
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Environment validation failed: ${error.message}`);
    }
    throw new Error('Environment validation failed: Unknown error');
  }
}