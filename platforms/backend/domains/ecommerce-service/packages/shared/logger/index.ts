// Mock logger implementation to satisfy dependency requirements

export interface LoggerConfig {
  level?: string;
  format?: 'json' | 'simple';
  transports?: any[];
}

export class Logger {
  private static instance: Logger;
  private config: LoggerConfig;

  private constructor(config?: LoggerConfig) {
    this.config = {
      level: config?.level || 'info',
      format: config?.format || 'simple',
      transports: config?.transports || []
    };
  }

  public static getInstance(config?: LoggerConfig): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger(config);
    }
    return Logger.instance;
  }

  public info(message: string, meta?: any): void {
    console.log(`[INFO] ${message}`, meta || '');
  }

  public error(message: string, meta?: any): void {
    console.error(`[ERROR] ${message}`, meta || '');
  }

  public warn(message: string, meta?: any): void {
    console.warn(`[WARN] ${message}`, meta || '');
  }

  public debug(message: string, meta?: any): void {
    if (this.config.level === 'debug') {
      console.log(`[DEBUG] ${message}`, meta || '');
    }
  }

  public child(context: Record<string, any>): Logger {
    // Return the same instance for simplicity
    return this;
  }
}

// Export a default logger instance
export const logger = Logger.getInstance();