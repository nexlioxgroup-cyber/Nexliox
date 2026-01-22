import { z } from "zod";

const envSchema = z.object({
  NEXLIOX_ENV: z
    .enum(["development", "staging", "production"])
    .default("development"),
  NEXLIOX_CONTENT_CREATION_PORT: z.string().default("3000"),
  NEXLIOX_CONTENT_CREATION_HOST: z.string().default("0.0.0.0"),
  NEXLIOX_CONTENT_CREATION_DB_HOST: z.string().default("localhost"),
  NEXLIOX_CONTENT_CREATION_DB_PORT: z.string().default("5432"),
  NEXLIOX_CONTENT_CREATION_DB_NAME: z.string().default("content_creation"),
  NEXLIOX_CONTENT_CREATION_DB_USER: z.string().default("content_user"),
  NEXLIOX_CONTENT_CREATION_DB_PASSWORD: z.string().default("password"),
  NEXLIOX_CONTENT_CREATION_DB_SSL: z.string().default("false"),
  NEXLIOX_CONTENT_CREATION_REDIS_HOST: z.string().default("localhost"),
  NEXLIOX_CONTENT_CREATION_REDIS_PORT: z.string().default("6379"),
  NEXLIOX_CONTENT_CREATION_REDIS_PASSWORD: z.string().default(""),
  NEXLIOX_CONTENT_CREATION_STORAGE_TYPE: z.string().default("s3"),
  NEXLIOX_CONTENT_CREATION_S3_ENDPOINT: z.string().default(""),
  NEXLIOX_CONTENT_CREATION_S3_REGION: z.string().default("us-east-1"),
  NEXLIOX_CONTENT_CREATION_S3_BUCKET: z.string().default("nexliox-content"),
  NEXLIOX_CONTENT_CREATION_S3_ACCESS_KEY_ID: z.string().default(""),
  NEXLIOX_CONTENT_CREATION_S3_SECRET_ACCESS_KEY: z.string().default(""),
  NEXLIOX_CONTENT_CREATION_JWT_SECRET: z
    .string()
    .default("your-jwt-secret-here"),
  NEXLIOX_CONTENT_CREATION_JWT_EXPIRES_IN: z.string().default("1h"),
  NEXLIOX_CONTENT_CREATION_AI_GATEWAY_URL: z
    .string()
    .default("http://ai-gateway:3000"),
  NEXLIOX_CONTENT_CREATION_AI_GATEWAY_API_KEY: z.string().default(""),
  NEXLIOX_CONTENT_CREATION_LOG_LEVEL: z.string().default("info"),
  NEXLIOX_CONTENT_CREATION_LOG_FORMAT: z.string().default("json"),
  NEXLIOX_CONTENT_CREATION_RATE_LIMIT_WINDOW_MS: z.string().default("60000"),
  NEXLIOX_CONTENT_CREATION_RATE_LIMIT_MAX_REQUESTS: z.string().default("100"),
  NEXLIOX_CONTENT_CREATION_CORS_ORIGIN: z
    .string()
    .default("https://app.nexliox.com,https://studio.nexliox.com"),
});

export type Env = z.infer<typeof envSchema> & {
  NEXLIOX_CONTENT_CREATION_CORS_ORIGIN?: string;
};

export function validateEnv() {
  try {
    const env = envSchema.parse(process.env);
    return env;
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error("Environment validation failed:");
      error.errors.forEach((err) => {
        console.error(`  ${err.path.join(".")}: ${err.message}`);
      });
      process.exit(1);
    }
    throw error;
  }
}
