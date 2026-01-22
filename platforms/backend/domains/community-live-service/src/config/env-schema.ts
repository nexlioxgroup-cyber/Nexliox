import { z } from "zod";

const envSchema = z.object({
  // Server configuration
  NEXLIOX_ENV: z
    .enum(["development", "staging", "production"])
    .default("development"),
  NEXLIOX_PORT: z
    .string()
    .transform((val: string) => Number(val))
    .default("8080"),
  NEXLIOX_HOST: z.string().default("localhost"),
  NEXLIOX_CORS_ORIGIN: z.string().default("*"),

  // Database configuration
  NEXLIOX_DB_HOST: z.string().default("localhost"),
  NEXLIOX_DB_PORT: z
    .string()
    .transform((val: string) => Number(val))
    .default("5432"),
  NEXLIOX_DB_NAME: z.string().default("community_live_db"),
  NEXLIOX_DB_USER: z.string().default("community_user"),
  NEXLIOX_DB_PASSWORD: z.string(), // Remove default for security
  NEXLIOX_DB_SSL: z
    .string()
    .transform((val: string) => val === "true")
    .default("false"),

  // JWT configuration
  NEXLIOX_JWT_SECRET: z.string(), // Remove default for security
  NEXLIOX_JWT_EXPIRES_IN: z.string().default("1h"),

  // Redis configuration
  NEXLIOX_REDIS_HOST: z.string().default("localhost"),
  NEXLIOX_REDIS_PORT: z
    .string()
    .transform((val: string) => Number(val))
    .default("6379"),
  NEXLIOX_REDIS_PASSWORD: z.string().default(""),

  // Kafka configuration
  NEXLIOX_KAFKA_BROKERS: z.string().default("localhost:9092"),

  // AI Gateway configuration
  NEXLIOX_AI_GATEWAY_URL: z.string().url().default("http://ai-gateway:8080"),
  NEXLIOX_AI_GATEWAY_API_KEY: z.string(), // Remove default for security

  // Video Service configuration
  NEXLIOX_VIDEO_SERVICE_URL: z
    .string()
    .url()
    .default("http://video-service:8080"),
  NEXLIOX_VIDEO_SERVICE_API_KEY: z.string(), // Remove default for security

  // User Profile Service configuration
  NEXLIOX_USER_PROFILE_SERVICE_URL: z
    .string()
    .url()
    .default("http://user-profile-service:8080"),
  NEXLIOX_USER_PROFILE_SERVICE_API_KEY: z.string(), // Remove default for security

  // User Settings / Privacy Service configuration
  NEXLIOX_USER_SETTINGS_SERVICE_URL: z
    .string()
    .url()
    .default("http://user-settings-privacy-service:8080"),
  NEXLIOX_USER_SETTINGS_SERVICE_API_KEY: z.string(), // Remove default for security

  // Search & Discovery Service configuration
  NEXLIOX_SEARCH_DISCOVERY_SERVICE_URL: z
    .string()
    .url()
    .default("http://search-discovery-service:8080"),
  NEXLIOX_SEARCH_DISCOVERY_SERVICE_API_KEY: z.string(), // Remove default for security

  // Events Scheduling Service configuration
  NEXLIOX_EVENTS_SCHEDULING_SERVICE_URL: z
    .string()
    .url()
    .default("http://events-scheduling-service:8080"),
  NEXLIOX_EVENTS_SCHEDULING_SERVICE_API_KEY: z.string(), // Remove default for security

  // Payments Orchestration Service configuration
  NEXLIOX_PAYMENTS_SERVICE_URL: z
    .string()
    .url()
    .default("http://payments-orchestration-service:8080"),
  NEXLIOX_PAYMENTS_SERVICE_API_KEY: z.string(), // Remove default for security

  // Object Store configuration
  NEXLIOX_OBJECT_STORE_ENDPOINT: z.string().url().default("http://minio:9000"),
  NEXLIOX_OBJECT_STORE_ACCESS_KEY: z.string(), // Remove default for security
  NEXLIOX_OBJECT_STORE_SECRET_KEY: z.string(), // Remove default for security
  NEXLIOX_OBJECT_STORE_BUCKET: z.string().default("community-live"),

  // Logging configuration
  NEXLIOX_LOG_LEVEL: z.enum(["error", "warn", "info", "debug"]).default("info"),
  NEXLIOX_LOG_FORMAT: z.enum(["json", "simple"]).default("json"),

  // Rate limiting
  NEXLIOX_RATE_LIMIT_WINDOW_MS: z
    .string()
    .transform((val: string) => Number(val))
    .default("60000"),
  NEXLIOX_RATE_LIMIT_MAX_REQUESTS: z
    .string()
    .transform((val: string) => Number(val))
    .default("100"),
});

export type EnvConfig = z.infer<typeof envSchema>;

export function validateEnv(): EnvConfig {
  try {
    return envSchema.parse(process.env);
  } catch (error: unknown) {
    if (error instanceof z.ZodError) {
      console.error("Environment validation failed:");
      error.errors.forEach((err: z.ZodIssue) => {
        console.error(`  ${err.path.join(".")}: ${err.message}`);
      });
      process.exit(1);
    }
    throw error;
  }
}