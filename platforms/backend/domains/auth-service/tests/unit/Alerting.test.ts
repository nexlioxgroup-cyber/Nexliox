import { readFileSync } from "fs";
import { join } from "path";

describe("Alerting Mechanisms", () => {
  describe("Alerting Configuration Validation", () => {
    test("should validate alerting rules file exists and is readable", () => {
      const alertRulesPath = join(
        __dirname,
        "../../observability/alerts/auth-alerts.yml",
      );

      // This will throw if file doesn't exist or isn't readable
      expect(() => {
        const content = readFileSync(alertRulesPath, "utf8");
        expect(content).toContain("apiVersion: monitoring.coreos.com/v1");
        expect(content).toContain("kind: PrometheusRule");
      }).not.toThrow();
    });

    test("should contain all required alert types", () => {
      const alertRulesPath = join(
        __dirname,
        "../../observability/alerts/auth-alerts.yml",
      );
      const content = readFileSync(alertRulesPath, "utf8");

      // Service Availability
      expect(content).toContain("AuthServiceDown");

      // Authentication Security
      expect(content).toContain("HighFailedLoginRate");
      expect(content).toContain("BruteForceAttackDetected");
      expect(content).toContain("AccountLockoutRateHigh");

      // OTP Monitoring
      expect(content).toContain("HighOTPDeliveryFailureRate");
      expect(content).toContain("OTPBounceRateHigh");
      expect(content).toContain("OTPExpiredRateHigh");

      // Token Management
      expect(content).toContain("HighTokenRefreshErrorRate");
      expect(content).toContain("HighRefreshTokenRotationFailures");

      // User Management
      expect(content).toContain("HighSignupFailureRate");
      expect(content).toContain("SuspiciousSignupActivity");
      expect(content).toContain("HighUserTierUpgradeRate");
      expect(content).toContain("HighUserVerificationRate");

      // 2FA
      expect(content).toContain("HighTwoFactorAuthFailureRate");
      expect(content).toContain("TwoFactorAuthBypassAttempts");

      // Password Management
      expect(content).toContain("HighPasswordResetRequestRate");
      expect(content).toContain("HighPasswordResetFailureRate");

      // Device Management
      expect(content).toContain("HighDeviceContactSaveRate");

      // Account Operations
      expect(content).toContain("HighAccountMergeRequestRate");
      expect(content).toContain("HighManualAccountMergeReviewRate");

      // Audit & Compliance
      expect(content).toContain("HighAuditLogRate");

      // Rate Limiting
      expect(content).toContain("HighRateLimitExceededRate");

      // Performance Monitoring
      expect(content).toContain("HighAuthLatency");
      expect(content).toContain("CriticalAuthLatency");
      expect(content).toContain("HighMemoryUsage");
      expect(content).toContain("HighCPUUsage");

      // Session Management
      expect(content).toContain("HighSessionCleanupRate");

      // Infrastructure Monitoring
      expect(content).toContain("DatabaseConnectionIssues");
    });

    test("should have appropriate severity levels defined", () => {
      const alertRulesPath = join(
        __dirname,
        "../../observability/alerts/auth-alerts.yml",
      );
      const content = readFileSync(alertRulesPath, "utf8");

      // Should have critical severity alerts
      expect(content).toContain("severity: critical");

      // Should have warning severity alerts
      expect(content).toContain("severity: warning");
    });

    test("should have reasonable time windows for alerts", () => {
      const alertRulesPath = join(
        __dirname,
        "../../observability/alerts/auth-alerts.yml",
      );
      const content = readFileSync(alertRulesPath, "utf8");

      // Should have various time windows
      expect(content).toContain("for: 30s");
      expect(content).toContain("for: 1m");
      expect(content).toContain("for: 5m");
    });
  });
});
