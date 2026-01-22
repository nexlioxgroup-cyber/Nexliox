import { PCIComplianceService } from '../application/services/PCIComplianceService';

export class AuditLogCleanupWorker {
  private readonly pciComplianceService: PCIComplianceService;
  private cleanupInterval: NodeJS.Timeout | null = null;

  constructor(pciComplianceService: PCIComplianceService) {
    this.pciComplianceService = pciComplianceService;
  }

  /**
   * Start cleaning up old audit logs
   * @param intervalMs Cleanup interval in milliseconds (default: 86400000ms = 24 hours)
   * @param retentionDays Number of days to retain audit logs (default: 90 days)
   */
  start(intervalMs: number = 86400000, retentionDays: number = 90): void {
    if (this.cleanupInterval) {
      console.warn('Audit Log Cleanup Worker is already running');
      return;
    }

    console.log(`Starting Audit Log Cleanup Worker with interval ${intervalMs}ms and retention ${retentionDays} days`);
    
    this.cleanupInterval = setInterval(async () => {
      try {
        await this.cleanupAuditLogs(retentionDays);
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
      console.log('Audit Log Cleanup Worker stopped');
    }
  }

  /**
   * Clean up old audit logs
   * @param retentionDays Number of days to retain audit logs
   */
  private async cleanupAuditLogs(retentionDays: number): Promise<void> {
    console.debug(`Cleaning up audit logs older than ${retentionDays} days`);
    
    try {
      const deletedCount = await this.pciComplianceService.cleanupAuditLogs(retentionDays);
      console.debug(`Audit log cleanup completed. Deleted ${deletedCount} old audit logs`);
    } catch (error) {
      console.error('Error during audit log cleanup', error);
      throw error;
    }
  }
}