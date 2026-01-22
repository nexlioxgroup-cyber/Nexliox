/**
 * Logging configuration
 */
export interface LoggingConfig {
  level: 'error' | 'warn' | 'info' | 'debug';
  format: 'json' | 'simple';
  transports: string[];
}

/**
 * Get logging configuration
 * @returns Logging configuration
 */
export function getLoggingConfig(): LoggingConfig {
  return {
    level: (process.env.LOG_LEVEL as 'error' | 'warn' | 'info' | 'debug') || 'info',
    format: (process.env.LOG_FORMAT as 'json' | 'simple') || 'json',
    transports: process.env.LOG_TRANSPORTS ? process.env.LOG_TRANSPORTS.split(',') : ['console']
  };
}

/**
 * Winston logger configuration
 */
export const winstonConfig = {
  levels: {
    error: 0,
    warn: 1,
    info: 2,
    debug: 3
  },
  colors: {
    error: 'red',
    warn: 'yellow',
    info: 'green',
    debug: 'blue'
  }
};