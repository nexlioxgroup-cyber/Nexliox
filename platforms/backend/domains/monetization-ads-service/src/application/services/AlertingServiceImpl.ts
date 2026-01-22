import { AlertingService } from './AlertingService';
import { metrics, diag, DiagConsoleLogger, DiagLogLevel } from '@opentelemetry/api';

// Set up OpenTelemetry diagnostics
diag.setLogger(new DiagConsoleLogger(), DiagLogLevel.INFO);

export class AlertingServiceImpl implements AlertingService {
  private meter: any;

  constructor() {
    // Get a meter for our service
    this.meter = metrics.getMeter('monetization-ads-service');
  }

  async sendAlert(alertType: string, message: string, severity: 'low' | 'medium' | 'high' | 'critical'): Promise<void> {
    // In a real implementation, this would send alerts to an external system
    // For now, we'll just log them
    console.warn(`ALERT [${severity}] ${alertType}: ${message}`);
    
    // Also record this as a metric
    const alertCounter = this.meter.createCounter('alerts_total', {
      description: 'Total number of alerts sent'
    });
    
    alertCounter.add(1, { 
      type: alertType,
      severity: severity
    });
  }

  incrementCounter(metricName: string, labels?: Record<string, string>): void {
    const counter = this.meter.createCounter(metricName, {
      description: `Counter for ${metricName}`
    });
    
    counter.add(1, labels || {});
  }

  recordHistogram(metricName: string, value: number, labels?: Record<string, string>): void {
    const histogram = this.meter.createHistogram(metricName, {
      description: `Histogram for ${metricName}`
    });
    
    histogram.record(value, labels || {});
  }

  setGauge(metricName: string, value: number, labels?: Record<string, string>): void {
    const gauge = this.meter.createUpDownCounter(metricName, {
      description: `Gauge for ${metricName}`
    });
    
    gauge.add(value, labels || {});
  }
}