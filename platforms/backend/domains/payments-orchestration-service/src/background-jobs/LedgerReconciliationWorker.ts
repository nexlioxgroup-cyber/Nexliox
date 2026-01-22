import { LedgerReconciliationJob } from './LedgerReconciliationJob';
import { LedgerEntryRepository } from '../domain/repositories/LedgerEntryRepository';
import { PaymentIntentRepository } from '../domain/repositories/PaymentIntentRepository';

export class LedgerReconciliationWorker {
  private readonly reconciliationJob: LedgerReconciliationJob;
  private reconciliationInterval: NodeJS.Timeout | null = null;

  constructor(ledgerRepository: LedgerEntryRepository, paymentIntentRepository: PaymentIntentRepository) {
    this.reconciliationJob = new LedgerReconciliationJob(ledgerRepository, paymentIntentRepository);
  }

  /**
   * Start the ledger reconciliation worker
   * @param intervalMs Reconciliation interval in milliseconds (default: 3600000ms = 1 hour)
   */
  start(intervalMs: number = 3600000): void {
    if (this.reconciliationInterval) {
      console.warn('Ledger Reconciliation Worker is already running');
      return;
    }

    console.log(`Starting Ledger Reconciliation Worker with interval ${intervalMs}ms`);
    
    this.reconciliationInterval = setInterval(async () => {
      try {
        await this.reconciliationJob.execute();
      } catch (error) {
        console.error('Error executing ledger reconciliation job', error);
      }
    }, intervalMs);
  }

  /**
   * Stop the ledger reconciliation worker
   */
  stop(): void {
    if (this.reconciliationInterval) {
      clearInterval(this.reconciliationInterval);
      this.reconciliationInterval = null;
      console.log('Ledger Reconciliation Worker stopped');
    }
  }

  /**
   * Run reconciliation job immediately
   */
  async runOnce(): Promise<void> {
    try {
      await this.reconciliationJob.execute();
    } catch (error) {
      console.error('Error executing ledger reconciliation job', error);
      throw error;
    }
  }
}