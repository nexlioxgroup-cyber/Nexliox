import { AuditService } from '@infrastructure/audit/AuditService';
import { Pool } from 'pg';

export class AuditLogCleanupJob {
  private auditService: AuditService;
  private pool: Pool;
  private intervalId?: NodeJS.Timeout;
  private isRunning: boolean = false;

  constructor(pool: Pool) {
    this.pool = pool;
    this.auditService = new AuditService(pool);
  }

  /**
   * Start the audit log cleanup job
   * Runs daily to clean up logs older than the retention period
   */
  async start(): Promise<void> {
    if (this.isRunning) {
      console.warn('Audit log cleanup job is already running');
      return;
    }

    this.isRunning = true;
    console.log('Starting audit log cleanup job');

    // Run immediately on startup
    await this.cleanup();

    // Schedule to run daily
    this.intervalId = setInterval(async () => {
      try {
        await this.cleanup();
      } catch (error) {
        console.error('Error in audit log cleanup job:', error);
      }
    }, 24 * 60 * 60 * 1000); // 24 hours
  }

  /**
   * Stop the audit log cleanup job
   */
  async stop(): Promise<void> {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = undefined;
    }
    this.isRunning = false;
    console.log('Audit log cleanup job stopped');
  }

  /**
   * Perform the cleanup operation
   */
  private async cleanup(): Promise<void> {
    try {
      console.log('Running audit log cleanup');
      const deletedCount = await this.auditService.cleanupOldLogs();
      console.log(`Audit log cleanup completed. Deleted ${deletedCount} records`);
    } catch (error) {
      console.error('Failed to cleanup audit logs:', error);
      throw error;
    }
  }

  /**
   * Check if the job is currently running
   */
  isJobRunning(): boolean {
    return this.isRunning;
  }
}