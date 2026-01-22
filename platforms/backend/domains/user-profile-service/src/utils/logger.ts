import { config } from '../config';

// Basic logger implementation
interface Logger {
  info: (message: string, meta?: any) => void;
  error: (message: string, meta?: any) => void;
  warn: (message: string, meta?: any) => void;
  debug: (message: string, meta?: any) => void;
}

// Create a basic logger instance
export const logger: Logger = {
  info: (message: string, meta?: any) => {
    if (['info', 'debug', 'warn', 'error'].includes(config.LOG_LEVEL)) {
      console.log(`[INFO] ${new Date().toISOString()} - ${message}`, meta || {});
    }
  },
  error: (message: string, meta?: any) => {
    console.error(`[ERROR] ${new Date().toISOString()} - ${message}`, meta || {});
  },
  warn: (message: string, meta?: any) => {
    if (['warn', 'error'].includes(config.LOG_LEVEL)) {
      console.warn(`[WARN] ${new Date().toISOString()} - ${message}`, meta || {});
    }
  },
  debug: (message: string, meta?: any) => {
    if (config.LOG_LEVEL === 'debug') {
      console.debug(`[DEBUG] ${new Date().toISOString()} - ${message}`, meta || {});
    }
  },
};

// Create a custom logger function for audit logs
export const auditLog = (message: string, meta?: any) => {
  console.log(`[AUDIT] ${new Date().toISOString()} - ${message}`, meta || {});
};

// Create a custom logger function for security logs
export const securityLog = (message: string, meta?: any) => {
  console.log(`[SECURITY] ${new Date().toISOString()} - ${message}`, meta || {});
};