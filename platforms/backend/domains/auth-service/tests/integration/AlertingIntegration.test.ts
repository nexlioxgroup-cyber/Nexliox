import { readFileSync } from "fs";
import { join } from "path";

describe("Alerting Integration", () => {
  describe("Alerting Configuration Validation", () => {
    test("should validate alerting rules syntax", () => {
      // Read the alerting rules file
      const alertRulesPath = join(
        __dirname,
        "../../observability/alerts/auth-alerts.yml",
      );
      const alertRulesContent = readFileSync(alertRulesPath, "utf8");

      // Check that the file contains required sections
      expect(alertRulesContent).toContain(
        "apiVersion: monitoring.coreos.com/v1",
      );
      expect(alertRulesContent).toContain("kind: PrometheusRule");
      expect(alertRulesContent).toContain("AuthServiceDown");
      expect(alertRulesContent).toContain("HighFailedLoginRate");
      expect(alertRulesContent).toContain("HighOTPDeliveryFailureRate");
      expect(alertRulesContent).toContain("HighTokenRefreshErrorRate");
      expect(alertRulesContent).toContain("HighSuspiciousActivityRate");
    });

    test("should have all critical security alerts defined", () => {
      const alertRulesPath = join(
        __dirname,
        "../../observability/alerts/auth-alerts.yml",
      );
      const alertRulesContent = readFileSync(alertRulesPath, "utf8");

      // Critical security alerts
      expect(alertRulesContent).toContain("AuthServiceDown");
      expect(alertRulesContent).toContain("BruteForceAttackDetected");
      expect(alertRulesContent).toContain("SuspiciousSignupActivity");
      expect(alertRulesContent).toContain("DatabaseConnectionIssues");
    });

    test("should have all performance monitoring alerts defined", () => {
      const alertRulesPath = join(
        __dirname,
        "../../observability/alerts/auth-alerts.yml",
      );
      const alertRulesContent = readFileSync(alertRulesPath, "utf8");

      // Performance monitoring alerts
      expect(alertRulesContent).toContain("HighAuthLatency");
      expect(alertRulesContent).toContain("CriticalAuthLatency");
      expect(alertRulesContent).toContain("HighMemoryUsage");
      expect(alertRulesContent).toContain("HighCPUUsage");
    });

    test("should have all business logic alerts defined", () => {
      const alertRulesPath = join(
        __dirname,
        "../../observability/alerts/auth-alerts.yml",
      );
      const alertRulesContent = readFileSync(alertRulesPath, "utf8");

      // Business logic alerts
      expect(alertRulesContent).toContain("HighUserTierUpgradeRate");
      expect(alertRulesContent).toContain("HighAccountMergeRequestRate");
      expect(alertRulesContent).toContain("HighAuditLogRate");
      expect(alertRulesContent).toContain("HighDeviceContactSaveRate");
    });
  });

  describe("Alerting Documentation", () => {
    test("should have comprehensive alerting documentation", () => {
      const docsPath = join(__dirname, "../../observability/ALERTING.md");
      const docsContent = readFileSync(docsPath, "utf8");

      expect(docsContent).toContain("# Auth Service Comprehensive Alerting");
      expect(docsContent).toContain("## Overview");
      expect(docsContent).toContain("## Alert Categories");
      expect(docsContent).toContain("## Alert Severity Levels");
      expect(docsContent).toContain("## Response Procedures");
    });

    test("should document all alert categories", () => {
      const docsPath = join(__dirname, "../../observability/ALERTING.md");
      const docsContent = readFileSync(docsPath, "utf8");

      // Check that all categories are documented
      expect(docsContent).toContain("Service Availability");
      expect(docsContent).toContain("Authentication Security");
      expect(docsContent).toContain("OTP (One-Time Password) Monitoring");
      expect(docsContent).toContain("Token Management");
      expect(docsContent).toContain("User Registration & Management");
      expect(docsContent).toContain("Two-Factor Authentication (2FA)");
      expect(docsContent).toContain("Password Management");
      expect(docsContent).toContain("Device Management");
      expect(docsContent).toContain("Account Operations");
      expect(docsContent).toContain("Audit & Compliance");
      expect(docsContent).toContain("Rate Limiting");
      expect(docsContent).toContain("Performance Monitoring");
      expect(docsContent).toContain("Session Management");
      expect(docsContent).toContain("Infrastructure Monitoring");
    });
  });
});
