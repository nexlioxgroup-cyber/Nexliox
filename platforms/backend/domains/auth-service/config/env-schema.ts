// 🔍 Audit Fix by AI Agent
// Reason: Add env schema and validation per .env & Secrets Policy
// Spec Reference: .env_and_secrets_policy and Service Level Folder Structure
// Timestamp: 2025-10-28T00:10:30Z
import Joi from "joi";

export const envSchema = Joi.object({
  NEXLIOX_ENV: Joi.string()
    .valid("development", "staging", "production")
    .default("development"),
  NEXLIOX_AUTH_PORT: Joi.number().integer().min(1).max(65535).required(),
  NEXLIOX_AUTH_HOST: Joi.string().hostname().required(),
  NEXLIOX_AUTH_CORS_ORIGIN: Joi.string().default("*"),

  NEXLIOX_AUTH_DB_HOST: Joi.string().hostname().required(),
  NEXLIOX_AUTH_DB_PORT: Joi.number().integer().required(),
  NEXLIOX_AUTH_DB_NAME: Joi.string().required(),
  NEXLIOX_AUTH_DB_USER: Joi.string().required(),
  NEXLIOX_AUTH_DB_PASSWORD_REF: Joi.string()
    .pattern(/^vault:.+/)
    .required(),

  NEXLIOX_AUTH_REDIS_URL: Joi.string().uri().required(),
  NEXLIOX_AUTH_REDIS_PASSWORD_REF: Joi.string()
    .pattern(/^vault:.+/)
    .optional(),

  NEXLIOX_AUTH_KAFKA_BROKERS: Joi.string().required(),
  NEXLIOX_AUTH_KAFKA_USERNAME_REF: Joi.string()
    .pattern(/^vault:.+/)
    .optional(),
  NEXLIOX_AUTH_KAFKA_PASSWORD_REF: Joi.string()
    .pattern(/^vault:.+/)
    .optional(),

  NEXLIOX_AUTH_JWT_ALG: Joi.string().valid("RS256").default("RS256"),
  NEXLIOX_AUTH_JWT_PRIVATE_KEY_REF: Joi.string()
    .pattern(/^vault:.+/)
    .required(),
  NEXLIOX_AUTH_JWT_SECRET_REF: Joi.string()
    .pattern(/^vault:.+/)
    .optional(),

  NEXLIOX_AUTH_TWILIO_ACCOUNT_SID_REF: Joi.string()
    .pattern(/^vault:.+/)
    .optional(),
  NEXLIOX_AUTH_TWILIO_AUTH_TOKEN_REF: Joi.string()
    .pattern(/^vault:.+/)
    .optional(),

  NEXLIOX_AUTH_GOOGLE_CLIENT_SECRET_REF: Joi.string()
    .pattern(/^vault:.+/)
    .optional(),
  NEXLIOX_AUTH_FACEBOOK_CLIENT_SECRET_REF: Joi.string()
    .pattern(/^vault:.+/)
    .optional(),

  NEXLIOX_AUTH_ENCRYPTION_KEY_REF: Joi.string()
    .pattern(/^vault:.+/)
    .optional(),

  NEXLIOX_AUTH_AI_GATEWAY_URL: Joi.string().uri().optional(),
  NEXLIOX_AUTH_AI_GATEWAY_API_KEY: Joi.string().optional(),
}).unknown(false);

export function validateEnv(env: NodeJS.ProcessEnv) {
  const { value, error } = envSchema
    .prefs({ errors: { label: "key" } })
    .validate(env);
  if (error) {
    throw new Error(`Invalid environment configuration: ${error.message}`);
  }
  return value as Record<string, string>;
}
