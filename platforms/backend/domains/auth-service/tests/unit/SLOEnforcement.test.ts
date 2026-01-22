import { readFileSync } from "fs";
import { join } from "path";

describe("SLO Enforcement", () => {
  describe("SLO Alerting Rules", () => {
    test("should have Auth Request Latency SLO alert defined", () => {
      const alertRulesPath = join(
        __dirname,
        "../../observability/alerts/auth-alerts.yml",
      );
      const content = readFileSync(alertRulesPath, "utf8");

      expect(content).toContain("AuthRequestLatencySLOViolation");
      expect(content).toContain(
        "histogram_quantile(0.99, rate(auth_latency_seconds_bucket[5m])) > 0.2",
      );
      expect(content).toContain("for: 2m");
    });

    test("should have OTP Delivery Success Rate SLO alert defined", () => {
      const alertRulesPath = join(
        __dirname,
        "../../observability/alerts/auth-alerts.yml",
      );
      const content = readFileSync(alertRulesPath, "utf8");

      expect(content).toContain("OTPDeliverySuccessRateSLOViolation");
      expect(content).toContain(
        "(rate(auth_otp_sent_total[5m]) - rate(auth_otp_delivery_failure_total[5m])) / rate(auth_otp_sent_total[5m]) < 0.995",
      );
      expect(content).toContain("for: 5m");
    });

    test("should have Token Refresh Latency SLO alert defined", () => {
      const alertRulesPath = join(
        __dirname,
        "../../observability/alerts/auth-alerts.yml",
      );
      const content = readFileSync(alertRulesPath, "utf8");

      expect(content).toContain("TokenRefreshLatencySLOViolation");
      expect(content).toContain(
        'histogram_quantile(0.95, rate(auth_latency_seconds_bucket{operation="refresh_token"}[5m])) > 0.15',
      );
      expect(content).toContain("for: 2m");
    });

    test("should have Account Lock Detection SLO alert defined", () => {
      const alertRulesPath = join(
        __dirname,
        "../../observability/alerts/auth-alerts.yml",
      );
      const content = readFileSync(alertRulesPath, "utf8");

      expect(content).toContain("AccountLockDetectionSLOViolation");
      expect(content).toContain("rate(auth_account_lock_total[5m]) > 0.2");
      expect(content).toContain("for: 1m");
    });
  });
});
