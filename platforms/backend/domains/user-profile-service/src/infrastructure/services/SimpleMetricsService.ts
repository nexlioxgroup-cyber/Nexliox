import { MetricsService } from '../../application/services/MetricsService';

export class SimpleMetricsService implements MetricsService {
  private profileReadLatency: number[] = [];
  private profileUpdateCount: number = 0;
  private followCount: number = 0;
  private kycTurnaroundTimes: number[] = [];
  private rateLimitHitCount: number = 0;

  recordProfileReadLatency(latency: number): void {
    this.profileReadLatency.push(latency);
    // Keep only the last 1000 measurements to prevent memory issues
    if (this.profileReadLatency.length > 1000) {
      this.profileReadLatency.shift();
    }
  }
  
  incrementProfileUpdateCount(): void {
    this.profileUpdateCount++;
  }
  
  incrementFollowCount(): void {
    this.followCount++;
  }
  
  recordKYCTurnaroundTime(turnaroundTime: number): void {
    this.kycTurnaroundTimes.push(turnaroundTime);
    // Keep only the last 1000 measurements to prevent memory issues
    if (this.kycTurnaroundTimes.length > 1000) {
      this.kycTurnaroundTimes.shift();
    }
  }
  
  incrementRateLimitHitCount(): void {
    this.rateLimitHitCount++;
  }
  
  getMetrics(): string {
    const metrics: string[] = [];
    
    // Profile read latency
    if (this.profileReadLatency.length > 0) {
      const avgLatency = this.profileReadLatency.reduce((a, b) => a + b, 0) / this.profileReadLatency.length;
      metrics.push(`# HELP profile_read_latency_seconds Profile read latency in seconds`);
      metrics.push(`# TYPE profile_read_latency_seconds gauge`);
      metrics.push(`profile_read_latency_seconds ${avgLatency.toFixed(6)}`);
    }
    
    // Profile update rate
    metrics.push(`# HELP profile_update_rate Profile update rate`);
    metrics.push(`# TYPE profile_update_rate counter`);
    metrics.push(`profile_update_rate ${this.profileUpdateCount}`);
    
    // Follow count
    metrics.push(`# HELP follow_count Follow count`);
    metrics.push(`# TYPE follow_count counter`);
    metrics.push(`follow_count ${this.followCount}`);
    
    // KYC turnaround time
    if (this.kycTurnaroundTimes.length > 0) {
      const avgTurnaround = this.kycTurnaroundTimes.reduce((a, b) => a + b, 0) / this.kycTurnaroundTimes.length;
      metrics.push(`# HELP kyc_turnaround_seconds KYC turnaround time in seconds`);
      metrics.push(`# TYPE kyc_turnaround_seconds gauge`);
      metrics.push(`kyc_turnaround_seconds ${avgTurnaround.toFixed(6)}`);
    }
    
    // Rate limit hits
    metrics.push(`# HELP profile_edit_rate_limit_hits Profile edit rate limit hits`);
    metrics.push(`# TYPE profile_edit_rate_limit_hits counter`);
    metrics.push(`profile_edit_rate_limit_hits ${this.rateLimitHitCount}`);
    
    return metrics.join('\n') + '\n';
  }
}