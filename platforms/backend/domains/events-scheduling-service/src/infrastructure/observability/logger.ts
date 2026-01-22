// Simple console logger implementation to replace missing @nexliox/logger dependency
const logger = {
  info: (message: string, meta?: any) => {
    console.log(`[INFO] ${message}`, meta ? meta : '');
  },
  error: (message: string, meta?: any) => {
    console.error(`[ERROR] ${message}`, meta ? meta : '');
  },
  warn: (message: string, meta?: any) => {
    console.warn(`[WARN] ${message}`, meta ? meta : '');
  }
};

// Custom logging functions for different scenarios
export const logEvent = (event: string, data?: any) => {
  logger.info(`Event: ${event}`, { data });
};

export const logError = (error: Error, context?: string, data?: any) => {
  logger.error(`Error in ${context || 'unknown context'}: ${error.message}`, { 
    error: error.stack,
    data 
  });
};

export const logSecurityEvent = (event: string, data?: any) => {
  logger.warn(`Security Event: ${event}`, { data });
};

export const logPerformance = (operation: string, duration: number, data?: any) => {
  logger.info(`Performance: ${operation} took ${duration}ms`, { duration, data });
};

export default logger;