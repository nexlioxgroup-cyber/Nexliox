import Joi from "joi";

export const envSchema = Joi.object({
  NEXLIOX_ENV: Joi.string()
    .valid("development", "staging", "production")
    .default("development"),
  NEXLIOX_CREATOR_STUDIO_PORT: Joi.number().port().default(3000),
  NEXLIOX_DB_HOST: Joi.string().required(),
  NEXLIOX_DB_PORT: Joi.number().port().default(5432),
  NEXLIOX_DB_NAME: Joi.string().required(),
  NEXLIOX_DB_USER: Joi.string().required(),
  NEXLIOX_DB_PASSWORD_REF: Joi.string().required(),
  NEXLIOX_REDIS_URL: Joi.string().uri().required(),
  NEXLIOX_KAFKA_BROKERS: Joi.string().required(),
  NEXLIOX_JWT_SECRET_REF: Joi.string().required(),
  NEXLIOX_CLICKHOUSE_HOST: Joi.string().required(),
  NEXLIOX_CLICKHOUSE_PORT: Joi.number().port().default(8123),
});
