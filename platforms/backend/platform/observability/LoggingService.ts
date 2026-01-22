import winston from 'winston';
import LokiTransport from 'winston-loki';

export interface LogEntry {
  level: 'error' | 'warn' | 'info' | 'debug';
  message: string;
  service: string;
  timestamp?: Date;
  metadata?: Record<string, any>;
}

export class LoggingService {
  private logger: winston.Logger;
  private serviceName: string;

  constructor(serviceName: string) {
    this.serviceName = serviceName;

    // Create Winston logger with transports
    const transports: any[] = [
      new winston.transports.Console({
        format: winston.format.combine(
          winston.format.timestamp(),
          winston.format.errors({ stack: true }),
          winston.format.printf(({ timestamp, level, message, stack, ...meta }) => {
            const logEntry = {
              timestamp,
              service: this.serviceName,
              level,
              message,
              stack,
              ...meta
            };
            return JSON.stringify(logEntry);
          })
        )
      })
    ];

    // Add Loki transport if configured
    if (process.env.LOKI_HOST) {
      transports.push(new LokiTransport({
        host: process.env.LOKI_HOST,
        labels: { service: this.serviceName },
        json: true,
        format: winston.format.combine(
          winston.format.timestamp(),
          winston.format.errors({ stack: true }),
          winston.format.printf(({ timestamp, level, message, stack, ...meta }) => {
            return JSON.stringify({
              timestamp,
              service: this.serviceName,
              level,
              message,
              stack,
              ...meta
            });
          })
        )
      }));
    }

    this.logger = winston.createLogger({
      level: process.env.LOG_LEVEL || 'info',
      transports
    });
  }

  /**
   * Log an error message
   */
  error(message: string, metadata?: Record<string, any>): void {
    this.logger.error(message, { ...metadata, service: this.serviceName });
  }

  /**
   * Log a warning message
   */
  warn(message: string, metadata?: Record<string, any>): void {
    this.logger.warn(message, { ...metadata, service: this.serviceName });
  }

  /**
   * Log an info message
   */
  info(message: string, metadata?: Record<string, any>): void {
    this.logger.info(message, { ...metadata, service: this.serviceName });
  }

  /**
   * Log a debug message
   */
  debug(message: string, metadata?: Record<string, any>): void {
    this.logger.debug(message, { ...metadata, service: this.serviceName });
  }

  /**
   * Log an entry with a specific level
   */
  log(entry: LogEntry): void {
    this.logger.log({
      level: entry.level,
      message: entry.message,
      timestamp: entry.timestamp,
      ...entry.metadata
    });
  }

  /**
   * Create a child logger with additional metadata
   */
  child(metadata: Record<string, any>): LoggingService {
    const childLogger = new LoggingService(this.serviceName);
    childLogger.logger = this.logger.child(metadata);
    return childLogger;
  }
}