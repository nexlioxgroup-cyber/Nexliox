import { AuthServiceImpl } from "../../src/application/services/AuthServiceImpl";
import {
  User,
  UserRole,
  KYCStatus,
  AccountStatus,
  UserTier,
} from "../../src/domain/models/User";

// Mock repositories that AuthService depends on
const mockUserRepository: any = {
  findById: jest.fn(),
  update: jest.fn(),
  create: jest.fn(),
};

const mockAuthSessionRepository: any = {};
const mockRefreshTokenRepository: any = {};
const mockOTPRequestRepository: any = {};
const mockFailedLoginRepository: any = {};
const mockDeviceContactRepository: any = {};
const mockAccountMergeRepository: any = {};
const mockTwoFactorAuthRepository: any = {
  findByUserId: jest.fn(),
  createTwoFactorAuth: jest.fn(),
  updateTwoFactorAuth: jest.fn(),
};

// Mock password service with required methods
const mockPasswordService: any = {
  hashPassword: jest.fn().mockImplementation(async (password: string) => {
    // Simple mock implementation that just returns the password with a prefix
    return `hashed_${password}`;
  }),
  verifyPassword: jest.fn().mockImplementation(async (password: string, hash: string) => {
    // Simple mock implementation that checks if the hash matches the expected format
    return hash === `hashed_${password}`;
  }),
};

const mockTokenService: any = {};
const mockOTPService: any = {};
const mockSecurityService: any = {};

