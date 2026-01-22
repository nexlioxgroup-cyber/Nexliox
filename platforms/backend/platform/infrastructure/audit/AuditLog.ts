export interface AuditLog {
  id: string;
  userId?: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  details?: any;
  ipAddress?: string;
  userAgent?: string;
  service: string;
  severity: 'info' | 'warn' | 'error';
  createdAt: Date;
}

export class AuditLogEntity implements AuditLog {
  id: string;
  userId?: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  details?: any;
  ipAddress?: string;
  userAgent?: string;
  service: string;
  severity: 'info' | 'warn' | 'error';
  createdAt: Date;

  constructor(
    id: string,
    userId: string | undefined,
    action: string,
    resourceType: string,
    service: string,
    severity: 'info' | 'warn' | 'error',
    resourceId: string | undefined,
    details: any | undefined,
    ipAddress: string | undefined,
    userAgent: string | undefined,
    createdAt: Date
  ) {
    this.id = id;
    this.userId = userId;
    this.action = action;
    this.resourceType = resourceType;
    this.service = service;
    this.severity = severity;
    this.resourceId = resourceId;
    this.details = details;
    this.ipAddress = ipAddress;
    this.userAgent = userAgent;
    this.createdAt = createdAt;
  }

  static create(
    action: string,
    resourceType: string,
    service: string,
    severity: 'info' | 'warn' | 'error' = 'info',
    userId?: string,
    resourceId?: string,
    details?: any,
    ipAddress?: string,
    userAgent?: string
  ): AuditLogEntity {
    const now = new Date();
    return new AuditLogEntity(
      this.generateId(),
      userId,
      action,
      resourceType,
      service,
      severity,
      resourceId,
      details,
      ipAddress,
      userAgent,
      now
    );
  }

  private static generateId(): string {
    return `aud_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}