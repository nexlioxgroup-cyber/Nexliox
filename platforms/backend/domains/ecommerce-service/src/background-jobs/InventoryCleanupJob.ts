import { InventoryService } from '../application/services/InventoryService';
import { logInfo, logError } from '../infrastructure/observability/logger';
import { businessOperationDuration } from '../infrastructure/observability/metrics';

/**
 * Background job to clean up expired inventory locks
 */
export class InventoryCleanupJob {
  constructor(private readonly inventoryService: InventoryService) {}

  /**
   * Run the inventory cleanup job
   */
  async run(): Promise<void> {
    const startTime = Date.now();
    
    try {
      logInfo('Starting inventory cleanup job...');
      const cleanedCount = await this.inventoryService.cleanupExpiredInventoryLocks();
      
      const duration = (Date.now() - startTime) / 1000;
      businessOperationDuration.labels({ operation_type: 'inventory_cleanup' }).observe(duration);
      
      logInfo(`Inventory cleanup job completed. Cleaned up ${cleanedCount} expired locks.`, {
        durationSeconds: duration,
        cleanedCount
      });
    } catch (error) {
      const duration = (Date.now() - startTime) / 1000;
      logError('Inventory cleanup job failed', error as Error, { durationSeconds: duration });
      throw error;
    }
  }

  /**
   * Schedule the job to run periodically
   * @param intervalMs The interval in milliseconds
   */
  schedule(intervalMs: number): NodeJS.Timeout {
    logInfo('Scheduling inventory cleanup job', { intervalMs });
    
    return setInterval(() => {
      this.run().catch(error => {
        logError('Scheduled inventory cleanup job failed', error as Error);
      });
    }, intervalMs);
  }
}