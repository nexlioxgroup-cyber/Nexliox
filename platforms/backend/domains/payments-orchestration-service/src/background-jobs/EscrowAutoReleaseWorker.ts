import { EscrowAutoReleaseJob } from './EscrowAutoReleaseJob';
import { EscrowService } from '@application/services/EscrowService';

export class EscrowAutoReleaseWorker {
  private readonly autoReleaseJob: EscrowAutoReleaseJob;
  private autoReleaseInterval: NodeJS.Timeout | null = null;

  constructor(escrowService: EscrowService) {
    this.autoReleaseJob = new EscrowAutoReleaseJob(escrowService);
  }

  /**
   * Start the escrow auto-release worker
   * @param intervalMs Auto-release interval in milliseconds (default: 3600000ms = 1 hour)
   */
  start(intervalMs: number = 3600000): void {
    if (this.autoReleaseInterval) {
      console.warn('Escrow Auto-Release Worker is already running');
      return;
    }

    console.log(`Starting Escrow Auto-Release Worker with interval ${intervalMs}ms`);
    
    this.autoReleaseInterval = setInterval(async () => {
      try {
        await this.autoReleaseJob.execute();
      } catch (error) {
        console.error('Error executing escrow auto-release job', error);
      }
    }, intervalMs);
  }

  /**
   * Stop the escrow auto-release worker
   */
  stop(): void {
    if (this.autoReleaseInterval) {
      clearInterval(this.autoReleaseInterval);
      this.autoReleaseInterval = null;
      console.log('Escrow Auto-Release Worker stopped');
    }
  }

  /**
   * Run auto-release job immediately
   */
  async runOnce(): Promise<void> {
    try {
      await this.autoReleaseJob.execute();
    } catch (error) {
      console.error('Error executing escrow auto-release job', error);
      throw error;
    }
  }
}