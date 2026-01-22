import logger from '@nexliox/logger';

// Enhanced logger with structured logging capabilities
export const structuredLogger = {
  info: (message: string, meta?: any) => {
    logger.info(message, { 
      service: 'story-status-service', 
      version: '1.0.0', 
      timestamp: new Date().toISOString(),
      correlationId: Math.random().toString(36).substr(2, 9),
      ...meta 
    });
  },
  
  error: (message: string, meta?: any) => {
    logger.error(message, { 
      service: 'story-status-service', 
      version: '1.0.0', 
      timestamp: new Date().toISOString(),
      correlationId: Math.random().toString(36).substr(2, 9),
      ...meta 
    });
  },
  
  warn: (message: string, meta?: any) => {
    logger.warn(message, { 
      service: 'story-status-service', 
      version: '1.0.0', 
      timestamp: new Date().toISOString(),
      correlationId: Math.random().toString(36).substr(2, 9),
      ...meta 
    });
  },
  
  debug: (message: string, meta?: any) => {
    logger.debug(message, { 
      service: 'story-status-service', 
      version: '1.0.0', 
      timestamp: new Date().toISOString(),
      correlationId: Math.random().toString(36).substr(2, 9),
      ...meta 
    });
  }
};

// Utility functions for structured logging
export const logWithCorrelationId = (correlationId: string, level: string, message: string, meta?: any) => {
  const logData = {
    correlationId,
    message,
    ...meta
  };
  structuredLogger[level as keyof typeof structuredLogger](message, logData);
};

export const logUserAction = (userId: string, action: string, details?: any) => {
  structuredLogger.info('User action', {
    userId,
    action,
    ...details
  });
};

export const logSecurityEvent = (eventType: string, severity: 'info' | 'warn' | 'error', details?: any) => {
  structuredLogger[severity](`Security event: ${eventType}`, {
    eventType,
    severity,
    ...details
  });
};

export const logPerformance = (operation: string, duration: number, details?: any) => {
  structuredLogger.info('Performance metric', {
    operation,
    durationMs: duration,
    ...details
  });
};

export const logError = (error: Error, context?: string, meta?: any) => {
  structuredLogger.error('Application error', {
    error: error.message,
    stack: error.stack,
    context,
    ...meta
  });
};

export default structuredLogger;