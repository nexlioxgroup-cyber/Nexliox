// Mock winston implementation when module is not available
let winston: any;
try {
  winston = require('winston');
} catch (e) {
  console.warn('Winston logging library not available, using console instead');
  winston = {
    format: {
      combine: (...args: any[]) => args,
      timestamp: () => {},
      errors: () => {},
      json: () => {},
      colorize: () => {},
      simple: () => {}
    },
    transports: {
      File: class {},
      Console: class {}
    },
    createLogger: () => ({
      info: console.info,
      error: console.error,
      warn: console.warn,
      debug: console.debug
    })
  };
}

import * as path from 'path';

// Create logs directory if it doesn't exist
const logsDir = path.join(process.cwd(), 'logs');

// Create the logger
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'video-service' },
  transports: [
    // Write all logs with level `info` and below to `combined.log`
    new (winston.transports.File as any)({ 
      filename: path.join(logsDir, 'combined.log'),
      level: 'info',
      maxsize: 10485760, // 10MB
      maxFiles: 5
    }),
    // Write all logs with level `error` and below to `error.log`
    new (winston.transports.File as any)({ 
      filename: path.join(logsDir, 'error.log'),
      level: 'error',
      maxsize: 10485760, // 10MB
      maxFiles: 5
    }),
    // Write to console
    new (winston.transports.Console as any)({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    })
  ],
});

export class Logger {
  static info(message: string, meta?: any) {
    logger.info(message, meta);
  }
  
  static error(message: string, error?: Error, meta?: any) {
    logger.error(message, { error, ...meta });
  }
  
  static warn(message: string, meta?: any) {
    logger.warn(message, meta);
  }
  
  static debug(message: string, meta?: any) {
    logger.debug(message, meta);
  }
  
  static logException(error: Error, context?: string, meta?: any) {
    logger.error(`Exception occurred in ${context || 'unknown context'}`, { 
      error, 
      stack: error.stack, 
      ...meta 
    });
  }
}