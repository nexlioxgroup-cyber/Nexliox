import pino from "pino";

// Create a simple logger instance without transport
const logger = pino({
  level: "info",
});

// Structured logging utility
export class StructuredLogger {
  static info(message: string, fields: Record<string, any> = {}) {
    logger.info({ ...fields, message });
  }

  static error(message: string, fields: Record<string, any> = {}) {
    logger.error({ ...fields, message });
  }

  static warn(message: string, fields: Record<string, any> = {}) {
    logger.warn({ ...fields, message });
  }

  static debug(message: string, fields: Record<string, any> = {}) {
    logger.debug({ ...fields, message });
  }
}
