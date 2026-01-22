import { envSchema } from "./env-schema";

export interface DatabaseConfig {
  host: string;
  port: number;
  name: string;
  user: string;
  passwordRef: string;
}

export interface RedisConfig {
  url: string;
}

export interface KafkaConfig {
  brokers: string[];
}

export interface JWTConfig {
  secretRef: string;
  algorithm: string;
  expiresIn: string;
}

export interface ClickHouseConfig {
  host: string;
  port: number;
}

export interface Config {
  env: string;
  port: number;
  database: DatabaseConfig;
  redis: RedisConfig;
  kafka: KafkaConfig;
  jwt: JWTConfig;
  clickhouse: ClickHouseConfig;
  logLevel: string;
  corsOrigin: string;
}

export function loadConfig(): Config {
  // Validate environment variables using the schema
  const { error, value: envVars } = envSchema.validate(process.env, {
    stripUnknown: true,
  });

  if (error) {
    throw new Error(`Environment variable validation error: ${error.message}`);
  }

  // Return the validated configuration
  return {
    env: envVars.NEXLIOX_ENV,
    port: envVars.NEXLIOX_CREATOR_STUDIO_PORT,
    database: {
      host: envVars.NEXLIOX_DB_HOST,
      port: envVars.NEXLIOX_DB_PORT,
      name: envVars.NEXLIOX_DB_NAME,
      user: envVars.NEXLIOX_DB_USER,
      passwordRef: envVars.NEXLIOX_DB_PASSWORD_REF,
    },
    redis: {
      url: envVars.NEXLIOX_REDIS_URL,
    },
    kafka: {
      brokers: envVars.NEXLIOX_KAFKA_BROKERS.split(",").map((broker: string) =>
        broker.trim(),
      ),
    },
    jwt: {
      secretRef: envVars.NEXLIOX_JWT_SECRET_REF,
      algorithm: "RS256",
      expiresIn: "15m",
    },
    clickhouse: {
      host: envVars.NEXLIOX_CLICKHOUSE_HOST,
      port: envVars.NEXLIOX_CLICKHOUSE_PORT,
    },
    logLevel: envVars.NEXLIOX_ENV === "production" ? "info" : "debug",
    corsOrigin:
      envVars.NEXLIOX_ENV === "production" ? "https://studio.nexliox.com" : "*",
  };
}
