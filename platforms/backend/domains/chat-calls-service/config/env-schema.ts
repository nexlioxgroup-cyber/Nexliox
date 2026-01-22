import Joi from "joi";

export const envSchema = Joi.object({
  // Server Configuration
  NODE_ENV: Joi.string()
    .valid("development", "production", "test")
    .default("development"),
  HOST: Joi.string().default("0.0.0.0"),
  PORT: Joi.number().port().default(3003),

  // Database Configuration
  DATABASE_URL: Joi.string().required(),
  DATABASE_POOL_SIZE: Joi.number().integer().min(1).default(10),
  DATABASE_SSL: Joi.boolean().default(false),

  // JWT Configuration
  JWT_SECRET: Joi.string().required(),
  JWT_EXPIRES_IN: Joi.string().default("1h"),

  // Redis Configuration
  REDIS_URL: Joi.string().uri().optional(),

  // Kafka Configuration
  KAFKA_BROKERS: Joi.string().optional(),
  KAFKA_SSL: Joi.boolean().default(false),

  // Rate Limiting
  RATE_LIMIT_MAX: Joi.number().integer().min(1).default(100),
  RATE_LIMIT_WINDOW: Joi.number().integer().min(1000).default(60000),

  // CORS
  CORS_ORIGINS: Joi.string().default("http://localhost:3000"),

  // Logging
  LOG_LEVEL: Joi.string()
    .valid("error", "warn", "info", "debug")
    .default("info"),

  // Storage
  STORAGE_ENDPOINT: Joi.string().uri().optional(),
  STORAGE_ACCESS_KEY_ID: Joi.string().optional(),
  STORAGE_SECRET_ACCESS_KEY: Joi.string().optional(),
  STORAGE_BUCKET_NAME: Joi.string().optional(),

  // WebRTC
  WEBRTC_STUN_SERVER: Joi.string().optional(),
  WEBRTC_TURN_SERVER: Joi.string().optional(),
  WEBRTC_TURN_USERNAME: Joi.string().optional(),
  WEBRTC_TURN_PASSWORD: Joi.string().optional(),

  // Notification Configuration
  FCM_SERVER_KEY: Joi.string().optional(),
  FCM_PROJECT_ID: Joi.string().optional(),

  // AI Gateway Configuration
  AI_GATEWAY_URL: Joi.string().uri().optional(),
  AI_GATEWAY_API_KEY: Joi.string().optional(),
});
