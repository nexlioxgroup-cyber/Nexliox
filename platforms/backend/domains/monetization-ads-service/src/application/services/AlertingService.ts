export interface AlertingService {
  sendAlert(alertType: string, message: string, severity: 'low' | 'medium' | 'high' | 'critical'): Promise<void>;
  incrementCounter(metricName: string, labels?: Record<string, string>): void;
  recordHistogram(metricName: string, value: number, labels?: Record<string, string>): void;
  setGauge(metricName: string, value: number, labels?: Record<string, string>): void;
}