import winston from 'winston';
import { config } from '../config';

// Create a Winston logger instance
export const logger = winston.createLogger({
  level: config.LOG_LEVEL,
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'user-settings-privacy-service' },
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      ),
    }),
  ],
});

// Type definition for the logger
export type Logger = winston.Logger;

// Export a function to create child loggers with additional metadata
export const createChildLogger = (metadata: Record<string, unknown>): Logger => {
  return logger.child(metadata);
};