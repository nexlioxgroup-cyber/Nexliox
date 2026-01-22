import { AuditLogService } from '../application/services/AuditLogService';

export class AuditLogCleanupJob {
  private readonly auditLogService: AuditLogService;
  private cleanupInterval: NodeJS.Timeout | null = null;
  private retentionPeriodDays: number;

  constructor(auditLogService: AuditLogService, retentionPeriodDays: number = 90) {
    this.auditLogService = auditLogService;
    this.retentionPeriodDays = retentionPeriodDays;
  }

  /**
   * Start cleaning up old audit logs
   * @param intervalMs Cleanup interval in milliseconds (default: 86400000ms = 24 hours)
   */
  start(intervalMs: number = 86400000): void {
    if (this.cleanupInterval) {
      console.warn('Audit Log Cleanup Job is already running');
      return;
    }

    console.log(`Starting Audit Log Cleanup Job with interval ${intervalMs}ms and retention period ${this.retentionPeriodDays} days`);
    
    this.cleanupInterval = setInterval(async () => {
      try {
        await this.auditLogService.enforceAuditLogRetention(this.retentionPeriodDays);
      } catch (error) {
        console.error('Error cleaning up audit logs', error);
      }
    }, intervalMs);
  }

  /**
   * Stop cleaning up old audit logs
   */
  stop(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
      console.log('Audit Log Cleanup Job stopped');
    }
  }
}