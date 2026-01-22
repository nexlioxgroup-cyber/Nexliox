/**
 * Metrics service for observability
 */

export class MetricsService {
  private metrics: Map<string, number> = new Map();
  private histograms: Map<string, { sum: number; count: number; values: number[] }> = new Map();

  /**
   * Increment a counter metric
   * @param name The name of the metric
   * @param value The value to increment by (default: 1)
   * @param labels Optional labels for the metric
   */
  increment(name: string, value: number = 1, labels?: Record<string, string>): void {
    const key = labels ? `${name}${JSON.stringify(labels)}` : name;
    const current = this.metrics.get(key) || 0;
    this.metrics.set(key, current + value);
  }

  /**
   * Set a gauge metric
   * @param name The name of the metric
   * @param value The value to set
   * @param labels Optional labels for the metric
   */
  gauge(name: string, value: number, labels?: Record<string, string>): void {
    const key = labels ? `${name}${JSON.stringify(labels)}` : name;
    this.metrics.set(key, value);
  }

  /**
   * Record a histogram metric
   * @param name The name of the metric
   * @param value The value to record
   * @param labels Optional labels for the metric
   */
  histogram(name: string, value: number, labels?: Record<string, string>): void {
    const key = labels ? `${name}${JSON.stringify(labels)}` : name;
    
    if (!this.histograms.has(key)) {
      this.histograms.set(key, { sum: 0, count: 0, values: [] });
    }
    
    const hist = this.histograms.get(key)!;
    hist.sum += value;
    hist.count += 1;
    hist.values.push(value);
    
    // Keep only last 1000 values for memory efficiency
    if (hist.values.length > 1000) {
      hist.values = hist.values.slice(-1000);
    }
  }

  /**
   * Get histogram statistics
   * @param name The name of the metric
   * @param labels Optional labels for the metric
   */
  getHistogramStats(name: string, labels?: Record<string, string>): { sum: number; count: number; avg: number; p50: number; p95: number; p99: number } | null {
    const key = labels ? `${name}${JSON.stringify(labels)}` : name;
    const hist = this.histograms.get(key);
    
    if (!hist) return null;
    
    const sorted = [...hist.values].sort((a, b) => a - b);
    const len = sorted.length;
    
    return {
      sum: hist.sum,
      count: hist.count,
      avg: hist.sum / hist.count,
      p50: sorted[Math.floor(len * 0.5)],
      p95: sorted[Math.floor(len * 0.95)],
      p99: sorted[Math.floor(len * 0.99)]
    };
  }

  /**
   * Get all metrics
   * @returns A map of metric names to values
   */
  getAllMetrics(): Map<string, number> {
    return new Map(this.metrics);
  }

  /**
   * Get a specific metric value
   * @param name The name of the metric
   * @param labels Optional labels for the metric
   * @returns The metric value or 0 if not found
   */
  getMetric(name: string, labels?: Record<string, string>): number {
    const key = labels ? `${name}${JSON.stringify(labels)}` : name;
    return this.metrics.get(key) || 0;
  }

  /**
   * Get all histogram data
   * @returns A map of histogram names to statistics
   */
  getAllHistograms(): Map<string, { sum: number; count: number; avg: number }> {
    const result = new Map<string, { sum: number; count: number; avg: number }>();
    
    for (const [name, hist] of this.histograms) {
      result.set(name, {
        sum: hist.sum,
        count: hist.count,
        avg: hist.sum / hist.count
      });
    }
    
    return result;
  }

  /**
   * Reset all metrics
   */
  reset(): void {
    this.metrics.clear();
  }

  /**
   * Get metrics in Prometheus format
   * @returns Metrics in Prometheus text format
   */
  getPrometheusMetrics(): string {
    let result = '';
    
    // Add counter and gauge metrics
    for (const [name, value] of this.metrics) {
      // Convert camelCase to snake_case for Prometheus naming convention
      const prometheusName = name.replace(/([A-Z])/g, '_$1').toLowerCase();
      result += `#${prometheusName} ${value}\n`;
    }
    
    // Add histogram metrics
    for (const [name, hist] of this.histograms) {
      const baseName = name.replace(/([A-Z])/g, '_$1').toLowerCase();
      result += `#${baseName}_count ${hist.count}\n`;
      result += `#${baseName}_sum ${hist.sum}\n`;
      result += `#${baseName}_avg ${hist.sum / hist.count}\n`;
    }
    
    return result;
  }
}

// Export a singleton instance
export const metricsService = new MetricsService();