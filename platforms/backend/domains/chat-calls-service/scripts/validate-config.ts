import * as dotenv from "dotenv";
dotenv.config();

interface Config {
  // Database
  DATABASE_URL: string;
  DATABASE_POOL_SIZE: number;
  DATABASE_SSL: boolean;

  // Authentication
  JWT_SECRET: string;
  JWT_EXPIRES_IN: string;

  // CORS
  CORS_ORIGINS: string;

  // Rate limiting
  RATE_LIMIT_MAX: number;
  RATE_LIMIT_TIME_WINDOW: number;

  // Server
  HOST: string;
  PORT: number;
  GRPC_PORT: number;

  // Redis
  REDIS_URL?: string;

  // Logging
  LOG_LEVEL: string;

  // Storage
  STORAGE_ENDPOINT?: string;
  STORAGE_ACCESS_KEY_ID?: string;
  STORAGE_SECRET_ACCESS_KEY?: string;
  STORAGE_BUCKET_NAME?: string;

  // WebRTC
  WEBRTC_STUN_SERVER?: string;
  WEBRTC_TURN_SERVER?: string;
  WEBRTC_TURN_USERNAME?: string;
  WEBRTC_TURN_PASSWORD?: string;

  // Notification
  FCM_SERVER_KEY?: string;
  FCM_PROJECT_ID?: string;

  // AI Gateway
  AI_GATEWAY_URL?: string;
  AI_GATEWAY_API_KEY?: string;
}

function validateConfig(): Config {
  const errors: string[] = [];

  // Database configuration
  const DATABASE_URL = process.env.DATABASE_URL;
  if (!DATABASE_URL) {
    errors.push("DATABASE_URL is required");
  }

  const DATABASE_POOL_SIZE = parseInt(process.env.DATABASE_POOL_SIZE || "10");
  if (isNaN(DATABASE_POOL_SIZE) || DATABASE_POOL_SIZE <= 0) {
    errors.push("DATABASE_POOL_SIZE must be a positive integer");
  }

  const DATABASE_SSL = process.env.DATABASE_SSL === "true";

  // Authentication
  const JWT_SECRET = process.env.JWT_SECRET;
  if (!JWT_SECRET) {
    errors.push("JWT_SECRET is required");
  }

  const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1h";

  // CORS
  const CORS_ORIGINS =
    process.env.CORS_ORIGINS || "http://localhost:3000,https://nexliox.com";

  // Rate limiting
  const RATE_LIMIT_MAX = parseInt(process.env.RATE_LIMIT_MAX || "100");
  if (isNaN(RATE_LIMIT_MAX) || RATE_LIMIT_MAX <= 0) {
    errors.push("RATE_LIMIT_MAX must be a positive integer");
  }

  const RATE_LIMIT_TIME_WINDOW = parseInt(
    process.env.RATE_LIMIT_WINDOW || "60000",
  );
  if (isNaN(RATE_LIMIT_TIME_WINDOW) || RATE_LIMIT_TIME_WINDOW <= 0) {
    errors.push("RATE_LIMIT_WINDOW must be a positive integer");
  }

  // Server
  const HOST = process.env.HOST || "0.0.0.0";
  const PORT = parseInt(process.env.PORT || "3003");
  if (isNaN(PORT) || PORT <= 0 || PORT > 65535) {
    errors.push("PORT must be a valid port number (1-65535)");
  }

  const GRPC_PORT = parseInt(process.env.GRPC_PORT || "50051");
  if (isNaN(GRPC_PORT) || GRPC_PORT <= 0 || GRPC_PORT > 65535) {
    errors.push("GRPC_PORT must be a valid port number (1-65535)");
  }

  // Redis
  const REDIS_URL = process.env.REDIS_URL;

  // Logging
  const LOG_LEVEL = process.env.LOG_LEVEL || "info";

  // Storage
  const STORAGE_ENDPOINT = process.env.STORAGE_ENDPOINT;
  const STORAGE_ACCESS_KEY_ID = process.env.STORAGE_ACCESS_KEY_ID;
  const STORAGE_SECRET_ACCESS_KEY = process.env.STORAGE_SECRET_ACCESS_KEY;
  const STORAGE_BUCKET_NAME = process.env.STORAGE_BUCKET_NAME;

  // WebRTC
  const WEBRTC_STUN_SERVER = process.env.WEBRTC_STUN_SERVER;
  const WEBRTC_TURN_SERVER = process.env.WEBRTC_TURN_SERVER;
  const WEBRTC_TURN_USERNAME = process.env.WEBRTC_TURN_USERNAME;
  const WEBRTC_TURN_PASSWORD = process.env.WEBRTC_TURN_PASSWORD;

  // Notification
  const FCM_SERVER_KEY = process.env.FCM_SERVER_KEY;
  const FCM_PROJECT_ID = process.env.FCM_PROJECT_ID;

  // AI Gateway
  const AI_GATEWAY_URL = process.env.AI_GATEWAY_URL;
  const AI_GATEWAY_API_KEY = process.env.AI_GATEWAY_API_KEY;

  if (errors.length > 0) {
    console.error("Configuration validation failed:");
    errors.forEach((error) => console.error(`  - ${error}`));
    process.exit(1);
  }

  console.log("Configuration validation passed");

  return {
    DATABASE_URL: DATABASE_URL!,
    DATABASE_POOL_SIZE,
    DATABASE_SSL,
    JWT_SECRET: JWT_SECRET!,
    JWT_EXPIRES_IN,
    CORS_ORIGINS,
    RATE_LIMIT_MAX,
    RATE_LIMIT_TIME_WINDOW,
    HOST,
    PORT,
    GRPC_PORT,
    REDIS_URL,
    LOG_LEVEL,
    STORAGE_ENDPOINT,
    STORAGE_ACCESS_KEY_ID,
    STORAGE_SECRET_ACCESS_KEY,
    STORAGE_BUCKET_NAME,
    WEBRTC_STUN_SERVER,
    WEBRTC_TURN_SERVER,
    WEBRTC_TURN_USERNAME,
    WEBRTC_TURN_PASSWORD,
    FCM_SERVER_KEY,
    FCM_PROJECT_ID,
    AI_GATEWAY_URL,
    AI_GATEWAY_API_KEY,
  };
}

// Run validation
const config = validateConfig();
console.log("Validated configuration:");
console.log(JSON.stringify(config, null, 2));

export default config;