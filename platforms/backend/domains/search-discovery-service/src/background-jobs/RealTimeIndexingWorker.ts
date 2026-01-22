import { IndexEventConsumer } from '@infrastructure/messaging/IndexEventConsumer';
import { IndexingService } from '@application/services/IndexingService';

/**
 * Background job for real-time indexing of content changes via Kafka
 */
export class RealTimeIndexingWorker {
  private indexEventConsumer: IndexEventConsumer;
  private indexingService: IndexingService;
  private isRunning: boolean;

  constructor() {
    this.indexingService = new IndexingService();
    this.indexEventConsumer = new IndexEventConsumer(this.indexingService);
    this.isRunning = false;
  }

  /**
   * Start real-time indexing processing
   */
  async start(): Promise<void> {
    if (this.isRunning) {
      console.log('Real-time indexing worker is already running');
      return;
    }

    try {
      console.log('Starting real-time indexing worker');
      await this.indexEventConsumer.startProcessing();
      this.isRunning = true;
      console.log('Real-time indexing worker started successfully');
    } catch (error) {
      console.error('Failed to start real-time indexing worker:', error);
      throw error;
    }
  }

  /**
   * Stop real-time indexing processing
   */
  async stop(): Promise<void> {
    if (!this.isRunning) {
      console.log('Real-time indexing worker is not running');
      return;
    }

    try {
      console.log('Stopping real-time indexing worker');
      await this.indexEventConsumer.disconnect();
      this.isRunning = false;
      console.log('Real-time indexing worker stopped successfully');
    } catch (error) {
      console.error('Failed to stop real-time indexing worker:', error);
      throw error;
    }
  }

  /**
   * Check if the worker is currently running
   */
  isWorkerRunning(): boolean {
    return this.isRunning;
  }
}