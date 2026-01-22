import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { IndexingThrottler } from '../../src/infrastructure/throttling/IndexingThrottler';

// Mock the config
jest.mock('../../src/bootstrap/config', () => ({
  getConfig: () => ({
    peakHours: [9, 10, 11, 12, 13, 14, 15, 16, 17],
    baseThrottleDelay: 0,
    peakThrottleDelay: 1000,
  }),
}));

describe('IndexingThrottling', () => {
  let indexingThrottler: IndexingThrottler;

  beforeEach(() => {
    indexingThrottler = new IndexingThrottler();
  });

  it('should identify peak time correctly', () => {
    // Mock Date to return a specific hour
    const mockDate = new Date();
    mockDate.setHours(10); // 10 AM - peak time
    jest.spyOn(global.Date, 'now').mockImplementation(() => mockDate.getTime());
    
    expect(indexingThrottler.isPeakTime()).toBe(true);
    
    // Restore original Date implementation
    jest.restoreAllMocks();
  });

  it('should identify non-peak time correctly', () => {
    // Mock Date to return a specific hour
    const mockDate = new Date();
    mockDate.setHours(22); // 10 PM - non-peak time
    jest.spyOn(global.Date, 'now').mockImplementation(() => mockDate.getTime());
    
    expect(indexingThrottler.isPeakTime()).toBe(false);
    
    // Restore original Date implementation
    jest.restoreAllMocks();
  });

  it('should return appropriate throttle delay based on time', () => {
    // Mock Date to return a peak hour
    const mockDate = new Date();
    mockDate.setHours(10); // 10 AM - peak time
    jest.spyOn(global.Date, 'now').mockImplementation(() => mockDate.getTime());
    
    expect(indexingThrottler.getThrottleDelay()).toBe(1000); // peak delay
    
    // Restore original Date implementation
    jest.restoreAllMocks();
    
    // Mock Date to return a non-peak hour
    const mockDate2 = new Date();
    mockDate2.setHours(22); // 10 PM - non-peak time
    jest.spyOn(global.Date, 'now').mockImplementation(() => mockDate2.getTime());
    
    expect(indexingThrottler.getThrottleDelay()).toBe(0); // base delay
    
    // Restore original Date implementation
    jest.restoreAllMocks();
  });

  it('should apply throttling delay during peak time', async () => {
    // Mock Date to return a peak hour
    const mockDate = new Date();
    mockDate.setHours(10); // 10 AM - peak time
    jest.spyOn(global.Date, 'now').mockImplementation(() => mockDate.getTime());
    
    // Mock setTimeout to immediately call the callback
    const setTimeoutSpy = jest.spyOn(global, 'setTimeout').mockImplementation((callback: any) => {
      callback();
      return 1 as any;
    });
    
    await indexingThrottler.applyThrottling();
    
    expect(setTimeoutSpy).toHaveBeenCalledWith(expect.any(Function), 1000);
    
    // Restore original implementations
    jest.restoreAllMocks();
  });

  it('should not apply throttling delay during non-peak time', async () => {
    // Mock Date to return a non-peak hour
    const mockDate = new Date();
    mockDate.setHours(22); // 10 PM - non-peak time
    jest.spyOn(global.Date, 'now').mockImplementation(() => mockDate.getTime());
    
    const setTimeoutSpy = jest.spyOn(global, 'setTimeout');
    
    await indexingThrottler.applyThrottling();
    
    expect(setTimeoutSpy).not.toHaveBeenCalled();
    
    // Restore original implementations
    jest.restoreAllMocks();
  });

  it('should return correct throttling status', () => {
    // Mock Date to return a peak hour
    const mockDate = new Date();
    mockDate.setHours(10); // 10 AM - peak time
    jest.spyOn(global.Date, 'now').mockImplementation(() => mockDate.getTime());
    
    const status = indexingThrottler.getThrottlingStatus();
    
    expect(status).toEqual({
      isPeakTime: true,
      baseDelay: 0,
      peakDelay: 1000,
      currentDelay: 1000,
    });
    
    // Restore original Date implementation
    jest.restoreAllMocks();
  });

  it('should allow updating peak hours', () => {
    indexingThrottler.setPeakHours([18, 19, 20]);
    expect(indexingThrottler.getPeakHours()).toEqual([18, 19, 20]);
  });
});