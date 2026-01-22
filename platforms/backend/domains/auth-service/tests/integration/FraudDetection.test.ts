import { describe, it, expect, beforeEach, jest } from "@jest/globals";
import { AuthServiceImpl } from "../../src/application/services/AuthServiceImpl";
import {
  User,
  AccountStatus,
  UserRole,
  KYCStatus,
  UserTier,
} from "../../src/domain/models/User";

// Mock repositories
const mockUserRepository: any = {
  create: jest.fn(),
  findByPhone: jest.fn(),
  findByEmail: jest.fn(),
  findByUsername: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
};

const mockAuthSessionRepository: any = {
  create: jest.fn(),
  findById: jest.fn(),
  findByUserId: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  deleteByUserId: jest.fn(),
};

const mockRefreshTokenRepository: any = {
  create: jest.fn(),
  findById: jest.fn(),
  findByUserId: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  deleteByUserId: jest.fn(),
};

const mockOTPRequestRepository: any = {
  create: jest.fn(),
  findByPhone: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
};

const mockFailedLoginRepository: any = {
  create: jest.fn(),
  findById: jest.fn(),
  findByIdentifier: jest.fn(),
  update: jest.fn(),
};

const mockDeviceContactRepository: any = {
  create: jest.fn(),
  findById: jest.fn(),
  findByUserId: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  deleteByUserId: jest.fn(),
};

const mockAccountMergeRepository: any = {
  create: jest.fn(),
  findById: jest.fn(),
  update: jest.fn(),
};

// Mock services
const mockPasswordService: any = {
  hashPassword: jest.fn(),
  verifyPassword: jest.fn(),
  validatePasswordStrength: jest.fn(),
};

const mockTokenService: any = {
  generateAccessToken: jest.fn(),
  generateRefreshToken: jest.fn(),
  verifyAccessToken: jest.fn(),
  verifyRefreshToken: jest.fn(),
};

const mockOTPService: any = {
  generateOTP: jest.fn(),
  hashOTP: jest.fn(),
  verifyOTP: jest.fn(),
  sendOTP: jest.fn(),
};

const mockSecurityService: any = {
  hashIP: jest.fn(),
  hashUserAgent: jest.fn(),
  generateDeviceId: jest.fn(),
  isSuspiciousActivity: jest.fn(),
  detectFraudPatterns: jest.fn(),
};

const mockRateLimitService: any = {
  canPerformOperation: jest.fn(),
  recordOperation: jest.fn(),
};

