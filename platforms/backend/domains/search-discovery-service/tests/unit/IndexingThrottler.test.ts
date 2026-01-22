import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { IndexingThrottler } from '../../src/infrastructure/throttling/IndexingThrottler';

// Mock the config
jest.mock('../../src/bootstrap/config', () => ({
  getConfig: () => ({
    peakHours: [9, 10, 11, 12, 13, 14, 15, 16, 17],
    baseThrottleDelay: 0,
    peakThrottleDelay: 1000,
    adaptiveThrottlingEnabled: true,
    adaptiveScaleFactor: 1.5,
    maxThrottleDelay: 5000,
    burstProtectionEnabled: true,
    burstThreshold: 5,
    burstDelay: 2000,
    burstCooldown: 5000
  })
}));

describe('IndexingThrottler', () => {
  let indexingThrottler: IndexingThrottler;

  beforeEach(() => {
    indexingThrottler = new IndexingThrottler();
  });

  it('should create instance without errors', () => {
    expect(indexingThrottler).toBeDefined();
  });

  it('should check if current time is peak time', () => {
    const isPeakTime = indexingThrottler.isPeakTime();
    expect(typeof isPeakTime).toBe('boolean');
  });

  it('should record requests and errors', () => {
    // @ts-ignore - accessing private property for testing
    expect(indexingThrottler.trafficMetrics.requestCount).toBe(0);
    // @ts-ignore - accessing private property for testing
    expect(indexingThrottler.trafficMetrics.errorCount).toBe(0);
    
    indexingThrottler.recordRequest();
    indexingThrottler.recordError();
    
    // @ts-ignore - accessing private property for testing
    expect(indexingThrottler.trafficMetrics.requestCount).toBe(1);
    // @ts-ignore - accessing private property for testing
    expect(indexingThrottler.trafficMetrics.errorCount).toBe(1);
  });

  it('should check for traffic burst', () => {
    // Initially should not be a burst
    expect(indexingThrottler.isTrafficBurst()).toBe(false);
    
    // Record enough requests to trigger burst
    for (let i = 0; i < 6; i++) {
      indexingThrottler.recordRequest();
    }
    
    expect(indexingThrottler.isTrafficBurst()).toBe(true);
  });

  it('should get throttle delay during normal conditions', () => {
    const delay = indexingThrottler.getThrottleDelay();
    expect(typeof delay).toBe('number');
    expect(delay).toBeGreaterThanOrEqual(0);
  });

  it('should apply adaptive throttling based on error rate', () => {
    // Record requests with high error rate
    for (let i = 0; i < 10; i++) {
      indexingThrottler.recordRequest();
    }
    
    for (let i = 0; i < 2; i++) {
      indexingThrottler.recordError();
    }
    
    const delay = indexingThrottler.getThrottleDelay();
    expect(delay).toBeGreaterThan(0);
  });

  it('should apply burst protection delay', () => {
    // Record enough requests to trigger burst
    for (let i = 0; i < 6; i++) {
      indexingThrottler.recordRequest();
    }
    
    const delay = indexingThrottler.getThrottleDelay();
    expect(delay).toBeGreaterThanOrEqual(2000); // Should be at least burst delay
  });

  it('should get throttling status', () => {
    const status = indexingThrottler.getThrottlingStatus();
    
    expect(status).toBeDefined();
    expect(typeof status.isPeakTime).toBe('boolean');
    expect(typeof status.baseDelay).toBe('number');
    expect(typeof status.peakDelay).toBe('number');
    expect(typeof status.currentDelay).toBe('number');
    expect(typeof status.requestCount).toBe('number');
    expect(typeof status.errorCount).toBe('number');
    expect(typeof status.errorRate).toBe('number');
    expect(typeof status.isTrafficBurst).toBe('boolean');
  });

  it('should set peak hours', () => {
    const newPeakHours = [8, 9, 10, 18, 19, 20];
    indexingThrottler.setPeakHours(newPeakHours);
    
    expect(indexingThrottler.getPeakHours()).toEqual(newPeakHours);
  });

  it('should enable/disable adaptive throttling', () => {
    indexingThrottler.setAdaptiveThrottling(false);
    // @ts-ignore - accessing private property for testing
    expect(indexingThrottler.adaptiveThrottling.enabled).toBe(false);
    
    indexingThrottler.setAdaptiveThrottling(true);
    // @ts-ignore - accessing private property for testing
    expect(indexingThrottler.adaptiveThrottling.enabled).toBe(true);
  });

  it('should enable/disable burst protection', () => {
    indexingThrottler.setBurstProtection(false);
    // @ts-ignore - accessing private property for testing
    expect(indexingThrottler.burstProtection.enabled).toBe(false);
    
    indexingThrottler.setBurstProtection(true);
    // @ts-ignore - accessing private property for testing
    expect(indexingThrottler.burstProtection.enabled).toBe(true);
  });

  it('should set burst threshold', () => {
    const newThreshold = 20;
    indexingThrottler.setBurstThreshold(newThreshold);
    // @ts-ignore - accessing private property for testing
    expect(indexingThrottler.burstProtection.threshold).toBe(newThreshold);
  });

  it('should set burst delay', () => {
    const newDelay = 3000;
    indexingThrottler.setBurstDelay(newDelay);
    // @ts-ignore - accessing private property for testing
    expect(indexingThrottler.burstProtection.burstDelay).toBe(newDelay);
  });

  it('should set cooldown period', () => {
    const newPeriod = 10000;
    indexingThrottler.setCooldownPeriod(newPeriod);
    // @ts-ignore - accessing private property for testing
    expect(indexingThrottler.burstProtection.cooldownPeriod).toBe(newPeriod);
  });

  it('should apply throttling delay', async () => {
    // Mock Date to simulate peak time
    const mockDate = new Date('2023-01-01T10:00:00Z'); // 10 AM, peak time
    jest.useFakeTimers().setSystemTime(mockDate);
    
    const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
    
    // Test with a small delay to avoid long test times
    // @ts-ignore - accessing private property for testing
    indexingThrottler.peakThrottleDelay = 10;
    
    const startTime = Date.now();
    await indexingThrottler.applyThrottling();
    const endTime = Date.now();
    
    // Should have waited for at least some time
    expect(endTime - startTime).toBeGreaterThanOrEqual(10);
    
    consoleLogSpy.mockRestore();
    jest.useRealTimers();
  }, 10000);

  it('should reset metrics periodically', () => {
    // Record some metrics
    indexingThrottler.recordRequest();
    indexingThrottler.recordError();
    
    // @ts-ignore - accessing private property for testing
    expect(indexingThrottler.trafficMetrics.requestCount).toBe(1);
    // @ts-ignore - accessing private property for testing
    expect(indexingThrottler.trafficMetrics.errorCount).toBe(1);
    
    // @ts-ignore - accessing private method for testing
    indexingThrottler.resetMetrics();
    
    // @ts-ignore - accessing private property for testing
    expect(indexingThrottler.trafficMetrics.requestCount).toBe(0);
    // @ts-ignore - accessing private property for testing
    expect(indexingThrottler.trafficMetrics.errorCount).toBe(0);
  });

  it('should handle burst cooldown period', () => {
    // Record enough requests to trigger burst
    for (let i = 0; i < 6; i++) {
      indexingThrottler.recordRequest();
    }
    
    // Trigger burst
    expect(indexingThrottler.isTrafficBurst()).toBe(true);
    
    // Set last burst time to simulate cooldown
    // @ts-ignore - accessing private property for testing
    indexingThrottler.burstProtection.lastBurstTime = new Date(Date.now() - 1000); // 1 second ago
    
    // Should not trigger burst during cooldown
    expect(indexingThrottler.isTrafficBurst()).toBe(false);
  });

  it('should handle error rate calculation with zero requests', () => {
    // @ts-ignore - accessing private property for testing
    indexingThrottler.trafficMetrics.requestCount = 0;
    // @ts-ignore - accessing private property for testing
    indexingThrottler.trafficMetrics.errorCount = 0;
    
    const status = indexingThrottler.getThrottlingStatus();
    expect(status.errorRate).toBe(0);
  });

  it('should respect max delay in adaptive throttling', () => {
    // Record requests with very high error rate
    for (let i = 0; i < 10; i++) {
      indexingThrottler.recordRequest();
    }
    
    for (let i = 0; i < 5; i++) {
      indexingThrottler.recordError();
    }
    
    const delay = indexingThrottler.getThrottleDelay();
    // @ts-ignore - accessing private property for testing
    expect(delay).toBeLessThanOrEqual(indexingThrottler.adaptiveThrottling.maxDelay);
  });
});