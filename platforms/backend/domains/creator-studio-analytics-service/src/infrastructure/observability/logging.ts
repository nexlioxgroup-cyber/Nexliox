// Logging module for observability

// In a real implementation, this would use a structured logging library
// For now, we'll create a placeholder implementation

export enum LogLevel {
  ERROR = "error",
  WARN = "warn",
  INFO = "info",
  DEBUG = "debug",
}

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  traceId?: string;
  spanId?: string;
  service: string;
  version: string;
  [key: string]: any; // Additional context fields
}

export class Logger {
  private service: string;
  private version: string;
  private logLevel: LogLevel;

  constructor(
    service: string,
    version: string,
    logLevel: LogLevel = LogLevel.INFO,
  ) {
    this.service = service;
    this.version = version;
    this.logLevel = logLevel;
  }

  error(message: string, context: Record<string, any> = {}): void {
    this.log(LogLevel.ERROR, message, context);
  }

  warn(message: string, context: Record<string, any> = {}): void {
    this.log(LogLevel.WARN, message, context);
  }

  info(message: string, context: Record<string, any> = {}): void {
    this.log(LogLevel.INFO, message, context);
  }

  debug(message: string, context: Record<string, any> = {}): void {
    this.log(LogLevel.DEBUG, message, context);
  }

  private log(
    level: LogLevel,
    message: string,
    context: Record<string, any>,
  ): void {
    // Check if we should log based on log level
    if (!this.shouldLog(level)) {
      return;
    }

    const logEntry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      service: this.service,
      version: this.version,
      ...context,
    };

    // In a real implementation, this would send logs to a logging system
    // For now, we'll just create the log entry
  }

  private shouldLog(level: LogLevel): boolean {
    const levels = [
      LogLevel.ERROR,
      LogLevel.WARN,
      LogLevel.INFO,
      LogLevel.DEBUG,
    ];
    const currentLevelIndex = levels.indexOf(this.logLevel);
    const messageLevelIndex = levels.indexOf(level);

    return messageLevelIndex <= currentLevelIndex;
  }
}