describe("TwoFactorAuth", () => {
  let authService: AuthServiceImpl;

  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
    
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
  });

  describe("enableTwoFactorAuth", () => {
    it("should enable TOTP 2FA and generate secret and QR code", async () => {
      const userId = "user-123";
      const mockUser: User = {
        id: userId,
        phone: "+1234567890",
        email: "john@example.com",
        passwordHash: "hashed-password",
        verified: true,
        kycStatus: KYCStatus.VERIFIED,
        role: UserRole.USER,
        status: AccountStatus.ACTIVE,
        tier: UserTier.GOLD,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Mock user repository
      mockUserRepository.findById.mockResolvedValue(mockUser);

      // Mock 2FA repository
      mockTwoFactorAuthRepository.findByUserId.mockResolvedValue(null);
      mockTwoFactorAuthRepository.createTwoFactorAuth.mockResolvedValue({
        id: "2fa-id",
        userId,
        method: "totp",
        secret: "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567",
        backupCodes: [],
        isEnabled: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const result = await authService.enableTwoFactorAuth(userId, "totp");

      expect(mockUserRepository.findById).toHaveBeenCalledWith(userId);
      expect(mockTwoFactorAuthRepository.findByUserId).toHaveBeenCalledWith(
        userId,
      );
      expect(
        mockTwoFactorAuthRepository.createTwoFactorAuth,
      ).toHaveBeenCalled();
      expect(result.secret).toBeDefined();
      expect(result.qrCode).toBeDefined();
    });

    it("should enable SMS 2FA and send SMS code", async () => {
      const userId = "user-123";
      const mockUser: User = {
        id: userId,
        phone: "+1234567890",
        email: "john@example.com",
        passwordHash: "hashed-password",
        verified: true,
        kycStatus: KYCStatus.VERIFIED,
        role: UserRole.USER,
        status: AccountStatus.ACTIVE,
        tier: UserTier.GOLD,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Mock user repository
      mockUserRepository.findById.mockResolvedValue(mockUser);

      // Mock 2FA repository
      mockTwoFactorAuthRepository.findByUserId.mockResolvedValue(null);
      mockTwoFactorAuthRepository.createTwoFactorAuth.mockResolvedValue({
        id: "2fa-id",
        userId,
        method: "sms",
        secret: "+1234567890",
        backupCodes: [],
        isEnabled: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const result = await authService.enableTwoFactorAuth(userId, "sms");

      expect(mockUserRepository.findById).toHaveBeenCalledWith(userId);
      expect(mockTwoFactorAuthRepository.findByUserId).toHaveBeenCalledWith(
        userId,
      );
      expect(
        mockTwoFactorAuthRepository.createTwoFactorAuth,
      ).toHaveBeenCalled();
      expect(result.secret).toBe("+1234567890");
      expect(result.qrCode).toBeUndefined();
    });

    it("should enable email 2FA and send email code", async () => {
      const userId = "user-123";
      const mockUser: User = {
        id: userId,
        phone: "+1234567890",
        email: "john@example.com",
        passwordHash: "hashed-password",
        verified: true,
        kycStatus: KYCStatus.VERIFIED,
        role: UserRole.USER,
        status: AccountStatus.ACTIVE,
        tier: UserTier.GOLD,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Mock user repository
      mockUserRepository.findById.mockResolvedValue(mockUser);

      // Mock 2FA repository
      mockTwoFactorAuthRepository.findByUserId.mockResolvedValue(null);
      mockTwoFactorAuthRepository.createTwoFactorAuth.mockResolvedValue({
        id: "2fa-id",
        userId,
        method: "email",
        secret: "john@example.com",
        backupCodes: [],
        isEnabled: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const result = await authService.enableTwoFactorAuth(userId, "email");

      expect(mockUserRepository.findById).toHaveBeenCalledWith(userId);
      expect(mockTwoFactorAuthRepository.findByUserId).toHaveBeenCalledWith(
        userId,
      );
      expect(
        mockTwoFactorAuthRepository.createTwoFactorAuth,
      ).toHaveBeenCalled();
      expect(result.secret).toBe("john@example.com");
      expect(result.qrCode).toBeUndefined();
    });
  });

  describe("verifyTwoFactorCode", () => {
    it("should verify TOTP code successfully", async () => {
      const userId = "user-123";
      const mockTwoFactorAuth = {
        id: "2fa-id",
        userId,
        method: "totp",
        secret: "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567",
        backupCodes: [],
        isEnabled: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Mock 2FA repository
      mockTwoFactorAuthRepository.findByUserId.mockResolvedValue(
        mockTwoFactorAuth,
      );

      // Mock the TOTP verification to return true
      jest.spyOn(authService as any, "verifyTOTPCode").mockReturnValue(true);

      // Mock repository update
      mockTwoFactorAuthRepository.updateTwoFactorAuth.mockResolvedValue({
        ...mockTwoFactorAuth,
        lastUsedAt: new Date(),
      });

      const result = await authService.verifyTwoFactorCode(userId, "123456");

      expect(mockTwoFactorAuthRepository.findByUserId).toHaveBeenCalledWith(
        userId,
      );
      expect(result).toBe(true);
    });

    it("should verify SMS code successfully", async () => {
      const userId = "user-123";
      const mockTwoFactorAuth = {
        id: "2fa-id",
        userId,
        method: "sms",
        secret: "+1234567890",
        backupCodes: [],
        isEnabled: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Mock 2FA repository
      mockTwoFactorAuthRepository.findByUserId.mockResolvedValue(
        mockTwoFactorAuth,
      );

      // Mock the SMS verification to return true
      jest.spyOn(authService as any, "verifySMSCode").mockResolvedValue(true);

      // Mock repository update
      mockTwoFactorAuthRepository.updateTwoFactorAuth.mockResolvedValue({
        ...mockTwoFactorAuth,
        lastUsedAt: new Date(),
      });

      const result = await authService.verifyTwoFactorCode(userId, "123456");

      expect(mockTwoFactorAuthRepository.findByUserId).toHaveBeenCalledWith(
        userId,
      );
      expect(result).toBe(true);
    });

    it("should verify email code successfully", async () => {
      const userId = "user-123";
      const mockTwoFactorAuth = {
        id: "2fa-id",
        userId,
        method: "email",
        secret: "john@example.com",
        backupCodes: [],
        isEnabled: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Mock 2FA repository
      mockTwoFactorAuthRepository.findByUserId.mockResolvedValue(
        mockTwoFactorAuth,
      );

      // Mock the email verification to return true
      jest.spyOn(authService as any, "verifyEmailCode").mockResolvedValue(true);

      // Mock repository update
      mockTwoFactorAuthRepository.updateTwoFactorAuth.mockResolvedValue({
        ...mockTwoFactorAuth,
        lastUsedAt: new Date(),
      });

      const result = await authService.verifyTwoFactorCode(userId, "123456");

      expect(mockTwoFactorAuthRepository.findByUserId).toHaveBeenCalledWith(
        userId,
      );
      expect(result).toBe(true);
    });
  });

  describe("disableTwoFactorAuth", () => {
    it("should disable 2FA for user", async () => {
      const userId = "user-123";
      const mockTwoFactorAuth = {
        id: "2fa-id",
        userId,
        method: "totp",
        secret: "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567",
        backupCodes: [],
        isEnabled: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Mock 2FA repository
      mockTwoFactorAuthRepository.findByUserId.mockResolvedValue(
        mockTwoFactorAuth,
      );
      mockTwoFactorAuthRepository.updateTwoFactorAuth.mockResolvedValue({
        ...mockTwoFactorAuth,
        isEnabled: false,
      });

      await authService.disableTwoFactorAuth(userId);

      expect(mockTwoFactorAuthRepository.findByUserId).toHaveBeenCalledWith(
        userId,
      );
      expect(
        mockTwoFactorAuthRepository.updateTwoFactorAuth,
      ).toHaveBeenCalledWith("2fa-id", {
        isEnabled: false,
        updatedAt: expect.any(Date),
      });
    });
  });

  describe("generateBackupCodes", () => {
    it("should generate backup codes for 2FA", async () => {
      const userId = "user-123";
      const mockTwoFactorAuth = {
        id: "2fa-id",
        userId,
        method: "totp",
        secret: "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567",
        backupCodes: [],
        isEnabled: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Mock 2FA repository
      mockTwoFactorAuthRepository.findByUserId.mockResolvedValue(
        mockTwoFactorAuth,
      );
      mockTwoFactorAuthRepository.updateTwoFactorAuth.mockResolvedValue({
        ...mockTwoFactorAuth,
        backupCodes: ["ABCD1234", "EFGH5678"],
      });

      const result = await authService.generateBackupCodes(userId, 2);

      expect(mockTwoFactorAuthRepository.findByUserId).toHaveBeenCalledWith(
        userId,
      );
      expect(
        mockTwoFactorAuthRepository.updateTwoFactorAuth,
      ).toHaveBeenCalledWith("2fa-id", {
        backupCodes: expect.any(Array),
        updatedAt: expect.any(Date),
      });
      expect(result).toHaveLength(2);
      expect(result[0]).toMatch(/^[A-Z0-9]{8}$/);
    });
  });

  describe("verifyBackupCode", () => {
    it("should verify backup code successfully", async () => {
      const userId = "user-123";
      const backupCode = "ABCD1234";
      const mockTwoFactorAuth = {
        id: "2fa-id",
        userId,
        method: "totp",
        secret: "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567",
        backupCodes: [`hashed_${backupCode}`, "hashed_EFGH5678"], // Store hashed values
        isEnabled: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Mock 2FA repository
      mockTwoFactorAuthRepository.findByUserId.mockResolvedValue(
        mockTwoFactorAuth,
      );
      mockTwoFactorAuthRepository.updateTwoFactorAuth.mockResolvedValue({
        ...mockTwoFactorAuth,
        backupCodes: ["hashed_EFGH5678"], // Removed the used code
      });

      const result = await authService.verifyBackupCode(userId, backupCode);

      expect(mockTwoFactorAuthRepository.findByUserId).toHaveBeenCalledWith(
        userId,
      );
      expect(
        mockTwoFactorAuthRepository.updateTwoFactorAuth,
      ).toHaveBeenNthCalledWith(
        1, // Check the first call
        "2fa-id",
        expect.objectContaining({
          backupCodes: ["hashed_EFGH5678"],
          lastUsedAt: expect.any(Date),
          updatedAt: expect.any(Date),
        })
      );
      expect(result).toBe(true);
    });

    it("should reject invalid backup code", async () => {
      const userId = "user-123";
      const backupCode = "ABCD1234";
      const mockTwoFactorAuth = {
        id: "2fa-id",
        userId,
        method: "totp",
        secret: "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567",
        backupCodes: ["hashed_EFGH5678", "hashed_IJKL9012"], // Store hashed values
        isEnabled: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Mock 2FA repository
      mockTwoFactorAuthRepository.findByUserId.mockResolvedValue(
        mockTwoFactorAuth,
      );

      const result = await authService.verifyBackupCode(userId, backupCode);

      expect(mockTwoFactorAuthRepository.findByUserId).toHaveBeenCalledWith(
        userId,
      );
      expect(result).toBe(false);
    });
  });
});
