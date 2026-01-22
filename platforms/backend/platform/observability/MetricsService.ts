import { MeterProvider, PeriodicExportingMetricReader } from '@opentelemetry/sdk-metrics';
import { Resource } from '@opentelemetry/resources';
import { SemanticResourceAttributes } from '@opentelemetry/semantic-conventions';
import { PrometheusExporter } from '@opentelemetry/exporter-prometheus';

export class MetricsService {
  private meterProvider: MeterProvider;
  private meters: Map<string, any> = new Map(); // Using 'any' to avoid specific OTel types

  constructor(serviceName: string) {
    // Create a meter provider
    this.meterProvider = new MeterProvider({
      resource: new Resource({
        [SemanticResourceAttributes.SERVICE_NAME]: serviceName,
      }),
    });

    // Configure Prometheus exporter
    const prometheusExporter = new PrometheusExporter({
      port: parseInt(process.env.PROMETHEUS_PORT || '9464', 10),
      endpoint: process.env.PROMETHEUS_ENDPOINT || '/metrics',
    });

    // Add metric reader
    this.meterProvider.addMetricReader(new PeriodicExportingMetricReader({
      exporter: prometheusExporter as any,
      exportIntervalMillis: parseInt(process.env.METRICS_EXPORT_INTERVAL || '10000', 10),
    }));
  }

  /**
   * Get or create a meter for a specific module
   */
  getMeter(moduleName: string): any { // Using 'any' to avoid specific OTel types
    if (!this.meters.has(moduleName)) {
      const meter = this.meterProvider.getMeter(moduleName);
      this.meters.set(moduleName, meter);
      return meter;
    }
    return this.meters.get(moduleName);
  }

  /**
   * Create a counter metric
   */
  createCounter(moduleName: string, name: string, options: any = {}): any { // Using 'any' to avoid specific OTel types
    const meter = this.getMeter(moduleName);
    return meter.createCounter(name, options);
  }

  /**
   * Create a histogram metric
   */
  createHistogram(moduleName: string, name: string, options: any = {}): any { // Using 'any' to avoid specific OTel types
    const meter = this.getMeter(moduleName);
    return meter.createHistogram(name, options);
  }

  /**
   * Create an observable gauge
   */
  createObservableGauge(moduleName: string, name: string, callback: () => number, options: any = {}): any { // Using 'any' to avoid specific OTel types
    const meter = this.getMeter(moduleName);
    return meter.createObservableGauge(name, {
      ...options,
      callbacks: [(observableResult: any) => {
        observableResult.observe(callback());
      }]
    });
  }

  /**
   * Shutdown the meter provider
   */
  async shutdown(): Promise<void> {
    await this.meterProvider.shutdown();
  }
}