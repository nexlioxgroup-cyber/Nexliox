import { AuditLog } from './AuditLog';

export interface AuditLogRepository {
  save(log: AuditLog): Promise<void>;
  findById(id: string): Promise<AuditLog | null>;
  findByUserId(userId: string): Promise<AuditLog[]>;
  findByAction(action: string): Promise<AuditLog[]>;
  findByResourceType(resourceType: string): Promise<AuditLog[]>;
  findByService(service: string): Promise<AuditLog[]>;
  findBySeverity(severity: 'info' | 'warn' | 'error'): Promise<AuditLog[]>;
  findByDateRange(startDate: Date, endDate: Date): Promise<AuditLog[]>;
  deleteById(id: string): Promise<void>;
  deleteOlderThan(date: Date): Promise<number>;
  deleteByService(service: string): Promise<number>;
}