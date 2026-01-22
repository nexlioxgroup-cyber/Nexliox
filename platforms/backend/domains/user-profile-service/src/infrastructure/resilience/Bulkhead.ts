export class Bulkhead {
  private concurrency: number;
  private queue: Array<() => Promise<any>> = [];
  private activeTasks: number = 0;
  
  constructor(concurrency: number) {
    this.concurrency = concurrency;
  }
  
  async execute<T>(task: () => Promise<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      const wrappedTask = async () => {
        try {
          const result = await task();
          resolve(result);
        } catch (error) {
          reject(error);
        } finally {
          this.activeTasks--;
          this.processQueue();
        }
      };
      
      if (this.activeTasks < this.concurrency) {
        this.activeTasks++;
        wrappedTask();
      } else {
        this.queue.push(wrappedTask);
      }
    });
  }
  
  private processQueue(): void {
    if (this.queue.length > 0 && this.activeTasks < this.concurrency) {
      this.activeTasks++;
      const task = this.queue.shift()!;
      task();
    }
  }
  
  getActiveTasks(): number {
    return this.activeTasks;
  }
  
  getQueueSize(): number {
    return this.queue.length;
  }
}