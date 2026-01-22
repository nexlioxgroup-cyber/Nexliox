import { validateEnv } from "./env-schema";

export interface AppConfig {
  port: number;
  host: string;
  dbHost: string;
  dbPort: number;
  dbName: string;
  dbUser: string;
  dbPassword: string;
  dbSsl: boolean;
  logLevel: string;
  logFormat: string;
  corsOrigin: string;
  rateLimitMaxRequests: number;
  rateLimitWindowMs: number;
  jwtSecret: string;
  userProfileServiceUrl: string;
  aiGatewayUrl: string;
  videoServiceUrl: string;
}

export function loadAppConfig(): AppConfig {
  const env = validateEnv();

  return {
    port: env.NEXLIOX_PORT,
    host: env.NEXLIOX_HOST,
    dbHost: env.NEXLIOX_DB_HOST,
    dbPort: env.NEXLIOX_DB_PORT,
    dbName: env.NEXLIOX_DB_NAME,
    dbUser: env.NEXLIOX_DB_USER,
    dbPassword: env.NEXLIOX_DB_PASSWORD,
    dbSsl: env.NEXLIOX_DB_SSL,
    logLevel: env.NEXLIOX_LOG_LEVEL,
    logFormat: env.NEXLIOX_LOG_FORMAT,
    corsOrigin: env.NEXLIOX_CORS_ORIGIN,
    rateLimitMaxRequests: env.NEXLIOX_RATE_LIMIT_MAX_REQUESTS,
    rateLimitWindowMs: env.NEXLIOX_RATE_LIMIT_WINDOW_MS,
    jwtSecret: env.NEXLIOX_JWT_SECRET,
    userProfileServiceUrl: env.NEXLIOX_USER_PROFILE_SERVICE_URL,
    aiGatewayUrl: env.NEXLIOX_AI_GATEWAY_URL,
    videoServiceUrl: env.NEXLIOX_VIDEO_SERVICE_URL,
  };
}
