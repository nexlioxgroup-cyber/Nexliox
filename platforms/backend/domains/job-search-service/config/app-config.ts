import { SecretsResolver } from './secrets';

export interface AppConfig {
  server: {
    port: number;
    host: string;
    corsOrigin: string | string[];
  };
  database: {
    url: string;
  };
  redis: {
    url: string;
  };
  jwt: {
    secret: string;
    expiresIn: string;
    refreshExpiresIn: string;
  };
  logging: {
    level: string;
    file: string;
  };
}

export class ConfigManager {
  private static instance: ConfigManager;
  private config: AppConfig;

  private constructor() {
    // Initialize with default config, will be updated asynchronously
    this.config = this.getDefaultConfig();
    this.loadConfig();
  }

  public static getInstance(): ConfigManager {
    if (!ConfigManager.instance) {
      ConfigManager.instance = new ConfigManager();
    }
    return ConfigManager.instance;
  }

  private getDefaultConfig(): AppConfig {
    return {
      server: {
        port: parseInt(process.env.NEXLIOX_JOB_SEARCH_PORT || '3000', 10),
        host: process.env.NEXLIOX_JOB_SEARCH_HOST || 'localhost',
        corsOrigin: process.env.NEXLIOX_JOB_SEARCH_CORS_ORIGIN?.split(',') || '*',
      },
      database: {
        url: '',
      },
      redis: {
        url: '',
      },
      jwt: {
        secret: process.env.NEXLIOX_JOB_SEARCH_JWT_SECRET || 'nexliox-job-search-secret',
        expiresIn: process.env.NEXLIOX_JOB_SEARCH_JWT_EXPIRES_IN || '15m',
        refreshExpiresIn: process.env.NEXLIOX_JOB_SEARCH_REFRESH_TOKEN_EXPIRES_IN || '7d',
      },
      logging: {
        level: process.env.NEXLIOX_JOB_SEARCH_LOG_LEVEL || 'info',
        file: process.env.NEXLIOX_JOB_SEARCH_LOG_FILE || '/var/log/nexliox/job-search.log',
      },
    };
  }

  private async loadConfig(): Promise<void> {
    try {
      const secrets = await SecretsResolver.resolve();
      
      this.config = {
        server: {
          port: parseInt(process.env.NEXLIOX_JOB_SEARCH_PORT || '3000', 10),
          host: process.env.NEXLIOX_JOB_SEARCH_HOST || 'localhost',
          corsOrigin: process.env.NEXLIOX_JOB_SEARCH_CORS_ORIGIN?.split(',') || '*',
        },
        database: {
          url: secrets.databaseUrl,
        },
        redis: {
          url: secrets.redisUrl,
        },
        jwt: {
          secret: secrets.jwtSecret,
          expiresIn: process.env.NEXLIOX_JOB_SEARCH_JWT_EXPIRES_IN || '15m',
          refreshExpiresIn: process.env.NEXLIOX_JOB_SEARCH_REFRESH_TOKEN_EXPIRES_IN || '7d',
        },
        logging: {
          level: process.env.NEXLIOX_JOB_SEARCH_LOG_LEVEL || 'info',
          file: process.env.NEXLIOX_JOB_SEARCH_LOG_FILE || '/var/log/nexliox/job-search.log',
        },
      };
    } catch (error) {
      console.error('Failed to load configuration from secrets:', error);
      // Keep the default config
    }
  }

  public getConfig(): AppConfig {
    return this.config;
  }
}