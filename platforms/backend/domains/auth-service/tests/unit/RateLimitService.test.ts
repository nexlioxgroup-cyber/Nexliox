import { RedisRateLimitService } from "../../src/infrastructure/services/RedisRateLimitService";
import { createClient } from "redis";

// Mock Redis client
jest.mock("redis", () => ({
  createClient: jest.fn().mockReturnValue({
    connect: jest.fn().mockReturnValue(Promise.resolve()),
    get: jest.fn(),
    incr: jest.fn(),
    expire: jest.fn(),
  }),
}));

describe("RateLimitService", () => {
  let rateLimitService: RedisRateLimitService;
  let mockRedisClient: any;

  beforeEach(() => {
    mockRedisClient = {
      connect: jest.fn().mockReturnValue(Promise.resolve()),
      get: jest.fn(),
      incr: jest.fn(),
      expire: jest.fn(),
    };

    (createClient as jest.Mock).mockReturnValue(mockRedisClient);
    rateLimitService = new RedisRateLimitService("redis://localhost:6379");
  });

  describe("canRequestOTP", () => {
    it("should allow OTP request when under limits", async () => {
      // Mock Redis responses to indicate under limits
      mockRedisClient.get.mockImplementation(async (key: string) => {
        if (key === "otp_phone:+1234567890") {
          return "2"; // 2 attempts for phone
        }
        if (key === "otp_ip:192.168.1.1") {
          return "15"; // 15 attempts for IP
        }
        return "0";
      });

      const result = await rateLimitService.canRequestOTP(
        "+1234567890",
        "192.168.1.1",
      );

      expect(result.canRequest).toBe(true);
      expect(result.reason).toBeUndefined();
    });

    it("should block OTP request when phone limit exceeded", async () => {
      // Mock Redis responses to indicate phone limit exceeded
      mockRedisClient.get.mockImplementation(async (key: string) => {
        if (key === "otp_phone:+1234567890") {
          return "5"; // 5 attempts for phone (at limit)
        }
        if (key === "otp_ip:192.168.1.1") {
          return "15"; // 15 attempts for IP
        }
        return "0";
      });

      const result = await rateLimitService.canRequestOTP(
        "+1234567890",
        "192.168.1.1",
      );

      expect(result.canRequest).toBe(false);
      expect(result.reason).toBe("Too many OTP requests for this phone number");
    });

    it("should block OTP request when IP limit exceeded", async () => {
      // Mock Redis responses to indicate IP limit exceeded
      mockRedisClient.get.mockImplementation(async (key: string) => {
        if (key === "otp_phone:+1234567890") {
          return "2"; // 2 attempts for phone
        }
        if (key === "otp_ip:192.168.1.1") {
          return "30"; // 30 attempts for IP (at limit)
        }
        return "0";
      });

      const result = await rateLimitService.canRequestOTP(
        "+1234567890",
        "192.168.1.1",
      );

      expect(result.canRequest).toBe(false);
      expect(result.reason).toBe("Too many OTP requests from this IP address");
    });
  });

  describe("recordOTPRequest", () => {
    it("should record OTP request for both phone and IP", async () => {
      mockRedisClient.incr.mockImplementation(async (key: string) => {
        if (key === "otp_phone:+1234567890") {
          return 1; // First request for phone
        }
        if (key === "otp_ip:192.168.1.1") {
          return 1; // First request for IP
        }
        return 0;
      });

      await rateLimitService.recordOTPRequest("+1234567890", "192.168.1.1");

      // Verify incr was called for both phone and IP
      expect(mockRedisClient.incr).toHaveBeenCalledWith(
        "otp_phone:+1234567890",
      );
      expect(mockRedisClient.incr).toHaveBeenCalledWith("otp_ip:192.168.1.1");

      // Verify expire was called for both phone and IP (first request)
      expect(mockRedisClient.expire).toHaveBeenCalledWith(
        "otp_phone:+1234567890",
        3600,
      );
      expect(mockRedisClient.expire).toHaveBeenCalledWith(
        "otp_ip:192.168.1.1",
        3600,
      );
    });

    it("should not set expiration for subsequent requests", async () => {
      mockRedisClient.incr.mockImplementation(async (key: string) => {
        if (key === "otp_phone:+1234567890") {
          return 2; // Second request for phone
        }
        if (key === "otp_ip:192.168.1.1") {
          return 3; // Third request for IP
        }
        return 0;
      });

      await rateLimitService.recordOTPRequest("+1234567890", "192.168.1.1");

      // Verify incr was called for both phone and IP
      expect(mockRedisClient.incr).toHaveBeenCalledWith(
        "otp_phone:+1234567890",
      );
      expect(mockRedisClient.incr).toHaveBeenCalledWith("otp_ip:192.168.1.1");

      // Verify expire was NOT called for subsequent requests
      expect(mockRedisClient.expire).not.toHaveBeenCalled();
    });
  });
});
