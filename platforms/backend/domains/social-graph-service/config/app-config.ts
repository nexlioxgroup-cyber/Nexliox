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
  redisUrl: string;
  celebrityThreshold: number;
  celebrityThrottleLimit: number;
}

export const config: AppConfig = {
  port: parseInt(process.env.PORT || '3003'),
  host: process.env.HOST || '0.0.0.0',
  databaseUrl: process.env.DATABASE_URL || '',
  databasePoolSize: parseInt(process.env.DATABASE_POOL_SIZE || '10'),
  databaseSsl: process.env.DATABASE_SSL === 'true',
  jwtSecret: process.env.JWT_SECRET || '',
  corsOrigins: process.env.CORS_ORIGINS || 'http://localhost:3000,https://nexliox.com',
  kafkaBrokers: process.env.KAFKA_BROKERS || '',
  kafkaSsl: process.env.KAFKA_SSL === 'true',
  redisUrl: process.env.REDIS_URL || '',
  celebrityThreshold: parseInt(process.env.CELEBRITY_THRESHOLD || '10000'),
  celebrityThrottleLimit: parseInt(process.env.CELEBRITY_THROTTLE_LIMIT || '100')
};