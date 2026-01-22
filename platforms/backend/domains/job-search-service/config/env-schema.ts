// 🔍 Audit Fix by AI Agent
// Reason: Add env schema and validation per .env & Secrets Policy
// Spec Reference: .env_and_secrets_policy and Service Level Folder Structure
// Timestamp: 2025-10-28T00:10:30Z
import Joi from 'joi';

export const envSchema = Joi.object({
  NEXLIOX_ENV: Joi.string()
    .valid("development", "staging", "production")
    .default("development"),
  NEXLIOX_JOB_SEARCH_PORT: Joi.number().integer().min(1).max(65535).required(),
  NEXLIOX_JOB_SEARCH_HOST: Joi.string().hostname().required(),
  NEXLIOX_JOB_SEARCH_CORS_ORIGIN: Joi.string().default("*"),

  NEXLIOX_JOB_SEARCH_DB_HOST: Joi.string().hostname().required(),
  NEXLIOX_JOB_SEARCH_DB_PORT: Joi.number().integer().required(),
  NEXLIOX_JOB_SEARCH_DB_NAME: Joi.string().required(),
  NEXLIOX_JOB_SEARCH_DB_USER: Joi.string().required(),
  NEXLIOX_JOB_SEARCH_DB_PASSWORD_REF: Joi.string()
    .pattern(/^vault:.+/)
    .required(),

  NEXLIOX_JOB_SEARCH_REDIS_URL: Joi.string().uri().required(),
  NEXLIOX_JOB_SEARCH_REDIS_PASSWORD_REF: Joi.string()
    .pattern(/^vault:.+/)
    .optional(),

  NEXLIOX_JOB_SEARCH_KAFKA_BROKERS: Joi.string().required(),
  NEXLIOX_JOB_SEARCH_KAFKA_USERNAME_REF: Joi.string()
    .pattern(/^vault:.+/)
    .optional(),
  NEXLIOX_JOB_SEARCH_KAFKA_PASSWORD_REF: Joi.string()
    .pattern(/^vault:.+/)
    .optional(),

  NEXLIOX_JOB_SEARCH_JWT_SECRET_REF: Joi.string()
    .pattern(/^vault:.+/)
    .optional(),

  NEXLIOX_JOB_SEARCH_LOG_LEVEL: Joi.string()
    .valid("debug", "info", "warn", "error")
    .default("info"),
  NEXLIOX_JOB_SEARCH_LOG_FILE: Joi.string().optional(),
}).unknown(true);

export function validateEnv(env: NodeJS.ProcessEnv) {
  const { value, error } = envSchema
    .prefs({ errors: { label: "key" } })
    .validate(env);
  if (error) {
    throw new Error(`Invalid environment configuration: ${error.message}`);
  }
  return value as Record<string, string>;
}