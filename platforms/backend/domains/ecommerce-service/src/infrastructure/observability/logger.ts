import { createLogger, format, transports, Logger } from 'winston';
import { AppConfig } from '../../../config/app-config';

/**
 * Structured Logger for E-Commerce Service
 */

const { combine, timestamp, printf, errors, json } = format;

// Custom format for structured logging
const logFormat = printf((info: any) => {
  const { level, message, timestamp, ...metadata } = info;
  return JSON.stringify({
    timestamp,
    level,
    message,
    service: 'ecommerce-service',
    ...metadata
  });
});

// Create the logger
export const logger: Logger = createLogger({
  level: 'info',
  format: combine(
    timestamp(),
    errors({ stack: true }),
    json()
  ),
  transports: [
    new transports.Console({
      format: combine(
        timestamp(),
        logFormat
      )
    })
  ]
});

// Set log level based on environment (lazy initialization to avoid circular dependency)
let configInitialized = false;
function initializeConfigIfNeeded() {
  if (!configInitialized) {
    try {
      const config = AppConfig.getInstance();
      if (config.isDevelopment()) {
        logger.level = 'debug';
      } else if (config.isTest()) {
        logger.level = 'warn';
      }
      configInitialized = true;
    } catch (error: any) {
      // If config initialization fails, we'll try again later
      // This can happen during startup when env vars aren't loaded yet
      console.warn('Logger config initialization deferred:', error.message);
    }
  }
}

// Initialize config immediately if possible
initializeConfigIfNeeded();

/**
 * Log an info message with structured data
 */
export function logInfo(message: string, data?: any) {
  initializeConfigIfNeeded();
  logger.info(message, data);
}

/**
 * Log a warning message with structured data
 */
export function logWarn(message: string, data?: any) {
  initializeConfigIfNeeded();
  logger.warn(message, data);
}

/**
 * Log an error message with structured data
 */
export function logError(message: string, error?: Error, data?: any) {
  initializeConfigIfNeeded();
  logger.error(message, { error: error?.message, stack: error?.stack, ...data });
}

/**
 * Log a debug message with structured data
 */
export function logDebug(message: string, data?: any) {
  initializeConfigIfNeeded();
  logger.debug(message, data);
}