describe("FraudDetection", () => {
  let authService: AuthServiceImpl;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();

    // Create service
    authService = new AuthServiceImpl(
      mockUserRepository,
      mockAuthSessionRepository,
      mockRefreshTokenRepository,
      mockOTPRequestRepository,
      mockFailedLoginRepository,
      mockDeviceContactRepository,
      mockAccountMergeRepository,
      null as any, // twoFactorAuthRepository
      mockPasswordService,
      mockTokenService,
      mockOTPService,
      mockSecurityService,
      null, // auditLogRepository
    );

    // Setup mock implementations
    mockSecurityService.generateDeviceId.mockReturnValue("test-device-id");
    mockSecurityService.hashIP.mockReturnValue("hashed-ip");
    mockSecurityService.hashUserAgent.mockReturnValue("hashed-user-agent");
  });

  it("should detect fraud during authentication and throw an error", async () => {
    const phone = "+1234567890";
    const password = "test-password";
    const ip = "192.168.1.1";

    // Mock user
    const mockUser: User = {
      id: "test-user-id",
      phone,
      email: "test@example.com",
      username: "testuser",
      passwordHash: "hashed-password",
      verified: true,
      kycStatus: KYCStatus.NOT_SUBMITTED,
      role: UserRole.USER,
      status: AccountStatus.ACTIVE,
      tier: UserTier.BASIC,
      createdAt: new Date("2025-01-01T00:00:00.000Z"),
      updatedAt: new Date("2025-01-01T00:00:00.000Z"),
    };

    // Setup mocks
    mockUserRepository.findByPhone.mockResolvedValue(mockUser);
    mockPasswordService.verifyPassword.mockResolvedValue(true);
    mockSecurityService.detectFraudPatterns.mockResolvedValue(true); // Fraud detected

    // Try to authenticate
    await expect(
      authService.authenticateUser(phone, password, ip),
    ).rejects.toThrow("Suspicious activity detected");

    // Verify that fraud detection was called
    expect(mockSecurityService.detectFraudPatterns).toHaveBeenCalledWith(
      mockUser.id,
    );
  });

  it("should detect suspicious activity during registration and throw an error", async () => {
    const phone = "+1234567890";
    const password = "TestPassword123!";
    const email = "test@example.com";
    const username = "testuser";
    const ip = "192.168.1.1";

    // Setup mocks
    mockUserRepository.findByPhone.mockResolvedValue(null); // User doesn't exist
    mockUserRepository.findByEmail.mockResolvedValue(null); // Email doesn't exist
    mockUserRepository.findByUsername.mockResolvedValue(null); // Username doesn't exist
    mockPasswordService.validatePasswordStrength.mockReturnValue(true);
    mockPasswordService.hashPassword.mockResolvedValue("hashed-password");
    mockSecurityService.isSuspiciousActivity.mockResolvedValue(true); // Suspicious activity detected

    // Try to register
    await expect(
      authService.registerUser(phone, password, email, username, ip),
    ).rejects.toThrow("Suspicious registration activity detected");

    // Verify that suspicious activity check was called
    expect(mockSecurityService.isSuspiciousActivity).toHaveBeenCalledWith(
      ip,
      "",
    );
  });

  it("should allow authentication when no fraud is detected", async () => {
    const phone = "+1234567890";
    const password = "test-password";
    const ip = "192.168.1.1";

    // Mock user
    const mockUser: User = {
      id: "test-user-id",
      phone,
      email: "test@example.com",
      username: "testuser",
      passwordHash: "hashed-password",
      verified: true,
      kycStatus: KYCStatus.NOT_SUBMITTED,
      role: UserRole.USER,
      status: AccountStatus.ACTIVE,
      tier: UserTier.BASIC,
      createdAt: new Date("2025-01-01T00:00:00.000Z"),
      updatedAt: new Date("2025-01-01T00:00:00.000Z"),
    };

    // Mock session
    const mockSession = {
      id: "test-session-id",
      userId: mockUser.id,
      deviceId: "test-device-id",
      deviceMetadata: {
        userAgent: "test-user-agent",
        platform: "test-platform",
        browser: "test-browser",
        os: "test-os",
        deviceType: "test-device-type",
      },
      ipHash: "hashed-ip",
      userAgentHash: "hashed-user-agent",
      refreshTokenHash: "",
      expiresAt: new Date("2025-01-31T00:00:00.000Z"), // 30 days from fixed timestamp
      createdAt: new Date("2025-01-01T00:00:00.000Z"),
      updatedAt: new Date("2025-01-01T00:00:00.000Z"),
    };

    // Setup mocks
    mockUserRepository.findByPhone.mockResolvedValue(mockUser);
    mockPasswordService.verifyPassword.mockResolvedValue(true);
    mockSecurityService.detectFraudPatterns.mockResolvedValue(false); // No fraud detected
    mockSecurityService.isSuspiciousActivity.mockResolvedValue(false); // No suspicious activity
    mockAuthSessionRepository.create.mockResolvedValue(mockSession);

    // Authenticate user
    const result = await authService.authenticateUser(phone, password, ip);

    // Verify result
    expect(result.user).toEqual(mockUser);
    expect(result.session).toEqual(mockSession);

    // Verify that fraud detection was called
    expect(mockSecurityService.detectFraudPatterns).toHaveBeenCalledWith(
      mockUser.id,
    );
    expect(mockSecurityService.isSuspiciousActivity).toHaveBeenCalledWith(
      ip,
      mockUser.id,
    );
  });
});
