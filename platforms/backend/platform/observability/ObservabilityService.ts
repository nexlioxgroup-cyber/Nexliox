import { TracingService } from './TracingService';
import { MetricsService } from './MetricsService';
import { LoggingService } from './LoggingService';

export class ObservabilityService {
  private tracingService: TracingService;
  private metricsService: MetricsService;
  private loggingService: LoggingService;

  constructor(serviceName: string) {
    this.tracingService = new TracingService(serviceName);
    this.metricsService = new MetricsService(serviceName);
    this.loggingService = new LoggingService(serviceName);
  }

  /**
   * Get the tracing service
   */
  getTracingService(): TracingService {
    return this.tracingService;
  }

  /**
   * Get the metrics service
   */
  getMetricsService(): MetricsService {
    return this.metricsService;
  }

  /**
   * Get the logging service
   */
  getLoggingService(): LoggingService {
    return this.loggingService;
  }

  /**
   * Shutdown all observability services
   */
  async shutdown(): Promise<void> {
    await this.tracingService.shutdown();
    await this.metricsService.shutdown();
  }
}