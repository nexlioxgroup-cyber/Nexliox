import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().default('3000'),
  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string().url(),
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
  ENABLE_TRACING: z.string().transform((val) => val === 'true').default('false'),
  TRACING_COLLECTOR_URL: z.string().optional(),
  RECOMMENDATION_MODEL_ENDPOINT: z.string().url(),
  WARMUP_THRESHOLD: z.string().transform(Number).default('100'),
  CACHE_TTL_SECONDS: z.string().transform(Number).default('300'),
});

export type EnvConfig = z.infer<typeof envSchema>;

export function validateEnvConfig(env: Record<string, string | undefined>) {
  const result = envSchema.safeParse(env);
  
  if (!result.success) {
    throw new Error(
      `Environment validation failed:\n${result.error.issues
        .map((issue) => `  ${issue.path.join('.')}: ${issue.message}`)
        .join('\n')}`
    );
  }
  
  return result.data;
}