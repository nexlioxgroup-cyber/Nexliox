import { createHash } from 'crypto';

export interface SecurityEvent {
  id: string;
  timestamp: number;
  eventType: string;
  sourceIp: string;
  userAgent: string;
  userId?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  details: any;
}

export interface ThreatIntelFeed {
  ipAddresses: Set<string>;
  userAgentPatterns: RegExp[];
  suspiciousPatterns: RegExp[];
}

export class ThreatDetectionService {
  private threatIntelFeeds: ThreatIntelFeed[];
  private blockedIPs: Set<string>;
  private suspiciousActivityLog: Map<string, number>; // IP -> count
  private rateLimitThreshold: number;

  constructor(rateLimitThreshold: number = 100) {
    this.threatIntelFeeds = [];
    this.blockedIPs = new Set();
    this.suspiciousActivityLog = new Map();
    this.rateLimitThreshold = rateLimitThreshold;
    
    // Initialize with some basic threat intel
    this.initializeBasicThreatIntel();
  }

  private initializeBasicThreatIntel(): void {
    const basicFeed: ThreatIntelFeed = {
      ipAddresses: new Set([
        '192.168.1.100', // Example malicious IP
        '10.0.0.1'        // Another example
      ]),
      userAgentPatterns: [
        /malicious-bot/i,
        /scanner/i,
        /exploit/i
      ],
      suspiciousPatterns: [
        /\.\.\/\.\./i,     // Directory traversal
        /<script>/i,       // Basic XSS
        /union\s+select/i  // Basic SQL injection
      ]
    };
    
    this.threatIntelFeeds.push(basicFeed);
  }

  async analyzeSecurityEvent(event: SecurityEvent): Promise<boolean> {
    let isThreat = false;
    let threatReasons: string[] = [];

    // Check against threat intel feeds
    for (const feed of this.threatIntelFeeds) {
      if (feed.ipAddresses.has(event.sourceIp)) {
        isThreat = true;
        threatReasons.push(`IP ${event.sourceIp} is in threat intel feed`);
      }

      if (event.userAgent) {
        for (const pattern of feed.userAgentPatterns) {
          if (pattern.test(event.userAgent)) {
            isThreat = true;
            threatReasons.push(`User agent matches suspicious pattern: ${pattern}`);
          }
        }
      }

      // Check details for suspicious patterns
      const detailsString = JSON.stringify(event.details || {});
      for (const pattern of feed.suspiciousPatterns) {
        if (pattern.test(detailsString)) {
          isThreat = true;
          threatReasons.push(`Event details match suspicious pattern: ${pattern}`);
        }
      }
    }

    // Check for rate limiting violations
    const currentCount = this.suspiciousActivityLog.get(event.sourceIp) || 0;
    if (currentCount > this.rateLimitThreshold) {
      isThreat = true;
      threatReasons.push(`Rate limit exceeded (${currentCount} events from IP)`);
    }

    // Log the event
    await this.logSecurityEvent(event, isThreat, threatReasons);

    // Update suspicious activity log
    this.suspiciousActivityLog.set(event.sourceIp, currentCount + 1);

    // If this is a threat, consider blocking the IP
    if (isThreat && currentCount > this.rateLimitThreshold * 2) {
      this.blockIP(event.sourceIp);
    }

    return isThreat;
  }

  private async logSecurityEvent(event: SecurityEvent, isThreat: boolean, reasons: string[]): Promise<void> {
    const logEntry = {
      eventId: event.id,
      timestamp: event.timestamp,
      eventType: event.eventType,
      sourceIp: event.sourceIp,
      isThreat,
      threatReasons: reasons,
      severity: event.severity
    };

    console.log('Security Event:', JSON.stringify(logEntry));

    // In a real implementation, this would send to a SIEM or logging system
    // For now, we'll just log to console
  }

  async updateThreatIntelFeed(feed: ThreatIntelFeed): Promise<void> {
    this.threatIntelFeeds.push(feed);
  }

  isIPBlocked(ip: string): boolean {
    return this.blockedIPs.has(ip);
  }

  private blockIP(ip: string): void {
    this.blockedIPs.add(ip);
    console.warn(`Blocked IP address: ${ip}`);
  }

  async getReputationScore(ip: string): Promise<number> {
    // Simple reputation scoring based on activity
    const activityCount = this.suspiciousActivityLog.get(ip) || 0;
    
    // Normalize score between 0-100 (higher is worse)
    const score = Math.min(100, (activityCount / this.rateLimitThreshold) * 100);
    return score;
  }

  async generateThreatReport(timeWindowMs: number = 3600000): Promise<any> {
    const now = Date.now();
    const windowStart = now - timeWindowMs;
    
    // Filter events in the time window
    // In a real implementation, this would query a database
    // For now, we'll return a placeholder
    
    return {
      reportGenerated: new Date().toISOString(),
      timeWindow: {
        start: new Date(windowStart).toISOString(),
        end: new Date(now).toISOString()
      },
      totalEvents: this.suspiciousActivityLog.size,
      blockedIPs: Array.from(this.blockedIPs),
      threatCount: Array.from(this.suspiciousActivityLog.values()).filter(count => count > this.rateLimitThreshold).length
    };
  }

  async resetSuspiciousActivity(ip?: string): Promise<void> {
    if (ip) {
      this.suspiciousActivityLog.delete(ip);
    } else {
      this.suspiciousActivityLog.clear();
    }
  }
}