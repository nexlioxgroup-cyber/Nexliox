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

describe("RateLimiting", () => {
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

  describe("General Operation Rate Limiting", () => {
    it("should allow login when under limit", async () => {
      // Mock Redis response to indicate under limit
      mockRedisClient.get.mockResolvedValue("5"); // 5 attempts for login

      const result = await rateLimitService.canPerformOperation(
        "+1234567890",
        "login",
      );

      expect(result).toBe(true);
    });

    it("should block login when over limit", async () => {
      // Mock Redis response to indicate over limit
      mockRedisClient.get.mockResolvedValue("15"); // 15 attempts for login (over limit of 10)

      const result = await rateLimitService.canPerformOperation(
        "+1234567890",
        "login",
      );

      expect(result).toBe(false);
    });

    it("should allow signup when under limit", async () => {
      // Mock Redis response to indicate under limit
      mockRedisClient.get.mockResolvedValue("3"); // 3 attempts for signup

      const result = await rateLimitService.canPerformOperation(
        "+1234567890",
        "signup",
      );

      expect(result).toBe(true);
    });

    it("should block signup when over limit", async () => {
      // Mock Redis response to indicate over limit
      mockRedisClient.get.mockResolvedValue("10"); // 10 attempts for signup (over limit of 5)

      const result = await rateLimitService.canPerformOperation(
        "+1234567890",
        "signup",
      );

      expect(result).toBe(false);
    });

    it("should record operation and set expiration for first attempt", async () => {
      mockRedisClient.incr.mockResolvedValue(1); // First attempt

      await rateLimitService.recordOperation("+1234567890", "login");

      // Verify incr was called
      expect(mockRedisClient.incr).toHaveBeenCalledWith(
        "auth_login:+1234567890",
      );

      // Verify expire was called for first attempt
      expect(mockRedisClient.expire).toHaveBeenCalledWith(
        "auth_login:+1234567890",
        3600,
      );
    });

    it("should record operation without setting expiration for subsequent attempts", async () => {
      mockRedisClient.incr.mockResolvedValue(2); // Second attempt

      await rateLimitService.recordOperation("+1234567890", "login");

      // Verify incr was called
      expect(mockRedisClient.incr).toHaveBeenCalledWith(
        "auth_login:+1234567890",
      );

      // Verify expire was NOT called for subsequent attempts
      expect(mockRedisClient.expire).not.toHaveBeenCalled();
    });

    it("should return operations remaining", async () => {
      // Mock Redis response
      mockRedisClient.get.mockResolvedValue("3"); // 3 attempts for login

      const result = await rateLimitService.getOperationsRemaining(
        "+1234567890",
        "login",
      );

      // Login limit is 10, so 10 - 3 = 7 remaining
      expect(result).toBe(7);
    });

    it("should return zero operations remaining when over limit", async () => {
      // Mock Redis response
      mockRedisClient.get.mockResolvedValue("15"); // 15 attempts for login

      const result = await rateLimitService.getOperationsRemaining(
        "+1234567890",
        "login",
      );

      // Login limit is 10, so max(0, 10 - 15) = 0 remaining
      expect(result).toBe(0);
    });
  });

  describe("OTP Rate Limiting", () => {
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

    it("should not set expiration for subsequent OTP requests", async () => {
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
