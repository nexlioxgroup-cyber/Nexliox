export interface MetricsService {
  /**
   * Record profile read latency
   * @param latency Latency in seconds
   */
  recordProfileReadLatency(latency: number): void;
  
  /**
   * Increment profile update counter
   */
  incrementProfileUpdateCount(): void;
  
  /**
   * Increment follow counter
   */
  incrementFollowCount(): void;
  
  /**
   * Record KYC turnaround time
   * @param turnaroundTime Turnaround time in seconds
   */
  recordKYCTurnaroundTime(turnaroundTime: number): void;
  
  /**
   * Increment rate limit hit counter
   */
  incrementRateLimitHitCount(): void;
  
  /**
   * Get metrics in Prometheus format
   */
  getMetrics(): string;
}