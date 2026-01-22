import { readFileSync } from "fs";
import { join } from "path";

describe("SLO Enforcement Integration", () => {
  describe("SLO Documentation", () => {
    test("should have SLO monitoring documentation", () => {
      const docsPath = join(__dirname, "../../observability/SLO_MONITORING.md");
      const docsContent = readFileSync(docsPath, "utf8");

      expect(docsContent).toContain("# Auth Service SLO Monitoring");
      expect(docsContent).toContain("Auth Request Latency");
      expect(docsContent).toContain("OTP Delivery Success Rate");
      expect(docsContent).toContain("Token Refresh Latency");
      expect(docsContent).toContain("Account Lock Detection");
    });

    test("should document all SLO definitions", () => {
      const docsPath = join(__dirname, "../../observability/SLO_MONITORING.md");
      const docsContent = readFileSync(docsPath, "utf8");

      // Check that all SLOs are documented
      expect(docsContent).toContain("99th percentile < 200ms");
      expect(docsContent).toContain("> 99.5%");
      expect(docsContent).toContain("95th percentile < 150ms");
      expect(docsContent).toContain("Detection within 5 seconds");
    });
  });

  describe("SLO Alerting Integration", () => {
    test("should have SLO alerts integrated with main alerting rules", () => {
      const alertRulesPath = join(
        __dirname,
        "../../observability/alerts/auth-alerts.yml",
      );
      const content = readFileSync(alertRulesPath, "utf8");

      // Check that SLO section exists
      expect(content).toContain("# SLO Enforcement Alerts");

      // Check that all SLO alerts are present
      expect(content).toContain("AuthRequestLatencySLOViolation");
      expect(content).toContain("OTPDeliverySuccessRateSLOViolation");
      expect(content).toContain("TokenRefreshLatencySLOViolation");
      expect(content).toContain("AccountLockDetectionSLOViolation");
    });
  });
});
