// 🔍 Audit Fix by AI Agent
// Reason: Add env schema and validation per .env & Secrets Policy
// Spec Reference: .env_and_secrets_policy and Service Level Folder Structure
// Timestamp: 2025-10-28T00:10:30Z
import Joi from 'joi';

export const envSchema = Joi.object({
  NEXLIOX_ENV: Joi.string().valid('development', 'staging', 'production').default('development'),
  NEXLIOX_VIDEO_PORT: Joi.number().integer().min(1).max(65535).required(),
  NEXLIOX_VIDEO_HOST: Joi.string().hostname().required(),
  NEXLIOX_VIDEO_CORS_ORIGIN: Joi.string().default('*'),

  NEXLIOX_VIDEO_DB_HOST: Joi.string().hostname().required(),
  NEXLIOX_VIDEO_DB_PORT: Joi.number().integer().required(),
  NEXLIOX_VIDEO_DB_NAME: Joi.string().required(),
  NEXLIOX_VIDEO_DB_USER: Joi.string().required(),
  NEXLIOX_VIDEO_DB_PASSWORD_REF: Joi.string().pattern(/^vault:.+/).required(),

  NEXLIOX_VIDEO_REDIS_URL: Joi.string().uri().required(),
  NEXLIOX_VIDEO_REDIS_PASSWORD_REF: Joi.string().pattern(/^vault:.+/).optional(),

  NEXLIOX_VIDEO_KAFKA_BROKERS: Joi.string().required(),
  NEXLIOX_VIDEO_KAFKA_USERNAME_REF: Joi.string().pattern(/^vault:.+/).optional(),
  NEXLIOX_VIDEO_KAFKA_PASSWORD_REF: Joi.string().pattern(/^vault:.+/).optional(),

  NEXLIOX_VIDEO_JWT_ALG: Joi.string().valid('RS256').default('RS256'),
  NEXLIOX_VIDEO_JWT_PRIVATE_KEY_REF: Joi.string().pattern(/^vault:.+/).required(),

  NEXLIOX_VIDEO_S3_ENDPOINT: Joi.string().uri().required(),
  NEXLIOX_VIDEO_S3_ACCESS_KEY_ID_REF: Joi.string().pattern(/^vault:.+/).required(),
  NEXLIOX_VIDEO_S3_SECRET_ACCESS_KEY_REF: Joi.string().pattern(/^vault:.+/).required(),
  
  // Security-related environment variables
  NEXLIOX_VIDEO_OPA_URL: Joi.string().uri().optional(),
  NEXLIOX_VIDEO_MTLS_ENABLED: Joi.boolean().default(false),
  NEXLIOX_VIDEO_MTLS_CA_CERT: Joi.string().optional(),
  NEXLIOX_VIDEO_MTLS_SERVER_CERT: Joi.string().optional(),
  NEXLIOX_VIDEO_MTLS_SERVER_KEY: Joi.string().optional(),
  
  // WAF configuration
  NEXLIOX_VIDEO_WAF_ENABLED: Joi.boolean().default(true),
  
  // Rate limiting configuration
  NEXLIOX_VIDEO_RATE_LIMIT_GLOBAL_MAX: Joi.number().integer().default(1000),
  NEXLIOX_VIDEO_RATE_LIMIT_UPLOAD_MAX: Joi.number().integer().default(10),
  NEXLIOX_VIDEO_RATE_LIMIT_VIEW_MAX: Joi.number().integer().default(100)
});