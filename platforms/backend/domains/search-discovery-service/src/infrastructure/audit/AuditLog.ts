export interface AuditLog {
  id: string;
  timestamp: Date;
  userId?: string;
  tenantId?: string;
  service: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  ipAddress?: string;
  userAgent?: string;
  metadata?: Record<string, any>;
  severity: 'INFO' | 'WARN' | 'ERROR';
}

export interface AuditLogFilter {
  userId?: string;
  action?: string;
  resourceType?: string;
  service?: string;
  startDate?: Date;
  endDate?: Date;
  limit?: number;
  offset?: number;
}