import { envSchema, EnvConfig } from './env-schema';

/**
 * Application configuration loader
 */
export class AppConfig {
  private static instance: AppConfig;
  private config: EnvConfig;

  private constructor() {
    // Validate and load environment variables
    const { error, value: config } = envSchema.validate(process.env, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      throw new Error(`Environment validation error: ${error.message}`);
    }

    this.config = config as EnvConfig;
  }

  /**
   * Get the singleton instance
   */
  static getInstance(): AppConfig {
    if (!AppConfig.instance) {
      AppConfig.instance = new AppConfig();
    }
    return AppConfig.instance;
  }

  /**
   * Get a configuration value
   */
  get<T extends keyof EnvConfig>(key: T): EnvConfig[T] {
    return this.config[key];
  }

  /**
   * Get the database connection string
   */
  getDatabaseUrl(): string {
    return `postgresql://${this.config.DB_USER}:${this.config.DB_PASSWORD}@${this.config.DB_HOST}:${this.config.DB_PORT}/${this.config.DB_NAME}`;
  }

  /**
   * Get the Redis connection string
   */
  getRedisUrl(): string {
    return `redis://${this.config.REDIS_HOST}:${this.config.REDIS_PORT}`;
  }

  /**
   * Check if the application is running in production
   */
  isProduction(): boolean {
    return this.config.NODE_ENV === 'production';
  }

  /**
   * Check if the application is running in development
   */
  isDevelopment(): boolean {
    return this.config.NODE_ENV === 'development';
  }

  /**
   * Check if the application is running in test mode
   */
  isTest(): boolean {
    return this.config.NODE_ENV === 'test';
  }
}