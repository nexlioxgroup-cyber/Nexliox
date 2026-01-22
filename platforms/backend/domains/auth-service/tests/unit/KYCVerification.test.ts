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

describe("KYC Verification", () => {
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

  describe("submitKYCVerification", () => {
    it("should submit KYC verification and update user status", async () => {
      const userId = "user-123";
      const kycData = {
        firstName: "John",
        lastName: "Doe",
        documentType: "passport",
        documentNumber: "P12345678",
      };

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

      // Submit KYC verification
      const result = await authService.submitKYCVerification(userId, kycData);

      // Verify that user repository methods were called
      expect(mockUserRepository.findById).toHaveBeenCalledWith(userId);
      expect(mockUserRepository.update).toHaveBeenCalledTimes(2);

      // Verify that the user's KYC status was updated
      expect(result.kycStatus).toBe(KYCStatus.VERIFIED);
    });

    it("should throw error for invalid user ID", async () => {
      const kycData = {
        firstName: "John",
        lastName: "Doe",
        documentType: "passport",
        documentNumber: "P12345678",
      };

      await expect(
        authService.submitKYCVerification("", kycData),
      ).rejects.toThrow("User ID is required and must be a non-empty string");
    });

    it("should throw error for invalid KYC data", async () => {
      const userId = "user-123";

      await expect(
        authService.submitKYCVerification(userId, null),
      ).rejects.toThrow("KYC data is required and must be an object");
    });

    it("should throw error when user not found", async () => {
      const userId = "user-123";
      const kycData = {
        firstName: "John",
        lastName: "Doe",
        documentType: "passport",
        documentNumber: "P12345678",
      };

      mockUserRepository.findById.mockResolvedValue(null);

      await expect(
        authService.submitKYCVerification(userId, kycData),
      ).rejects.toThrow("User not found");
    });
  });

  describe("verifyKYCStatus", () => {
    it("should return the current KYC status of a user", async () => {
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
        tier: UserTier.BASIC,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockUserRepository.findById.mockResolvedValue(mockUser);

      const result = await authService.verifyKYCStatus(userId);

      expect(mockUserRepository.findById).toHaveBeenCalledWith(userId);
      expect(result).toBe(KYCStatus.VERIFIED);
    });

    it("should throw error for invalid user ID", async () => {
      await expect(authService.verifyKYCStatus("")).rejects.toThrow(
        "User ID is required and must be a non-empty string",
      );
    });

    it("should throw error when user not found", async () => {
      const userId = "user-123";
      mockUserRepository.findById.mockResolvedValue(null);

      await expect(authService.verifyKYCStatus(userId)).rejects.toThrow(
        "User not found",
      );
    });
  });
});
