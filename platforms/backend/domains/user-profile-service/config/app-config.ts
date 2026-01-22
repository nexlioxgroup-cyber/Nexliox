import { envSchema } from './env-schema';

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
  const validatedEnv = envSchema.validate(process.env).value;
  
  return {
    port: validatedEnv.NEXLIOX_USER_PROFILE_PORT,
    host: validatedEnv.NEXLIOX_USER_PROFILE_HOST,
    databaseUrl: validatedEnv.NEXLIOX_USER_PROFILE_DATABASE_URL,
    databasePoolSize: validatedEnv.NEXLIOX_USER_PROFILE_DATABASE_POOL_SIZE,
    databaseSsl: validatedEnv.NEXLIOX_USER_PROFILE_DATABASE_SSL,
    jwtSecret: validatedEnv.NEXLIOX_USER_PROFILE_JWT_SECRET,
    corsOrigins: validatedEnv.NEXLIOX_USER_PROFILE_CORS_ORIGINS,
    kafkaBrokers: validatedEnv.NEXLIOX_USER_PROFILE_KAFKA_BROKERS,
    kafkaSsl: validatedEnv.NEXLIOX_USER_PROFILE_KAFKA_SSL,
  };
}