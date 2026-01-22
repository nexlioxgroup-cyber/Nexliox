export interface SecurityService {
  hashIP(ip: string): string;
  hashUserAgent(userAgent: string): string;
  generateDeviceId(): string;
  isSuspiciousActivity(ip: string, userId: string): Promise<boolean>;
  detectFraudPatterns(userId: string): Promise<boolean>;
}
