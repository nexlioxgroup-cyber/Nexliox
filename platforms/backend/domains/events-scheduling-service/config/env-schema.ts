// 🔍 Audit Fix by AI Agent
// Reason: Add env schema and validation per .env & Secrets Policy
// Spec Reference: .env_and_secrets_policy and Service Level Folder Structure
// Timestamp: 2025-11-01T00:00:00Z
import Joi from 'joi';

export const envSchema = Joi.object({
  NEXLIOX_ENV: Joi.string().valid('development', 'staging', 'production').default('development'),
  NEXLIOX_EVENTS_SCHEDULING_PORT: Joi.number().integer().min(1).max(65535).required(),
  NEXLIOX_EVENTS_SCHEDULING_HOST: Joi.string().hostname().required(),
  NEXLIOX_EVENTS_SCHEDULING_CORS_ORIGIN: Joi.string().default('*'),

  NEXLIOX_EVENTS_SCHEDULING_DB_HOST: Joi.string().hostname().required(),
  NEXLIOX_EVENTS_SCHEDULING_DB_PORT: Joi.number().integer().required(),
  NEXLIOX_EVENTS_SCHEDULING_DB_NAME: Joi.string().required(),
  NEXLIOX_EVENTS_SCHEDULING_DB_USER: Joi.string().required(),
  NEXLIOX_EVENTS_SCHEDULING_DB_PASSWORD_REF: Joi.string().pattern(/^vault:.+/).required(),

  NEXLIOX_EVENTS_SCHEDULING_REDIS_URL: Joi.string().uri().required(),
  NEXLIOX_EVENTS_SCHEDULING_REDIS_PASSWORD_REF: Joi.string().pattern(/^vault:.+/).optional(),

  NEXLIOX_EVENTS_SCHEDULING_KAFKA_BROKERS: Joi.string().required(),
  NEXLIOX_EVENTS_SCHEDULING_KAFKA_USERNAME_REF: Joi.string().pattern(/^vault:.+/).optional(),
  NEXLIOX_EVENTS_SCHEDULING_KAFKA_PASSWORD_REF: Joi.string().pattern(/^vault:.+/).optional(),

  NEXLIOX_EVENTS_SCHEDULING_JWT_ALG: Joi.string().valid('RS256').default('RS256'),
  NEXLIOX_EVENTS_SCHEDULING_JWT_PRIVATE_KEY_REF: Joi.string().pattern(/^vault:.+/).required(),

  NEXLIOX_EVENTS_SCHEDULING_TEMPORAL_ADDRESS: Joi.string().required(),
  NEXLIOX_EVENTS_SCHEDULING_TEMPORAL_NAMESPACE: Joi.string().required(),
  NEXLIOX_EVENTS_SCHEDULING_TEMPORAL_TASK_QUEUE: Joi.string().required(),

  NEXLIOX_EVENTS_SCHEDULING_GOOGLE_CLIENT_ID_REF: Joi.string().pattern(/^vault:.+/).optional(),
  NEXLIOX_EVENTS_SCHEDULING_GOOGLE_CLIENT_SECRET_REF: Joi.string().pattern(/^vault:.+/).optional(),
  NEXLIOX_EVENTS_SCHEDULING_GOOGLE_REDIRECT_URI: Joi.string().uri().optional(),

  NEXLIOX_EVENTS_SCHEDULING_OUTLOOK_CLIENT_ID_REF: Joi.string().pattern(/^vault:.+/).optional(),
  NEXLIOX_EVENTS_SCHEDULING_OUTLOOK_CLIENT_SECRET_REF: Joi.string().pattern(/^vault:.+/).optional(),
  NEXLIOX_EVENTS_SCHEDULING_OUTLOOK_REDIRECT_URI: Joi.string().uri().optional(),
}).unknown(false);

export function validateEnv(env: NodeJS.ProcessEnv) {
  const { value, error } = envSchema.prefs({ errors: { label: 'key' } }).validate(env);
  if (error) {
    throw new Error(`Invalid environment configuration: ${error.message}`);
  }
  return value as Record<string, string>;
}