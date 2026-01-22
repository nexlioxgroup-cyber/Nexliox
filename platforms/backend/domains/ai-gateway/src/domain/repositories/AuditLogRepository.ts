import { AuditLog } from "../models/AuditLog";

export interface AuditLogRepository {
  save(log: AuditLog): Promise<void>;
  findById(id: string): Promise<AuditLog | null>;
  findByUserId(userId: string): Promise<AuditLog[]>;
  findByAction(action: string): Promise<AuditLog[]>;
  findByResourceType(resourceType: string): Promise<AuditLog[]>;
  deleteById(id: string): Promise<void>;
  deleteOlderThan(date: Date): Promise<number>;
}
