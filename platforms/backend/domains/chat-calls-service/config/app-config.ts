import { envSchema } from "./env-schema";

export interface AppConfig {
  // Server Configuration
  nodeEnv: string;
  host: string;
  port: number;

  // Database Configuration
  databaseUrl: string;
  databasePoolSize: number;
  databaseSsl: boolean;

  // JWT Configuration
  jwtSecret: string;
  jwtExpiresIn: string;

  // Redis Configuration
  redisUrl?: string;

  // Kafka Configuration
  kafkaBrokers?: string;
  kafkaSsl: boolean;

  // Rate Limiting
  rateLimitMax: number;
  rateLimitWindow: number;

  // CORS
  corsOrigins: string;

  // Logging
  logLevel: string;

  // Storage
  storageEndpoint?: string;
  storageAccessKeyId?: string;
  storageSecretAccessKey?: string;
  storageBucketName?: string;

  // WebRTC
  webrtcStunServer?: string;
  webrtcTurnServer?: string;
  webrtcTurnUsername?: string;
  webrtcTurnPassword?: string;

  // Notification Configuration
  fcmServerKey?: string;
  fcmProjectId?: string;

  // AI Gateway Configuration
  aiGatewayUrl?: string;
  aiGatewayApiKey?: string;
}

export function loadConfig(): AppConfig {
  const { error, value: envVars } = envSchema.validate(process.env, {
    abortEarly: false,
    allowUnknown: true,
  });

  if (error) {
    throw new Error(`Config validation error: ${error.message}`);
  }

  return {
    // Server Configuration
    nodeEnv: envVars.NODE_ENV,
    host: envVars.HOST,
    port: envVars.PORT,

    // Database Configuration
    databaseUrl: envVars.DATABASE_URL,
    databasePoolSize: envVars.DATABASE_POOL_SIZE,
    databaseSsl: envVars.DATABASE_SSL,

    // JWT Configuration
    jwtSecret: envVars.JWT_SECRET,
    jwtExpiresIn: envVars.JWT_EXPIRES_IN,

    // Redis Configuration
    redisUrl: envVars.REDIS_URL,

    // Kafka Configuration
    kafkaBrokers: envVars.KAFKA_BROKERS,
    kafkaSsl: envVars.KAFKA_SSL,

    // Rate Limiting
    rateLimitMax: envVars.RATE_LIMIT_MAX,
    rateLimitWindow: envVars.RATE_LIMIT_WINDOW,

    // CORS
    corsOrigins: envVars.CORS_ORIGINS,

    // Logging
    logLevel: envVars.LOG_LEVEL,

    // Storage
    storageEndpoint: envVars.STORAGE_ENDPOINT,
    storageAccessKeyId: envVars.STORAGE_ACCESS_KEY_ID,
    storageSecretAccessKey: envVars.STORAGE_SECRET_ACCESS_KEY,
    storageBucketName: envVars.STORAGE_BUCKET_NAME,

    // WebRTC
    webrtcStunServer: envVars.WEBRTC_STUN_SERVER,
    webrtcTurnServer: envVars.WEBRTC_TURN_SERVER,
    webrtcTurnUsername: envVars.WEBRTC_TURN_USERNAME,
    webrtcTurnPassword: envVars.WEBRTC_TURN_PASSWORD,

    // Notification Configuration
    fcmServerKey: envVars.FCM_SERVER_KEY,
    fcmProjectId: envVars.FCM_PROJECT_ID,

    // AI Gateway Configuration
    aiGatewayUrl: envVars.AI_GATEWAY_URL,
    aiGatewayApiKey: envVars.AI_GATEWAY_API_KEY,
  };
}
