import { AuditLog, AuditLogFilter } from './AuditLog';
import { AuditRepository } from './AuditRepository';
import { Pool } from 'pg';

export class AuditService {
  private auditRepository: AuditRepository;
  private retentionDays: number;

  constructor(pool: Pool, retentionDays: number = 90) {
    this.auditRepository = new AuditRepository(pool);
    this.retentionDays = retentionDays;
  }

  /**
   * Log an audit event
   * @param auditLog The audit log entry to record
   */
  async log(auditLog: Omit<AuditLog, 'id' | 'timestamp' | 'service'>): Promise<AuditLog> {
    const fullAuditLog = {
      ...auditLog,
      service: 'search-discovery',
      timestamp: new Date()
    };
    
    return await this.auditRepository.save(fullAuditLog);
  }

  /**
   * Find audit logs based on filter criteria
   * @param filter Filter criteria
   * @returns Array of audit logs
   */
  async findLogs(filter: AuditLogFilter): Promise<AuditLog[]> {
    return await this.auditRepository.find(filter);
  }

  /**
   * Clean up old audit logs based on retention policy
   * @returns Number of deleted records
   */
  async cleanupOldLogs(): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - this.retentionDays);
    
    console.log(`Cleaning up audit logs older than ${cutoffDate.toISOString()}`);
    const deletedCount = await this.auditRepository.deleteOlderThan(cutoffDate);
    console.log(`Deleted ${deletedCount} old audit logs`);
    
    return deletedCount;
  }

  /**
   * Get total count of audit logs
   * @returns Total count of audit logs
   */
  async getLogCount(): Promise<number> {
    return await this.auditRepository.getCount();
  }

  /**
   * Log a search query
   * @param userId User ID (optional)
   * @param query Search query
   * @param filters Applied filters
   * @param resultsCount Number of results
   * @param latency Query latency in ms
   */
  async logSearchQuery(
    userId: string | undefined,
    query: string,
    filters: Record<string, any>,
    resultsCount: number,
    latency: number
  ): Promise<AuditLog> {
    return await this.log({
      userId,
      action: 'SEARCH_QUERY',
      resourceType: 'search',
      metadata: {
        query,
        filters,
        resultsCount,
        latency
      },
      severity: 'INFO'
    });
  }

  /**
   * Log an indexing operation
   * @param userId User ID (optional)
   * @param contentType Type of content being indexed
   * @param contentId ID of content being indexed
   * @param operation Type of operation (create, update, delete)
   */
  async logIndexingOperation(
    userId: string | undefined,
    contentType: string,
    contentId: string,
    operation: string
  ): Promise<AuditLog> {
    return await this.log({
      userId,
      action: `INDEX_${operation.toUpperCase()}`,
      resourceType: contentType,
      resourceId: contentId,
      metadata: {
        operation
      },
      severity: 'INFO'
    });
  }

  /**
   * Log a DSR (Data Subject Request) operation
   * @param userId User ID requesting the operation
   * @param operation Type of DSR operation (export, delete, anonymize)
   * @param contentId ID of content affected (optional)
   */
  async logDsrOperation(
    userId: string,
    operation: string,
    contentId?: string
  ): Promise<AuditLog> {
    return await this.log({
      userId,
      action: `DSR_${operation.toUpperCase()}`,
      resourceType: 'user_data',
      resourceId: contentId,
      metadata: {
        operation
      },
      severity: operation === 'delete' ? 'WARN' : 'INFO'
    });
  }

  /**
   * Log an admin operation
   * @param userId Admin user ID
   * @param operation Type of admin operation
   * @param details Additional details about the operation
   */
  async logAdminOperation(
    userId: string,
    operation: string,
    details: Record<string, any>
  ): Promise<AuditLog> {
    return await this.log({
      userId,
      action: `ADMIN_${operation.toUpperCase()}`,
      resourceType: 'admin',
      metadata: details,
      severity: 'INFO'
      });
  }
}