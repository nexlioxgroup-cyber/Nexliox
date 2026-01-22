export interface ConfigSchema {
  env: string;
  port: number;
  databaseUrl: string;
  redisUrl: string;
  kafkaBrokers: string[];
  jwtSecret: string;
  logLevel: string;
}

export class ConfigLoader {
  private static instance: ConfigLoader;
  private config: ConfigSchema;

  private constructor() {
    this.config = this.loadConfig();
  }

  public static getInstance(): ConfigLoader {
    if (!ConfigLoader.instance) {
      ConfigLoader.instance = new ConfigLoader();
    }
    return ConfigLoader.instance;
  }

  private loadConfig(): ConfigSchema {
    return {
      env: process.env.NEXLIOX_ENV || 'development',
      port: parseInt(process.env.NEXLIOX_PORT || '3000', 10),
      databaseUrl: process.env.NEXLIOX_DATABASE_URL || 'postgresql://localhost:5432/nexliox',
      redisUrl: process.env.NEXLIOX_REDIS_URL || 'redis://localhost:6379',
      kafkaBrokers: (process.env.NEXLIOX_KAFKA_BROKERS || 'localhost:9092').split(','),
      jwtSecret: process.env.NEXLIOX_JWT_SECRET || 'nexliox-secret-key',
      logLevel: process.env.NEXLIOX_LOG_LEVEL || 'info',
    };
  }

  public get(): ConfigSchema {
    return this.config;
  }

  public getEnv(): string {
    return this.config.env;
  }

  public getPort(): number {
    return this.config.port;
  }

  public getDatabaseUrl(): string {
    return this.config.databaseUrl;
  }

  public getRedisUrl(): string {
    return this.config.redisUrl;
  }

  public getKafkaBrokers(): string[] {
    return this.config.kafkaBrokers;
  }

  public getJwtSecret(): string {
    return this.config.jwtSecret;
  }

  public getLogLevel(): string {
    return this.config.logLevel;
  }
}

export const config = ConfigLoader.getInstance();