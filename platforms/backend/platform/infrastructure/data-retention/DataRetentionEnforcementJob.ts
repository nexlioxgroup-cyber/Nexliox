import { DataRetentionService } from './DataRetentionService';

export class DataRetentionEnforcementJob {
  private readonly dataRetentionService: DataRetentionService;
  private enforcementInterval: NodeJS.Timeout | null = null;

  constructor(dataRetentionService: DataRetentionService) {
    this.dataRetentionService = dataRetentionService;
  }

  /**
   * Start enforcing data retention policies
   * @param intervalMs Enforcement interval in milliseconds (default: 86400000ms = 24 hours)
   */
  start(intervalMs: number = 86400000): void {
    if (this.enforcementInterval) {
      console.warn('Data Retention Enforcement Job is already running');
      return;
    }

    console.log(`Starting Data Retention Enforcement Job with interval ${intervalMs}ms`);
    
    this.enforcementInterval = setInterval(async () => {
      try {
        await this.enforceDataRetention();
      } catch (error) {
        console.error('Error enforcing data retention policies', error);
      }
    }, intervalMs);
  }

  /**
   * Stop enforcing data retention policies
   */
  stop(): void {
    if (this.enforcementInterval) {
      clearInterval(this.enforcementInterval);
      this.enforcementInterval = null;
      console.log('Data Retention Enforcement Job stopped');
    }
  }

  /**
   * Enforce all data retention policies
   */
  private async enforceDataRetention(): Promise<void> {
    console.debug('Enforcing data retention policies');
    
    try {
      const results = await this.dataRetentionService.enforceAllDataRetention();
      
      // Log summary
      let totalProcessed = 0;
      for (const [key, count] of Object.entries(results)) {
        totalProcessed += count;
        console.debug(`  ${key}: ${count} records processed`);
      }
      
      console.debug(`Data retention enforcement completed. Total records processed: ${totalProcessed}`);
    } catch (error) {
      console.error('Error during data retention enforcement', error);
      throw error;
    }
  }
}