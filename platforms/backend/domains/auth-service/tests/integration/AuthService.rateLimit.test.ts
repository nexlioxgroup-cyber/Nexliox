import { AuthServiceImpl } from "../../src/application/services/AuthServiceImpl";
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

// Mock other services that AuthService depends on
const mockUserRepository: any = {
  create: jest.fn(),
  findByPhone: jest.fn(),
  update: jest.fn(),
};

const mockAuthSessionRepository: any = {
  create: jest.fn(),
  delete: jest.fn(),
};

const mockRefreshTokenRepository: any = {
  create: jest.fn(),
  findByTokenHash: jest.fn(),
  update: jest.fn(),
};

const mockOTPRequestRepository: any = {
  create: jest.fn(),
  findByPhone: jest.fn(),
  delete: jest.fn(),
  update: jest.fn(),
};

const mockFailedLoginRepository: any = {
  create: jest.fn(),
  findByIdentifier: jest.fn(),
};

const mockDeviceContactRepository: any = {
  create: jest.fn(),
  findByUserId: jest.fn(),
};

const mockAccountMergeRepository: any = {
  create: jest.fn(),
  findById: jest.fn(),
  update: jest.fn(),
};

const mockTwoFactorAuthRepository: any = {
  createTwoFactorAuth: jest.fn(),
  findByUserId: jest.fn(),
  updateTwoFactorAuth: jest.fn(),
};

const mockPasswordService: any = {
  hashPassword: jest.fn(),
  verifyPassword: jest.fn(),
  validatePasswordStrength: jest.fn().mockReturnValue(true),
};

const mockTokenService: any = {
  generateAccessToken: jest.fn(),
  generateRefreshToken: jest.fn(),
  verifyRefreshToken: jest.fn(),
};

const mockOTPService: any = {
  generateOTP: jest.fn().mockReturnValue("123456"),
};

const mockSecurityService: any = {
  generateDeviceId: jest.fn(),
  hashIP: jest.fn(),
  hashUserAgent: jest.fn(),
};

describe("AuthService - Rate Limiting", () => {
  let authService: AuthServiceImpl;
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

    // Create service instances
    rateLimitService = new RedisRateLimitService("redis://localhost:6379");
    authService = new AuthServiceImpl(
      mockUserRepository,
      mockAuthSessionRepository,
      mockRefreshTokenRepository,
      mockOTPRequestRepository,
      mockFailedLoginRepository,
      mockDeviceContactRepository,
      mockAccountMergeRepository,
      mockTwoFactorAuthRepository,
      mockPasswordService,
      mockTokenService,
      mockOTPService,
      mockSecurityService,
    );

    // Set the rate limit service
    authService.setRateLimitService(rateLimitService);

    // Mock user repository to return no existing user
    mockUserRepository.findByPhone.mockResolvedValue(null);
    mockUserRepository.create.mockResolvedValue({
      id: "user-id",
      phone: "+1234567890",
      passwordHash: "hashed-password",
    });
  });

  describe("requestOTP", () => {
    it("should check OTP rate limits before requesting OTP", async () => {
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

      // Mock OTP request repository
      mockOTPRequestRepository.create.mockResolvedValue({
        id: "otp-request-id",
        phone: "+1234567890",
        codeHash: "hashed-code",
        attempts: 0,
        status: "pending",
        expiresAt: new Date(),
      });

      // Call the service method
      await authService.requestOTP("+1234567890", "192.168.1.1");

      // Verify that rate limiting methods were called
      expect(mockRedisClient.get).toHaveBeenCalledWith("otp_phone:+1234567890");
      expect(mockRedisClient.get).toHaveBeenCalledWith("otp_ip:192.168.1.1");

      // Verify that OTP request was recorded
      expect(mockRedisClient.incr).toHaveBeenCalledWith(
        "otp_phone:+1234567890",
      );
      expect(mockRedisClient.incr).toHaveBeenCalledWith("otp_ip:192.168.1.1");
    });

    it("should throw error when OTP rate limits are exceeded", async () => {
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

      // Expect the method to throw an error
      await expect(
        authService.requestOTP("+1234567890", "192.168.1.1"),
      ).rejects.toThrow("Too many OTP requests for this phone number");
    });
  });
});
