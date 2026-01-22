import * as client from 'prom-client';

export class MetricsCollector {
  private static instance: MetricsCollector;
  
  // Define metrics
  private notificationSentCounter: client.Counter;
  private notificationFailedCounter: client.Counter;
  private notificationProcessingTimeHistogram: client.Histogram;
  
  private constructor() {
    // Initialize metrics
    this.notificationSentCounter = new client.Counter({
      name: 'notification_sent_total',
      help: 'Total number of notifications sent',
      labelNames: ['type', 'status']
    });
    
    this.notificationFailedCounter = new client.Counter({
      name: 'notification_failed_total',
      help: 'Total number of notifications that failed to send',
      labelNames: ['type', 'error']
    });
    
    this.notificationProcessingTimeHistogram = new client.Histogram({
      name: 'notification_processing_seconds',
      help: 'Time taken to process notifications',
      labelNames: ['type']
    });
  }
  
  public static getInstance(): MetricsCollector {
    if (!MetricsCollector.instance) {
      MetricsCollector.instance = new MetricsCollector();
    }
    return MetricsCollector.instance;
  }
  
  public incrementNotificationSent(type: string, status: string): void {
    this.notificationSentCounter.inc({ type, status });
  }
  
  public incrementNotificationFailed(type: string, error: string): void {
    this.notificationFailedCounter.inc({ type, error });
  }
  
  public observeNotificationProcessingTime(type: string, seconds: number): void {
    this.notificationProcessingTimeHistogram.observe({ type }, seconds);
  }
  
  public getMetrics(): Promise<string> {
    return client.register.metrics();
  }
}