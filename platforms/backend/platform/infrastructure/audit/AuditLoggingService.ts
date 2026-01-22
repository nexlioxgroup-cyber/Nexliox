import { AuditLog, AuditLogEntity } from './AuditLog';
import { AuditLogRepository } from './AuditLogRepository';

export interface AuditLoggingServiceInterface {
  logAction(
    action: string,
    resourceType: string,
    service: string,
    userId?: string,
    resourceId?: string,
    details?: any,
    ipAddress?: string,
    userAgent?: string,
    severity?: 'info' | 'warn' | 'error'
  ): Promise<void>;
  
  getAuditLogsByUserId(userId: string): Promise<AuditLog[]>;
  getAuditLogsByAction(action: string): Promise<AuditLog[]>;
  getAuditLogsByResourceType(resourceType: string): Promise<AuditLog[]>;
  getAuditLogsByService(service: string): Promise<AuditLog[]>;
  getAuditLogsBySeverity(severity: 'info' | 'warn' | 'error'): Promise<AuditLog[]>;
  getAuditLogsByDateRange(startDate: Date, endDate: Date): Promise<AuditLog[]>;
  cleanupOldLogs(retentionDays: number): Promise<number>;
}

export class AuditLoggingService implements AuditLoggingServiceInterface {
  private repository: AuditLogRepository;

  constructor(repository: AuditLogRepository) {
    this.repository = repository;
  }

  async logAction(
    action: string,
    resourceType: string,
    service: string,
    userId?: string,
    resourceId?: string,
    details?: any,
    ipAddress?: string,
    userAgent?: string,
    severity: 'info' | 'warn' | 'error' = 'info'
  ): Promise<void> {
    try {
      const auditLog = AuditLogEntity.create(
        action,
        resourceType,
        service,
        severity,
        userId,
        resourceId,
        details,
        ipAddress,
        userAgent
      );
      
      await this.repository.save(auditLog);
      
      // Log to console for immediate visibility in development
      console.log(`[AUDIT] ${service} - ${action} - ${resourceType} - User: ${userId || 'N/A'}`);
    } catch (error) {
      console.error('Failed to log audit action', error);
      // Don't throw error as audit logging failure shouldn't break the main flow
    }
  }

  async getAuditLogsByUserId(userId: string): Promise<AuditLog[]> {
    try {
      return await this.repository.findByUserId(userId);
    } catch (error) {
      console.error('Failed to retrieve audit logs by user ID', error);
      throw error;
    }
  }

  async getAuditLogsByAction(action: string): Promise<AuditLog[]> {
    try {
      return await this.repository.findByAction(action);
    } catch (error) {
      console.error('Failed to retrieve audit logs by action', error);
      throw error;
    }
  }

  async getAuditLogsByResourceType(resourceType: string): Promise<AuditLog[]> {
    try {
      return await this.repository.findByResourceType(resourceType);
    } catch (error) {
      console.error('Failed to retrieve audit logs by resource type', error);
      throw error;
    }
  }

  async getAuditLogsByService(service: string): Promise<AuditLog[]> {
    try {
      return await this.repository.findByService(service);
    } catch (error) {
      console.error('Failed to retrieve audit logs by service', error);
      throw error;
    }
  }

  async getAuditLogsBySeverity(severity: 'info' | 'warn' | 'error'): Promise<AuditLog[]> {
    try {
      return await this.repository.findBySeverity(severity);
    } catch (error) {
      console.error('Failed to retrieve audit logs by severity', error);
      throw error;
    }
  }

  async getAuditLogsByDateRange(startDate: Date, endDate: Date): Promise<AuditLog[]> {
    try {
      return await this.repository.findByDateRange(startDate, endDate);
    } catch (error) {
      console.error('Failed to retrieve audit logs by date range', error);
      throw error;
    }
  }

  async cleanupOldLogs(retentionDays: number): Promise<number> {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - retentionDays);
      
      const deletedCount = await this.repository.deleteOlderThan(cutoffDate);
      
      console.log(`Cleaned up ${deletedCount} audit logs older than ${retentionDays} days`);
      return deletedCount;
    } catch (error) {
      console.error('Failed to cleanup audit logs', error);
      throw error;
    }
  }
}