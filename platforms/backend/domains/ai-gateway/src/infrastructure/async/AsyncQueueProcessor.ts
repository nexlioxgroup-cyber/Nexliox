/**
 * AsyncQueueProcessor - Processes non-critical operations asynchronously
 * This helps improve response times by offloading non-essential work
 */

type AsyncTask = () => Promise<void>;

class AsyncQueueProcessor {
  private static instance: AsyncQueueProcessor;
  private queue: AsyncTask[] = [];
  private isProcessing: boolean = false;
  private batchSize: number = 10;
  private intervalMs: number = 100;

  private constructor() {
    // Start processing queue periodically
    setInterval(() => {
      this.processQueue();
    }, this.intervalMs);
  }

  public static getInstance(): AsyncQueueProcessor {
    if (!AsyncQueueProcessor.instance) {
      AsyncQueueProcessor.instance = new AsyncQueueProcessor();
    }
    return AsyncQueueProcessor.instance;
  }

  /**
   * Add a task to the async queue
   * @param task Async function to execute
   */
  public addTask(task: AsyncTask): void {
    this.queue.push(task);
  }

  /**
   * Process tasks in the queue in batches
   */
  private async processQueue(): Promise<void> {
    if (this.isProcessing || this.queue.length === 0) {
      return;
    }

    this.isProcessing = true;

    try {
      // Process tasks in batches to avoid blocking the event loop
      const batch = this.queue.splice(0, this.batchSize);
      
      // Execute all tasks in the batch concurrently
      const promises = batch.map(task => 
        task().catch(error => {
          console.error("Async task failed:", error);
        })
      );
      
      await Promise.all(promises);
    } catch (error) {
      console.error("Error processing async queue:", error);
    } finally {
      this.isProcessing = false;
    }
  }

  /**
   * Get the current queue size
   */
  public getQueueSize(): number {
    return this.queue.length;
  }

  /**
   * Clear the queue (useful for testing)
   */
  public clearQueue(): void {
    this.queue = [];
  }
}

export default AsyncQueueProcessor;