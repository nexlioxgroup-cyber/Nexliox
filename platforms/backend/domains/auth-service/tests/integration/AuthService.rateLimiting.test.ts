import { AuthServiceImpl } from "../../src/application/services/AuthServiceImpl";
import { RedisRateLimitService } from "../../src/infrastructure/services/RedisRateLimitService";
import {
  User,
  UserRole,
  KYCStatus,
  AccountStatus,
  UserTier,
} from "../../src/domain/models/User";
import { AuthSession } from "../../src/domain/models/AuthSession";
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
  findById: jest.fn(),
};

const mockAuthSessionRepository: any = {
  create: jest.fn(),
  delete: jest.fn(),
  findByUserId: jest.fn(),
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
  verifyAccessToken: jest.fn(),
};

const mockOTPService: any = {
  generateOTP: jest.fn().mockReturnValue("123456"),
};

const mockSecurityService: any = {
  generateDeviceId: jest.fn(),
  hashIP: jest.fn(),
  hashUserAgent: jest.fn(),
  isSuspiciousActivity: jest.fn().mockResolvedValue(false),
  detectFraudPatterns: jest.fn().mockResolvedValue(false),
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
  });

  describe("Signup Rate Limiting", () => {
    it("should check rate limits before registering user", async () => {
      // Mock Redis responses to indicate under limits
      mockRedisClient.get.mockResolvedValue("2"); // 2 attempts for signup

      // Mock user repository to return no existing user
      mockUserRepository.findByPhone.mockResolvedValue(null);
      mockUserRepository.create.mockResolvedValue({
        id: "user-id",
        phone: "+1234567890",
        passwordHash: "hashed-password",
        verified: false,
        kycStatus: KYCStatus.NOT_SUBMITTED,
        role: UserRole.USER,
        status: AccountStatus.ACTIVE,
        tier: UserTier.BASIC,
      });

      mockPasswordService.hashPassword.mockResolvedValue("hashed-password");

      // Mock rate limit service recordOperation
      mockRedisClient.incr.mockResolvedValue(3); // Third attempt
      mockRedisClient.expire.mockResolvedValue(undefined);

      // Call the service method
      await authService.registerUser("+1234567890", "StrongPassword123!");

      // Verify that rate limiting methods were called
      expect(mockRedisClient.get).toHaveBeenCalledWith(
        "auth_signup:+1234567890",
      );

      // Verify that signup was recorded for rate limiting
      expect(mockRedisClient.incr).toHaveBeenCalledWith(
        "auth_signup:+1234567890",
      );
    });

    it("should throw error when signup rate limits are exceeded", async () => {
      // Mock Redis responses to indicate signup limit exceeded
      mockRedisClient.get.mockResolvedValue("10"); // 10 attempts for signup (at limit of 5)

      // Mock user repository to return no existing user
      mockUserRepository.findByPhone.mockResolvedValue(null);

      // Expect the method to throw an error
      await expect(
        authService.registerUser("+1234567890", "StrongPassword123!"),
      ).rejects.toThrow("Signup rate limit exceeded");
    });
  });

  describe("Login Rate Limiting", () => {
    it("should check rate limits before authenticating user", async () => {
      // Mock Redis responses to indicate under limits
      mockRedisClient.get.mockResolvedValue("5"); // 5 attempts for login

      // Mock user repository
      const mockUser: User = {
        id: "user-id",
        phone: "+1234567890",
        email: "user@example.com",
        passwordHash: "hashed-password",
        verified: true,
        kycStatus: KYCStatus.VERIFIED,
        role: UserRole.USER,
        status: AccountStatus.ACTIVE,
        tier: UserTier.GOLD,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockUserRepository.findByPhone.mockResolvedValue(mockUser);
      mockPasswordService.verifyPassword.mockResolvedValue(true);

      // Mock session repository
      const mockSession: AuthSession = {
        id: "session-id",
        userId: "user-id",
        deviceId: "device-id",
        deviceMetadata: {
          userAgent: "user-agent",
          platform: "platform",
          browser: "browser",
          os: "os",
          deviceType: "device-type",
        },
        ipHash: "ip-hash",
        userAgentHash: "user-agent-hash",
        refreshTokenHash: "",
        expiresAt: new Date(Date.now() + 3600000),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockAuthSessionRepository.create.mockResolvedValue(mockSession);
      mockSecurityService.generateDeviceId.mockReturnValue("device-id");
      mockSecurityService.hashIP.mockReturnValue("ip-hash");
      mockSecurityService.hashUserAgent.mockReturnValue("user-agent-hash");

      // Call the service method
      await authService.authenticateUser(
        "+1234567890",
        "StrongPassword123!",
        "192.168.1.1",
      );

      // Verify that rate limiting methods were called
      expect(mockRedisClient.get).toHaveBeenCalledWith(
        "auth_login:+1234567890",
      );
    });

    it("should throw error when login rate limits are exceeded", async () => {
      // Mock Redis responses to indicate login limit exceeded
      mockRedisClient.get.mockResolvedValue("15"); // 15 attempts for login (at limit of 10)

      // Mock user repository
      const mockUser: User = {
        id: "user-id",
        phone: "+1234567890",
        email: "user@example.com",
        passwordHash: "hashed-password",
        verified: true,
        kycStatus: KYCStatus.VERIFIED,
        role: UserRole.USER,
        status: AccountStatus.ACTIVE,
        tier: UserTier.GOLD,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockUserRepository.findByPhone.mockResolvedValue(mockUser);

      // Expect the method to throw an error
      await expect(
        authService.authenticateUser(
          "+1234567890",
          "StrongPassword123!",
          "192.168.1.1",
        ),
      ).rejects.toThrow("Login rate limit exceeded");
    });
  });

  describe("OTP Rate Limiting", () => {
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

      // Mock rate limit service recordOTPRequest
      mockRedisClient.incr.mockImplementation(async (key: string) => {
        if (key === "otp_phone:+1234567890") {
          return 3; // Third request for phone
        }
        if (key === "otp_ip:192.168.1.1") {
          return 16; // Sixteenth request for IP
        }
        return 0;
      });
      mockRedisClient.expire.mockResolvedValue(undefined);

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

    it("should throw error when OTP rate limits are exceeded for phone", async () => {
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

    it("should throw error when OTP rate limits are exceeded for IP", async () => {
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

      // Expect the method to throw an error
      await expect(
        authService.requestOTP("+1234567890", "192.168.1.1"),
      ).rejects.toThrow("Too many OTP requests from this IP address");
    });
  });

  describe("Refresh Token Rate Limiting", () => {
    it("should check rate limits before refreshing token", async () => {
      // Mock Redis responses to indicate under limits
      mockRedisClient.get.mockResolvedValue("50"); // 50 attempts for refresh

      // Mock refresh token repository
      mockRefreshTokenRepository.findByTokenHash.mockResolvedValue({
        id: "refresh-token-id",
        userId: "user-id",
        tokenHash: "hashed-token",
        rotatedFrom: null,
        revokedAt: null,
        expiresAt: new Date(Date.now() + 3600000),
        createdAt: new Date(),
      });

      mockPasswordService.hashPassword.mockResolvedValue("hashed-token");
      mockRefreshTokenRepository.create.mockResolvedValue({
        id: "new-refresh-token-id",
        userId: "user-id",
        tokenHash: "new-hashed-token",
        rotatedFrom: "refresh-token-id",
        revokedAt: null,
        expiresAt: new Date(Date.now() + 3600000),
        createdAt: new Date(),
      });

      mockUserRepository.findById.mockResolvedValue({
        id: "user-id",
        phone: "+1234567890",
        email: "user@example.com",
        passwordHash: "hashed-password",
        verified: true,
        kycStatus: KYCStatus.VERIFIED,
        role: UserRole.USER,
        status: AccountStatus.ACTIVE,
        tier: UserTier.GOLD,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      mockTokenService.generateAccessToken.mockReturnValue("access-token");
      mockTokenService.generateRefreshToken.mockReturnValue(
        "new-refresh-token",
      );
      mockTokenService.verifyRefreshToken.mockReturnValue({
        userId: "user-id",
      });

      mockRefreshTokenRepository.update.mockResolvedValue({
        id: "refresh-token-id",
        userId: "user-id",
        tokenHash: "hashed-token",
        rotatedFrom: null,
        revokedAt: new Date(),
        expiresAt: new Date(Date.now() + 3600000),
        createdAt: new Date(),
      });

      // Call the service method
      await authService.refreshToken("refresh-token");

      // Verify that rate limiting methods were called
      expect(mockRedisClient.get).toHaveBeenCalledWith(
        "auth_refresh:refresh-token",
      );
    });

    it("should throw error when refresh token rate limits are exceeded", async () => {
      // Mock Redis responses to indicate refresh limit exceeded
      mockRedisClient.get.mockResolvedValue("150"); // 150 attempts for refresh (at limit of 100)

      // Mock token service
      mockTokenService.verifyRefreshToken.mockReturnValue({
        userId: "user-id",
      });

      // Expect the method to throw an error
      await expect(authService.refreshToken("refresh-token")).rejects.toThrow(
        "Refresh token rate limit exceeded",
      );
    });
  });
});
