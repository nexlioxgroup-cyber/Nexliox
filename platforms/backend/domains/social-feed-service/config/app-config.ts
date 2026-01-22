import { config } from './env-schema';

export interface AppConfig {
  port: number;
  host: string;
  databaseUrl: string;
  databasePoolSize: number;
  databaseSsl: boolean;
  jwtSecret: string;
  corsOrigins: string;
  kafkaBrokers: string;
  kafkaSsl: boolean;
}

export function loadAppConfig(): AppConfig {
  return {
    port: parseInt(config.PORT),
    host: config.HOST,
    databaseUrl: config.DATABASE_URL,
    databasePoolSize: config.DATABASE_POOL_SIZE,
    databaseSsl: config.DATABASE_SSL,
    jwtSecret: config.JWT_SECRET,
    corsOrigins: config.CORS_ORIGINS,
    kafkaBrokers: config.KAFKA_BROKERS,
    kafkaSsl: config.KAFKA_SSL,
  };
}