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
  deleteTwoFactorAuth: jest.fn(),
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

describe("AuthService - Two Factor Authentication", () => {
  let authService: AuthServiceImpl;

  beforeEach(() => {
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

  describe("2FA Enable/Disable Flow", () => {
    it("should enable, verify, and disable TOTP 2FA successfully", async () => {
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

      // Mock 2FA repository for enable
      mockTwoFactorAuthRepository.findByUserId.mockResolvedValueOnce(null);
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

      // Enable 2FA
      const enableResult = await authService.enableTwoFactorAuth(
        userId,
        "totp",
      );

      expect(enableResult.secret).toBeDefined();
      expect(enableResult.qrCode).toBeDefined();

      // Mock 2FA repository for verify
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

      mockTwoFactorAuthRepository.findByUserId.mockResolvedValueOnce(
        mockTwoFactorAuth,
      );
      mockTwoFactorAuthRepository.updateTwoFactorAuth.mockResolvedValue({
        ...mockTwoFactorAuth,
        lastUsedAt: new Date(),
      });

      // Mock the TOTP verification to return true
      jest.spyOn(authService as any, "verifyTOTPCode").mockReturnValue(true);

      // Verify 2FA code
      const verifyResult = await authService.verifyTwoFactorCode(
        userId,
        "123456",
      );

      expect(verifyResult).toBe(true);

      // Mock 2FA repository for disable
      mockTwoFactorAuthRepository.findByUserId.mockResolvedValueOnce(
        mockTwoFactorAuth,
      );
      mockTwoFactorAuthRepository.updateTwoFactorAuth.mockResolvedValue({
        ...mockTwoFactorAuth,
        isEnabled: false,
      });

      // Disable 2FA
      await expect(
        authService.disableTwoFactorAuth(userId),
      ).resolves.not.toThrow();

      // Verify all the expected calls were made
      expect(mockUserRepository.findById).toHaveBeenCalledTimes(1);
      expect(mockTwoFactorAuthRepository.findByUserId).toHaveBeenCalledTimes(3);
      expect(
        mockTwoFactorAuthRepository.createTwoFactorAuth,
      ).toHaveBeenCalledTimes(1);
      expect(
        mockTwoFactorAuthRepository.updateTwoFactorAuth,
      ).toHaveBeenCalledTimes(2);
    });

    it("should enable, verify, and disable SMS 2FA successfully", async () => {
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

      // Mock 2FA repository for enable
      mockTwoFactorAuthRepository.findByUserId.mockResolvedValueOnce(null);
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

      // Enable 2FA
      const enableResult = await authService.enableTwoFactorAuth(userId, "sms");

      expect(enableResult.secret).toBe("+1234567890");
      expect(enableResult.qrCode).toBeUndefined();

      // Mock 2FA repository for verify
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

      mockTwoFactorAuthRepository.findByUserId.mockResolvedValueOnce(
        mockTwoFactorAuth,
      );
      mockTwoFactorAuthRepository.updateTwoFactorAuth.mockResolvedValue({
        ...mockTwoFactorAuth,
        lastUsedAt: new Date(),
      });

      // Mock the SMS verification to return true
      jest.spyOn(authService as any, "verifySMSCode").mockResolvedValue(true);

      // Verify 2FA code
      const verifyResult = await authService.verifyTwoFactorCode(
        userId,
        "123456",
      );

      expect(verifyResult).toBe(true);

      // Mock 2FA repository for disable
      mockTwoFactorAuthRepository.findByUserId.mockResolvedValueOnce(
        mockTwoFactorAuth,
      );
      mockTwoFactorAuthRepository.updateTwoFactorAuth.mockResolvedValue({
        ...mockTwoFactorAuth,
        isEnabled: false,
      });

      // Disable 2FA
      await expect(
        authService.disableTwoFactorAuth(userId),
      ).resolves.not.toThrow();
    });

    it("should enable, verify, and disable email 2FA successfully", async () => {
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

      // Mock 2FA repository for enable
      mockTwoFactorAuthRepository.findByUserId.mockResolvedValueOnce(null);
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

      // Enable 2FA
      const enableResult = await authService.enableTwoFactorAuth(
        userId,
        "email",
      );

      expect(enableResult.secret).toBe("john@example.com");
      expect(enableResult.qrCode).toBeUndefined();

      // Mock 2FA repository for verify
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

      mockTwoFactorAuthRepository.findByUserId.mockResolvedValueOnce(
        mockTwoFactorAuth,
      );
      mockTwoFactorAuthRepository.updateTwoFactorAuth.mockResolvedValue({
        ...mockTwoFactorAuth,
        lastUsedAt: new Date(),
      });

      // Mock the email verification to return true
      jest.spyOn(authService as any, "verifyEmailCode").mockResolvedValue(true);

      // Verify 2FA code
      const verifyResult = await authService.verifyTwoFactorCode(
        userId,
        "123456",
      );

      expect(verifyResult).toBe(true);

      // Mock 2FA repository for disable
      mockTwoFactorAuthRepository.findByUserId.mockResolvedValueOnce(
        mockTwoFactorAuth,
      );
      mockTwoFactorAuthRepository.updateTwoFactorAuth.mockResolvedValue({
        ...mockTwoFactorAuth,
        isEnabled: false,
      });

      // Disable 2FA
      await expect(
        authService.disableTwoFactorAuth(userId),
      ).resolves.not.toThrow();
    });
  });

  describe("Backup Codes", () => {
    it("should generate and verify backup codes successfully", async () => {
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

      // Mock 2FA repository for generate
      mockTwoFactorAuthRepository.findByUserId.mockResolvedValueOnce(
        mockTwoFactorAuth,
      );
      mockTwoFactorAuthRepository.updateTwoFactorAuth.mockResolvedValue({
        ...mockTwoFactorAuth,
        backupCodes: ["hashed_ABCD1234", "hashed_EFGH5678"],
      });

      // Generate backup codes
      const backupCodes = await authService.generateBackupCodes(userId, 2);

      expect(backupCodes).toHaveLength(2);
      expect(backupCodes[0]).toMatch(/^[A-Z0-9]{8}$/);

      // Mock 2FA repository for verify
      const mockTwoFactorAuthWithCodes = {
        ...mockTwoFactorAuth,
        backupCodes: ["hashed_ABCD1234", "hashed_EFGH5678"],
      };

      mockTwoFactorAuthRepository.findByUserId.mockResolvedValueOnce(
        mockTwoFactorAuthWithCodes,
      );
      mockTwoFactorAuthRepository.updateTwoFactorAuth.mockResolvedValue({
        ...mockTwoFactorAuth,
        backupCodes: ["hashed_EFGH5678"], // Removed the used code
      });

      // Verify backup code
      const verifyResult = await authService.verifyBackupCode(
        userId,
        "ABCD1234",
      );

      expect(verifyResult).toBe(true);
    });
  });

  describe("Step-up Authentication", () => {
    it("should allow step-up to MFA level when 2FA is enabled", async () => {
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

      mockTwoFactorAuthRepository.findByUserId.mockResolvedValue(
        mockTwoFactorAuth,
      );

      // Test step-up authentication
      const result = await authService.stepUpAuthentication(userId, "mfa");

      expect(result).toBe(true);
    });

    it("should reject step-up to MFA level when 2FA is not enabled", async () => {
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

      // Mock 2FA repository to return null (no 2FA enabled)
      mockTwoFactorAuthRepository.findByUserId.mockResolvedValue(null);

      // Test step-up authentication
      const result = await authService.stepUpAuthentication(userId, "mfa");

      expect(result).toBe(false);
    });
  });
});
