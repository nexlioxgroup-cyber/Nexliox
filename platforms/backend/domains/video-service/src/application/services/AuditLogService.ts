import { AuditLog } from '../../domain/models/AuditLog';
import { AuditLogRepository } from '../../domain/repositories/AuditLogRepository';

export interface AuditLogService {
  logAction(
    userId: string | undefined,
    action: string,
    resourceType: string,
    resourceId?: string,
    details?: Record<string, any>,
    ipAddress?: string,
    userAgent?: string
  ): Promise<AuditLog>;
  
  getAuditLogById(id: string): Promise<AuditLog | null>;
  getAuditLogsByUserId(userId: string, limit: number, offset: number): Promise<AuditLog[]>;
  getAuditLogsByAction(action: string, limit: number, offset: number): Promise<AuditLog[]>;
  getAuditLogsByResourceType(resourceType: string, limit: number, offset: number): Promise<AuditLog[]>;
  getAuditLogsByDateRange(startDate: Date, endDate: Date, limit: number, offset: number): Promise<AuditLog[]>;
  
  enforceAuditLogRetention(retentionPeriodDays: number): Promise<number>;
}

export class AuditLogServiceImpl implements AuditLogService {
  constructor(private auditLogRepository: AuditLogRepository) {}

  async logAction(
    userId: string | undefined,
    action: string,
    resourceType: string,
    resourceId?: string,
    details?: Record<string, any>,
    ipAddress?: string,
    userAgent?: string
  ): Promise<AuditLog> {
    const auditLog: AuditLog = {
      id: `audit_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId,
      action,
      resourceType,
      resourceId,
      details,
      ipAddress,
      userAgent,
      createdAt: new Date()
    };

    return await this.auditLogRepository.create(auditLog);
  }

  async getAuditLogById(id: string): Promise<AuditLog | null> {
    return await this.auditLogRepository.findById(id);
  }

  async getAuditLogsByUserId(userId: string, limit: number, offset: number): Promise<AuditLog[]> {
    return await this.auditLogRepository.findByUserId(userId, limit, offset);
  }

  async getAuditLogsByAction(action: string, limit: number, offset: number): Promise<AuditLog[]> {
    return await this.auditLogRepository.findByAction(action, limit, offset);
  }

  async getAuditLogsByResourceType(resourceType: string, limit: number, offset: number): Promise<AuditLog[]> {
    return await this.auditLogRepository.findByResourceType(resourceType, limit, offset);
  }

  async getAuditLogsByDateRange(startDate: Date, endDate: Date, limit: number, offset: number): Promise<AuditLog[]> {
    return await this.auditLogRepository.findByDateRange(startDate, endDate, limit, offset);
  }

  async enforceAuditLogRetention(retentionPeriodDays: number): Promise<number> {
    try {
      // Calculate cutoff date
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - retentionPeriodDays);
      
      // Delete audit logs older than cutoff date
      const deletedCount = await this.auditLogRepository.deleteOlderThan(cutoffDate);
      
      console.log(`Enforced audit log retention: deleted ${deletedCount} records older than ${retentionPeriodDays} days`);
      return deletedCount;
    } catch (error) {
      console.error('Failed to enforce audit log retention', error);
      throw error;
    }
  }
}