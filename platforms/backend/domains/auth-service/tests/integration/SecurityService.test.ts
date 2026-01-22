import { SecurityServiceImpl } from "../../src/infrastructure/services/SecurityServiceImpl";

describe("SecurityServiceImpl Integration", () => {
  let securityService: SecurityServiceImpl;

  beforeEach(() => {
    securityService = new SecurityServiceImpl();
  });

  describe("IP Hashing", () => {
    it("should hash IP addresses consistently", () => {
      const ip = "192.168.1.1";

      // Hash the IP multiple times
      const hash1 = securityService.hashIP(ip);
      const hash2 = securityService.hashIP(ip);

      // Should produce the same hash
      expect(hash1).toBe(hash2);
      expect(hash1).toMatch(/^[a-f0-9]{64}$/); // SHA-256 hex string
    });

    it("should produce different hashes for different IPs", () => {
      const ip1 = "192.168.1.1";
      const ip2 = "192.168.1.2";

      const hash1 = securityService.hashIP(ip1);
      const hash2 = securityService.hashIP(ip2);

      // Should produce different hashes
      expect(hash1).not.toBe(hash2);
    });
  });

  describe("User Agent Hashing", () => {
    it("should hash user agents consistently", () => {
      const userAgent =
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36";

      // Hash the user agent multiple times
      const hash1 = securityService.hashUserAgent(userAgent);
      const hash2 = securityService.hashUserAgent(userAgent);

      // Should produce the same hash
      expect(hash1).toBe(hash2);
      expect(hash1).toMatch(/^[a-f0-9]{64}$/); // SHA-256 hex string
    });

    it("should produce different hashes for different user agents", () => {
      const userAgent1 =
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36";
      const userAgent2 =
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36";

      const hash1 = securityService.hashUserAgent(userAgent1);
      const hash2 = securityService.hashUserAgent(userAgent2);

      // Should produce different hashes
      expect(hash1).not.toBe(hash2);
    });
  });

  describe("Device ID Generation", () => {
    it("should generate unique device IDs", () => {
      // Generate multiple device IDs
      const deviceId1 = securityService.generateDeviceId();
      const deviceId2 = securityService.generateDeviceId();
      const deviceId3 = securityService.generateDeviceId();

      // Should all be different
      expect(deviceId1).not.toBe(deviceId2);
      expect(deviceId1).not.toBe(deviceId3);
      expect(deviceId2).not.toBe(deviceId3);

      // Should be valid UUIDs
      expect(deviceId1).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
      );
    });
  });

  describe("Fraud Detection Integration", () => {
    it("should integrate with fraud detection systems", async () => {
      // In a real implementation, this would check against actual fraud patterns
      // For now, we're testing the interface
      const isSuspicious = await securityService.isSuspiciousActivity(
        "192.168.1.1",
        "user-123",
      );
      expect(isSuspicious).toBe(false); // Placeholder implementation

      const hasFraudPatterns =
        await securityService.detectFraudPatterns("user-123");
      expect(hasFraudPatterns).toBe(false); // Placeholder implementation
    });
  });

  describe("Performance", () => {
    it("should have reasonable hashing performance", () => {
      const ip = "192.168.1.1";
      const userAgent =
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36";

      // Measure IP hashing performance
      const ipStart = Date.now();
      const ipHash = securityService.hashIP(ip);
      const ipEnd = Date.now();

      expect(ipEnd - ipStart).toBeLessThan(10); // Should be very fast

      // Measure user agent hashing performance
      const uaStart = Date.now();
      const uaHash = securityService.hashUserAgent(userAgent);
      const uaEnd = Date.now();

      expect(uaEnd - uaStart).toBeLessThan(10); // Should be very fast

      // Verify hashes are valid
      expect(ipHash).toMatch(/^[a-f0-9]{64}$/);
      expect(uaHash).toMatch(/^[a-f0-9]{64}$/);
    });

    it("should generate device IDs quickly", () => {
      const start = Date.now();
      const deviceId = securityService.generateDeviceId();
      const end = Date.now();

      expect(end - start).toBeLessThan(5); // Should be very fast
      expect(deviceId).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
      );
    });
  });
});