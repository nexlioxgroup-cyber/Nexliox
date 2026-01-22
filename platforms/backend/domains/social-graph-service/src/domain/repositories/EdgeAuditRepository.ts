import { EdgeAudit } from '../models/EdgeAudit';

/**
 * Repository interface for edge audit operations in the social graph.
 * Provides methods for creating, reading, and deleting edge audit logs.
 */
export interface EdgeAuditRepository {
  /**
   * Create a new edge audit log entry.
   * @param audit - The audit data to create (excluding id and createdAt)
   * @returns The created audit entry
   */
  create(audit: Omit<EdgeAudit, 'id' | 'createdAt'>): Promise<EdgeAudit>;
  
  /**
   * Find edge audit entries by user ID.
   * @param userId - The ID of the user
   * @param limit - The maximum number of audit entries to return
   * @param offset - The offset for pagination
   * @returns Array of audit entries
   */
  findByUserId(userId: string, limit: number, offset: number): Promise<EdgeAudit[]>;
  
  /**
   * Find edge audit entries by action type.
   * @param action - The action type to filter by
   * @param limit - The maximum number of audit entries to return
   * @param offset - The offset for pagination
   * @returns Array of audit entries
   */
  findByAction(action: string, limit: number, offset: number): Promise<EdgeAudit[]>;
  
  /**
   * Delete edge audit entries older than the specified date.
   * @param date - The date to delete entries older than
   * @returns The number of deleted entries
   */
  deleteOlderThan(date: Date): Promise<number>;
}