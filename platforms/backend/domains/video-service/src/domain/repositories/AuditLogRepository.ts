import { AuditLog } from '../models/AuditLog';

export interface AuditLogRepository {
  create(auditLog: AuditLog): Promise<AuditLog>;
  findById(id: string): Promise<AuditLog | null>;
  findByUserId(userId: string, limit: number, offset: number): Promise<AuditLog[]>;
  findByAction(action: string, limit: number, offset: number): Promise<AuditLog[]>;
  findByResourceType(resourceType: string, limit: number, offset: number): Promise<AuditLog[]>;
  findByDateRange(startDate: Date, endDate: Date, limit: number, offset: number): Promise<AuditLog[]>;
  deleteOlderThan(cutoffDate: Date): Promise<number>;
  count(): Promise<number>;
}