export interface SLO {
  id: string;
  name: string;
  description: string;
  service: string;
  objective: number; // Target percentage (e.g., 99.9)
  SLI: string; // Service Level Indicator
  window: number; // Evaluation window in seconds
  alertThreshold: number; // When to trigger alerts (percentage of objective)
}

export interface SLIValue {
  timestamp: number;
  value: number;
  sampleSize: number;
}

export interface Alert {
  id: string;
  sloId: string;
  timestamp: number;
  severity: 'warning' | 'critical';
  message: string;
  currentValue: number;
  threshold: number;
}

export class SLOMonitoringService {
  private slos: Map<string, SLO>;
  private sliHistory: Map<string, SLIValue[]>;
  private alerts: Alert[];
  private alertCallbacks: Array<(alert: Alert) => void>;

  constructor() {
    this.slos = new Map();
    this.sliHistory = new Map();
    this.alerts = [];
    this.alertCallbacks = [];
    this.initializeDefaultSLOs();
  }

  private initializeDefaultSLOs(): void {
    // Availability SLO
    this.slos.set('availability', {
      id: 'availability',
      name: 'Service Availability',
      description: 'Percentage of successful requests',
      service: 'user-profile-service',
      objective: 99.9,
      SLI: 'availability_rate',
      window: 3600, // 1 hour
      alertThreshold: 95 // Alert if below 95% of objective
    });

    // Latency SLO
    this.slos.set('latency', {
      id: 'latency',
      name: 'Response Latency',
      description: 'Percentage of requests under 200ms',
      service: 'user-profile-service',
      objective: 95,
      SLI: 'latency_under_200ms',
      window: 3600, // 1 hour
      alertThreshold: 90 // Alert if below 90% of objective
    });

    // Error Rate SLO
    this.slos.set('error-rate', {
      id: 'error-rate',
      name: 'Error Rate',
      description: 'Percentage of requests without 5xx errors',
      service: 'user-profile-service',
      objective: 99.5,
      SLI: 'error_rate_5xx',
      window: 3600, // 1 hour
      alertThreshold: 95 // Alert if below 95% of objective
    });
  }

  async recordSLI(sloId: string, value: number, sampleSize: number = 1): Promise<void> {
    const slo = this.slos.get(sloId);
    if (!slo) {
      throw new Error(`SLO ${sloId} not found`);
    }

    const sliValue: SLIValue = {
      timestamp: Date.now(),
      value,
      sampleSize
    };

    if (!this.sliHistory.has(sloId)) {
      this.sliHistory.set(sloId, []);
    }

    const history = this.sliHistory.get(sloId)!;
    history.push(sliValue);

    // Keep only data within the evaluation window
    const cutoffTime = Date.now() - (slo.window * 1000);
    const filteredHistory = history.filter(entry => entry.timestamp >= cutoffTime);
    this.sliHistory.set(sloId, filteredHistory);

    // Check if we need to trigger an alert
    await this.evaluateAlerts(sloId);
  }

  private async evaluateAlerts(sloId: string): Promise<void> {
    const slo = this.slos.get(sloId);
    if (!slo) return;

    const history = this.sliHistory.get(sloId) || [];
    if (history.length === 0) return;

    // Calculate current performance
    const currentValue = this.calculateCurrentPerformance(history);
    const threshold = (slo.objective * slo.alertThreshold) / 100;

    if (currentValue < threshold) {
      const alert: Alert = {
        id: `alert-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        sloId,
        timestamp: Date.now(),
        severity: currentValue < (threshold * 0.9) ? 'critical' : 'warning',
        message: `${slo.name} performance degradation detected. Current: ${currentValue.toFixed(2)}%, Threshold: ${threshold.toFixed(2)}%`,
        currentValue,
        threshold
      };

      this.alerts.push(alert);
      console.warn(`SLO Alert: ${alert.message}`);

      // Trigger callbacks
      for (const callback of this.alertCallbacks) {
        try {
          callback(alert);
        } catch (error) {
          console.error('Error in alert callback:', error);
        }
      }
    }
  }

  private calculateCurrentPerformance(history: SLIValue[]): number {
    if (history.length === 0) return 100;

    // Weighted average based on sample size
    let weightedSum = 0;
    let totalSamples = 0;

    for (const entry of history) {
      weightedSum += entry.value * entry.sampleSize;
      totalSamples += entry.sampleSize;
    }

    return totalSamples > 0 ? weightedSum / totalSamples : 100;
  }

  getSLO(sloId: string): SLO | undefined {
    return this.slos.get(sloId);
  }

  getAllSLOs(): SLO[] {
    return Array.from(this.slos.values());
  }

  getCurrentPerformance(sloId: string): number {
    const history = this.sliHistory.get(sloId) || [];
    return this.calculateCurrentPerformance(history);
  }

  getRecentAlerts(limit: number = 10): Alert[] {
    return this.alerts.slice(-limit);
  }

  addAlertCallback(callback: (alert: Alert) => void): void {
    this.alertCallbacks.push(callback);
  }

  removeAlertCallback(callback: (alert: Alert) => void): void {
    const index = this.alertCallbacks.indexOf(callback);
    if (index !== -1) {
      this.alertCallbacks.splice(index, 1);
    }
  }

  async generateReport(): Promise<string> {
    let report = `SLO Monitoring Report\n`;
    report += `===================\n\n`;

    for (const slo of this.slos.values()) {
      const currentPerformance = this.getCurrentPerformance(slo.id);
      const isBreaching = currentPerformance < (slo.objective * slo.alertThreshold) / 100;

      report += `${slo.name}\n`;
      report += `  Objective: ${slo.objective}%\n`;
      report += `  Current: ${currentPerformance.toFixed(2)}%\n`;
      report += `  Status: ${isBreaching ? 'BREACHING' : 'HEALTHY'}\n`;
      report += `  SLI: ${slo.SLI}\n`;
      report += `  Window: ${slo.window}s\n\n`;
    }

    const recentAlerts = this.getRecentAlerts(5);
    if (recentAlerts.length > 0) {
      report += `Recent Alerts:\n`;
      for (const alert of recentAlerts) {
        report += `- [${alert.severity.toUpperCase()}] ${alert.message} (${new Date(alert.timestamp).toISOString()})\n`;
      }
    }

    return report;
  }

  // Helper methods for common SLIs
  async recordAvailability(success: boolean): Promise<void> {
    await this.recordSLI('availability', success ? 100 : 0);
  }

  async recordLatency(latencyMs: number, targetMs: number = 200): Promise<void> {
    const withinTarget = latencyMs <= targetMs ? 100 : 0;
    await this.recordSLI('latency', withinTarget);
  }

  async recordError(isError: boolean, isError5xx: boolean = false): Promise<void> {
    if (isError5xx) {
      await this.recordSLI('error-rate', isError ? 0 : 100);
    }
  }
}