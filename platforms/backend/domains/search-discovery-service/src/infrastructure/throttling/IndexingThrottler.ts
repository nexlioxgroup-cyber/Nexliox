import { getConfig } from '@bootstrap/config';

/**
 * Indexing throttler to control indexing rate during peak times and traffic spikes
 */
export class IndexingThrottler {
  private config: any;
  private peakHours: number[];
  private baseThrottleDelay: number;
  private peakThrottleDelay: number;
  private trafficMetrics: {
    requestCount: number;
    errorCount: number;
    lastReset: Date;
  };
  private adaptiveThrottling: {
    enabled: boolean;
    scaleFactor: number;
    maxDelay: number;
  };
  private burstProtection: {
    enabled: boolean;
    threshold: number;
    burstDelay: number;
    cooldownPeriod: number;
    lastBurstTime: Date | null;
  };

  constructor() {
    this.config = getConfig();
    // Default to peak hours 9 AM to 5 PM
    this.peakHours = this.config.peakHours || [9, 10, 11, 12, 13, 14, 15, 16, 17];
    // Base delay in milliseconds (no throttling)
    this.baseThrottleDelay = this.config.baseThrottleDelay || 0;
    // Peak delay in milliseconds (throttling during peak hours)
    this.peakThrottleDelay = this.config.peakThrottleDelay || 1000;
    
    // Traffic metrics for adaptive throttling
    this.trafficMetrics = {
      requestCount: 0,
      errorCount: 0,
      lastReset: new Date()
    };
    
    // Adaptive throttling configuration
    this.adaptiveThrottling = {
      enabled: this.config.adaptiveThrottlingEnabled || true,
      scaleFactor: this.config.adaptiveScaleFactor || 1.5,
      maxDelay: this.config.maxThrottleDelay || 5000
    };
    
    // Burst protection configuration
    this.burstProtection = {
      enabled: this.config.burstProtectionEnabled || true,
      threshold: this.config.burstThreshold || 100,
      burstDelay: this.config.burstDelay || 5000,
      cooldownPeriod: this.config.burstCooldown || 60000,
      lastBurstTime: null
    };
    
    // Reset metrics periodically
    setInterval(() => {
      this.resetMetrics();
    }, 60000); // Reset every minute
  }

  /**
   * Check if current time is during peak hours
   * @returns Whether current time is during peak hours
   */
  isPeakTime(): boolean {
    const currentHour = new Date().getHours();
    return this.peakHours.includes(currentHour);
  }

  /**
   * Record a request for metrics tracking
   */
  recordRequest(): void {
    this.trafficMetrics.requestCount++;
  }

  /**
   * Record an error for metrics tracking
   */
  recordError(): void {
    this.trafficMetrics.errorCount++;
  }

  /**
   * Check if there's a traffic burst
   * @returns Whether there's a traffic burst
   */
  isTrafficBurst(): boolean {
    if (!this.burstProtection.enabled) {
      return false;
    }
    
    // Check if we're in cooldown period
    if (this.burstProtection.lastBurstTime) {
      const timeSinceLastBurst = Date.now() - this.burstProtection.lastBurstTime.getTime();
      if (timeSinceLastBurst < this.burstProtection.cooldownPeriod) {
        return false;
      }
    }
    
    // Check if request count exceeds threshold
    return this.trafficMetrics.requestCount > this.burstProtection.threshold;
  }

  /**
   * Get the appropriate throttle delay based on current conditions
   * @returns Throttle delay in milliseconds
   */
  getThrottleDelay(): number {
    let delay = this.isPeakTime() ? this.peakThrottleDelay : this.baseThrottleDelay;
    
    // Apply adaptive throttling based on error rate
    if (this.adaptiveThrottling.enabled && this.trafficMetrics.requestCount > 0) {
      const errorRate = this.trafficMetrics.errorCount / this.trafficMetrics.requestCount;
      
      // Increase delay if error rate is high
      if (errorRate > 0.1) { // 10% error rate threshold
        const adaptiveDelay = delay * this.adaptiveThrottling.scaleFactor * (errorRate / 0.1);
        delay = Math.min(adaptiveDelay, this.adaptiveThrottling.maxDelay);
      }
    }
    
    // Apply burst protection delay if there's a traffic burst
    if (this.isTrafficBurst()) {
      delay = Math.max(delay, this.burstProtection.burstDelay);
      this.burstProtection.lastBurstTime = new Date();
    }
    
    return delay;
  }

  /**
   * Apply throttling delay if needed
   */
  async applyThrottling(): Promise<void> {
    this.recordRequest();
    const delay = this.getThrottleDelay();
    if (delay > 0) {
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  /**
   * Get peak hours configuration
   * @returns Array of peak hours (0-23)
   */
  getPeakHours(): number[] {
    return this.peakHours;
  }

  /**
   * Update peak hours configuration
   * @param peakHours Array of peak hours (0-23)
   */
  setPeakHours(peakHours: number[]): void {
    this.peakHours = peakHours;
  }

  /**
   * Get current throttling status
   * @returns Throttling status information
   */
  getThrottlingStatus(): {
    isPeakTime: boolean;
    baseDelay: number;
    peakDelay: number;
    currentDelay: number;
    requestCount: number;
    errorCount: number;
    errorRate: number;
    isTrafficBurst: boolean;
  } {
    const errorRate = this.trafficMetrics.requestCount > 0 
      ? this.trafficMetrics.errorCount / this.trafficMetrics.requestCount 
      : 0;
      
    return {
      isPeakTime: this.isPeakTime(),
      baseDelay: this.baseThrottleDelay,
      peakDelay: this.peakThrottleDelay,
      currentDelay: this.getThrottleDelay(),
      requestCount: this.trafficMetrics.requestCount,
      errorCount: this.trafficMetrics.errorCount,
      errorRate,
      isTrafficBurst: this.isTrafficBurst()
    };
  }

  /**
   * Reset traffic metrics
   */
  private resetMetrics(): void {
    this.trafficMetrics.requestCount = 0;
    this.trafficMetrics.errorCount = 0;
    this.trafficMetrics.lastReset = new Date();
  }

  /**
   * Enable or disable adaptive throttling
   * @param enabled Whether adaptive throttling is enabled
   */
  setAdaptiveThrottling(enabled: boolean): void {
    this.adaptiveThrottling.enabled = enabled;
  }

  /**
   * Enable or disable burst protection
   * @param enabled Whether burst protection is enabled
   */
  setBurstProtection(enabled: boolean): void {
    this.burstProtection.enabled = enabled;
  }

  /**
   * Update burst protection threshold
   * @param threshold New threshold
   */
  setBurstThreshold(threshold: number): void {
    this.burstProtection.threshold = threshold;
  }

  /**
   * Update burst delay
   * @param delay New delay in milliseconds
   */
  setBurstDelay(delay: number): void {
    this.burstProtection.burstDelay = delay;
  }

  /**
   * Update cooldown period
   * @param period New cooldown period in milliseconds
   */
  setCooldownPeriod(period: number): void {
    this.burstProtection.cooldownPeriod = period;
  }
}