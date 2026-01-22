import { AuthServiceImpl } from "../../src/application/services/AuthServiceImpl";
import {
  User,
  KYCStatus,
  UserTier,
  UserRole,
  AccountStatus,
} from "../../src/domain/models/User";

// Mock repositories that AuthService depends on
const mockUserRepository: any = {
  findById: jest.fn(),
  update: jest.fn(),
};

const mockAuthSessionRepository: any = {};
const mockRefreshTokenRepository: any = {};
const mockOTPRequestRepository: any = {};
const mockFailedLoginRepository: any = {};
const mockDeviceContactRepository: any = {};
const mockAccountMergeRepository: any = {};
const mockTwoFactorAuthRepository: any = {};

const mockPasswordService: any = {};
const mockTokenService: any = {};
const mockOTPService: any = {};
const mockSecurityService: any = {};

describe("AuthService - KYC Verification and Tier Upgrade", () => {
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

  describe("upgradeUserTier with KYC verification", () => {
    it("should allow upgrading to Gold tier when KYC is verified", async () => {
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
        tier: UserTier.SILVER,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Mock user repository methods
      mockUserRepository.findById.mockResolvedValue(mockUser);
      mockUserRepository.update.mockImplementation(
        async (id: string, updates: Partial<User>) => {
          return {
            ...mockUser,
            ...updates,
            updatedAt: new Date(),
          };
        },
      );

      // Upgrade to Gold tier
      const result = await authService.upgradeUserTier(userId, UserTier.GOLD);

      // Verify that user repository methods were called
      expect(mockUserRepository.findById).toHaveBeenCalledWith(userId);
      expect(mockUserRepository.update).toHaveBeenCalledWith(userId, {
        tier: UserTier.GOLD,
      });

      // Verify that the user's tier was updated
      expect(result.tier).toBe(UserTier.GOLD);
    });

    it("should reject upgrading to Gold tier when KYC is not verified", async () => {
      const userId = "user-123";
      const mockUser: User = {
        id: userId,
        phone: "+1234567890",
        email: "john@example.com",
        passwordHash: "hashed-password",
        verified: true,
        kycStatus: KYCStatus.NOT_SUBMITTED,
        role: UserRole.USER,
        status: AccountStatus.ACTIVE,
        tier: UserTier.SILVER,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Mock user repository methods
      mockUserRepository.findById.mockResolvedValue(mockUser);

      // Try to upgrade to Gold tier
      await expect(
        authService.upgradeUserTier(userId, UserTier.GOLD),
      ).rejects.toThrow(
        "User must complete KYC verification before upgrading to Gold tier",
      );
    });

    it("should allow upgrading to Silver tier without KYC verification", async () => {
      const userId = "user-123";
      const mockUser: User = {
        id: userId,
        phone: "+1234567890",
        email: "john@example.com",
        passwordHash: "hashed-password",
        verified: true,
        kycStatus: KYCStatus.NOT_SUBMITTED,
        role: UserRole.USER,
        status: AccountStatus.ACTIVE,
        tier: UserTier.BASIC,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Mock user repository methods
      mockUserRepository.findById.mockResolvedValue(mockUser);
      mockUserRepository.update.mockImplementation(
        async (id: string, updates: Partial<User>) => {
          return {
            ...mockUser,
            ...updates,
            updatedAt: new Date(),
          };
        },
      );

      // Upgrade to Silver tier
      const result = await authService.upgradeUserTier(userId, UserTier.SILVER);

      // Verify that user repository methods were called
      expect(mockUserRepository.findById).toHaveBeenCalledWith(userId);
      expect(mockUserRepository.update).toHaveBeenCalledWith(userId, {
        tier: UserTier.SILVER,
      });

      // Verify that the user's tier was updated
      expect(result.tier).toBe(UserTier.SILVER);
    });
  });
});
