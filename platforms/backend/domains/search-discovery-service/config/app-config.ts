import { EnvConfig, validateEnv } from './env-schema';

/**
 * Application configuration
 */
export class AppConfig {
  private static instance: AppConfig;
  private config: EnvConfig;

  private constructor() {
    this.config = validateEnv(process.env);
  }

  /**
   * Get singleton instance
   * @returns AppConfig instance
   */
  static getInstance(): AppConfig {
    if (!AppConfig.instance) {
      AppConfig.instance = new AppConfig();
    }
    return AppConfig.instance;
  }

  /**
   * Get configuration
   * @returns Environment configuration
   */
  getConfig(): EnvConfig {
    return this.config;
  }

  /**
   * Get server configuration
   */
  getServerConfig() {
    return {
      port: this.config.PORT,
      host: this.config.HOST,
      environment: this.config.NODE_ENV
    };
  }

  /**
   * Get database configuration
   */
  getDatabaseConfig() {
    return {
      url: this.config.DATABASE_URL,
      ssl: this.config.DATABASE_SSL
    };
  }

  /**
   * Get Elasticsearch configuration
   */
  getElasticsearchConfig() {
    return {
      url: this.config.ELASTICSEARCH_URL,
      username: this.config.ELASTICSEARCH_USERNAME,
      password: this.config.ELASTICSEARCH_PASSWORD
    };
  }

  /**
   * Get Redis configuration
   */
  getRedisConfig() {
    return {
      url: this.config.REDIS_URL
    };
  }

  /**
   * Get Kafka configuration
   */
  getKafkaConfig() {
    return {
      brokers: this.config.KAFKA_BROKERS.split(','),
      username: this.config.KAFKA_USERNAME,
      password: this.config.KAFKA_PASSWORD
    };
  }

  /**
   * Get security configuration
   */
  getSecurityConfig() {
    return {
      jwtSecret: this.config.JWT_SECRET,
      jwtExpiresIn: this.config.JWT_EXPIRES_IN
    };
  }

  /**
   * Get rate limiting configuration
   */
  getRateLimitConfig() {
    return {
      windowMs: this.config.RATE_LIMIT_WINDOW_MS,
      maxRequests: this.config.RATE_LIMIT_MAX_REQUESTS
    };
  }

  /**
   * Get privacy configuration
   */
  getPrivacyConfig() {
    return {
      defaultSearchVisibility: this.config.DEFAULT_SEARCH_VISIBILITY
    };
  }

  /**
   * Get logging configuration
   */
  getLoggingConfig() {
    return {
      level: this.config.LOG_LEVEL,
      format: this.config.LOG_FORMAT
    };
  }
}