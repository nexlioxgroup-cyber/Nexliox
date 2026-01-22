// Mock logging service
export class LoggingService {
  static info(message: string, meta?: Record<string, any>): void {
    console.log(`INFO: ${message}`, meta);
  }

  static error(message: string, meta?: Record<string, any>): void {
    console.error(`ERROR: ${message}`, meta);
  }

  static warn(message: string, meta?: Record<string, any>): void {
    console.warn(`WARN: ${message}`, meta);
  }

  static debug(message: string, meta?: Record<string, any>): void {
    console.debug(`DEBUG: ${message}`, meta);
  }
}