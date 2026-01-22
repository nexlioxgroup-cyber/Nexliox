/**
 * OpenTelemetry Tracing Configuration
 */

export class TracingService {
  private static instance: TracingService;

  private constructor() {}

  public static getInstance(): TracingService {
    if (!TracingService.instance) {
      TracingService.instance = new TracingService();
    }
    return TracingService.instance;
  }

  public async start(): Promise<void> {
    console.log('Tracing is disabled');
  }

  public async shutdown(): Promise<void> {
    console.log('Tracing shutdown');
  }
}