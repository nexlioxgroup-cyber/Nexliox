import pino from 'pino';

const logLevel = process.env.NEXLIOX_KNOWLEDGE_QA_LOG_LEVEL || 'info';
const logFormat = process.env.NEXLIOX_KNOWLEDGE_QA_LOG_FORMAT || 'json';

export const logger = pino({
  level: logLevel,
  transport: logFormat === 'pretty' ? {
    target: 'pino-pretty',
    options: {
      colorize: true,
      translateTime: 'SYS:standard',
      ignore: 'pid,hostname'
    }
  } : undefined,
  serializers: {
    req: pino.stdSerializers.req,
    res: pino.stdSerializers.res,
    err: pino.stdSerializers.err
  }
});

// Create a separate audit logger with a specific format for audit trails
export const auditLogger = pino({
  level: 'info',
  transport: logFormat === 'pretty' ? {
    target: 'pino-pretty',
    options: {
      colorize: true,
      translateTime: 'SYS:standard',
      ignore: 'pid,hostname',
      messageFormat: '[AUDIT] {msg}'
    }
  } : undefined,
  serializers: {
    req: pino.stdSerializers.req,
    res: pino.stdSerializers.res,
    err: pino.stdSerializers.err
  }
});

// Audit log helper function
export interface AuditLogEntry {
  userId?: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  ipAddress?: string;
  userAgent?: string;
  statusCode?: number;
  details?: Record<string, any>;
}

export function logAudit(entry: AuditLogEntry): void {
  auditLogger.info({
    audit: true,
    userId: entry.userId,
    action: entry.action,
    resourceType: entry.resourceType,
    resourceId: entry.resourceId,
    ipAddress: entry.ipAddress,
    userAgent: entry.userAgent,
    statusCode: entry.statusCode,
    details: entry.details,
    timestamp: new Date().toISOString()
  }, `User ${entry.userId || 'anonymous'} performed ${entry.action} on ${entry.resourceType}${entry.resourceId ? ` ${entry.resourceId}` : ''}`);
}