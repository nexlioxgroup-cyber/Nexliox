import { AuditLoggingService } from './AuditLoggingService';

export class AuditLogCleanupJob {
  private readonly auditLoggingService: AuditLoggingService;
  private cleanupInterval: NodeJS.Timeout | null = null;
  private readonly RETENTION_DAYS = 90; // Default retention period

  constructor(auditLoggingService: AuditLoggingService) {
    this.auditLoggingService = auditLoggingService;
  }

  /**
   * Start cleaning up old audit logs
   * @param intervalMs Cleanup interval in milliseconds (default: 86400000ms = 24 hours)
   * @param retentionDays Number of days to retain audit logs (default: 90 days)
   */
  start(intervalMs: number = 86400000, retentionDays: number = this.RETENTION_DAYS): void {
    if (this.cleanupInterval) {
      console.warn('Audit Log Cleanup Job is already running');
      return;
    }

    console.log(`Starting Audit Log Cleanup Job with interval ${intervalMs}ms and retention ${retentionDays} days`);
    
    this.cleanupInterval = setInterval(async () => {
      try {
        await this.cleanupOldLogs(retentionDays);
      } catch (error) {
        console.error('Error cleaning up audit logs', error);
      }
    }, intervalMs);
  }

  /**
   * Stop cleaning up audit logs
   */
  stop(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
      console.log('Audit Log Cleanup Job stopped');
    }
  }

  /**
   * Clean up old audit logs
   * @param retentionDays Number of days to retain audit logs
   */
  private async cleanupOldLogs(retentionDays: number): Promise<void> {
    console.debug(`Cleaning up audit logs older than ${retentionDays} days`);
    
    try {
      const deletedCount = await this.auditLoggingService.cleanupOldLogs(retentionDays);
      console.debug(`Audit log cleanup completed. Deleted ${deletedCount} old audit logs`);
    } catch (error) {
      console.error('Error during audit log cleanup', error);
      throw error;
    }
  }
}