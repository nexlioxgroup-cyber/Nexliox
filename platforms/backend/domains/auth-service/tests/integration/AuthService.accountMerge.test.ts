import { AuthServiceImpl } from "../../src/application/services/AuthServiceImpl";
import {
  User,
  UserRole,
  KYCStatus,
  AccountStatus,
  UserTier,
} from "../../src/domain/models/User";
import {
  AccountMerge,
  MergeStatus,
} from "../../src/domain/models/AccountMerge";

// Mock repositories that AuthService depends on
const mockUserRepository: any = {
  findById: jest.fn(),
  update: jest.fn(),
  create: jest.fn(),
};

const mockAuthSessionRepository: any = {
  findByUserId: jest.fn(),
  update: jest.fn(),
  create: jest.fn(),
};

const mockRefreshTokenRepository: any = {
  findByUserId: jest.fn(),
  update: jest.fn(),
  create: jest.fn(),
};

const mockOTPRequestRepository: any = {
  findByUserId: jest.fn(),
  update: jest.fn(),
  create: jest.fn(),
};

const mockFailedLoginRepository: any = {
  create: jest.fn(),
};

const mockDeviceContactRepository: any = {
  findByUserId: jest.fn(),
  update: jest.fn(),
  create: jest.fn(),
};

const mockAccountMergeRepository: any = {
  findById: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
};

const mockTwoFactorAuthRepository: any = {
  findByUserId: jest.fn(),
  updateTwoFactorAuth: jest.fn(),
  deleteTwoFactorAuth: jest.fn(),
  createTwoFactorAuth: jest.fn(),
};

const mockPasswordService: any = {
  hashPassword: jest.fn(),
  verifyPassword: jest.fn(),
};

const mockTokenService: any = {
  generateAccessToken: jest.fn(),
  generateRefreshToken: jest.fn(),
  verifyAccessToken: jest.fn(),
  verifyRefreshToken: jest.fn(),
};

const mockOTPService: any = {
  generateOTP: jest.fn(),
};

const mockSecurityService: any = {
  generateDeviceId: jest.fn(),
  hashIP: jest.fn(),
  hashUserAgent: jest.fn(),
};

describe("AuthService - Account Merge", () => {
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

  describe("Account Merge Flow", () => {
    it("should complete full account merge flow with low risk score", async () => {
      const sourceUserId = "source-user-123";
      const targetUserId = "target-user-456";
      const riskScore = 0.5; // Low risk score, should be auto-approved

      const sourceUser: User = {
        id: sourceUserId,
        phone: "+1234567890",
        email: "source@example.com",
        passwordHash: "hashed-password",
        verified: true,
        kycStatus: KYCStatus.VERIFIED,
        role: UserRole.USER,
        status: AccountStatus.ACTIVE,
        tier: UserTier.GOLD,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const targetUser: User = {
        id: targetUserId,
        phone: "+0987654321",
        email: "target@example.com",
        passwordHash: "hashed-password",
        verified: true,
        kycStatus: KYCStatus.PENDING,
        role: UserRole.USER,
        status: AccountStatus.ACTIVE,
        tier: UserTier.SILVER,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockAccountMerge: AccountMerge = {
        id: "merge-123",
        sourceUserId,
        targetUserId,
        riskScore,
        status: MergeStatus.APPROVED,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const completedAccountMerge: AccountMerge = {
        ...mockAccountMerge,
        status: MergeStatus.COMPLETED,
        updatedAt: new Date(),
      };

      // Mock repositories for initiateAccountMerge
      mockAccountMergeRepository.create.mockResolvedValue(mockAccountMerge);

      // Initiate account merge
      const initiateResult = await authService.initiateAccountMerge(
        sourceUserId,
        targetUserId,
      );

      expect(initiateResult.status).toBe(MergeStatus.APPROVED);
      expect(initiateResult.riskScore).toBe(riskScore);

      // Mock repositories for processAccountMerge
      mockAccountMergeRepository.findById.mockResolvedValue(mockAccountMerge);
      mockUserRepository.findById.mockImplementation(async (userId: string) => {
        if (userId === sourceUserId) return sourceUser;
        if (userId === targetUserId) return targetUser;
        return null;
      });

      // Mock data transfer repositories
      mockDeviceContactRepository.findByUserId.mockResolvedValue([
        {
          id: "device-contact-1",
          userId: sourceUserId,
          encryptedPayloadRef: "ref1",
        },
      ]);
      mockAuthSessionRepository.findByUserId.mockResolvedValue([
        { id: "session-1", userId: sourceUserId, deviceId: "device-1" },
      ]);
      mockRefreshTokenRepository.findByUserId.mockResolvedValue([
        { id: "refresh-token-1", userId: sourceUserId },
      ]);
      mockOTPRequestRepository.findByUserId.mockResolvedValue([
        { id: "otp-request-1", userId: sourceUserId, phone: "+1234567890" },
      ]);
      mockTwoFactorAuthRepository.findByUserId.mockImplementation(
        async (userId: string) => {
          if (userId === sourceUserId) {
            return {
              id: "2fa-1",
              userId: sourceUserId,
              method: "totp",
              secret: "secret123",
            };
          }
          return null;
        },
      );

      // Mock update operations
      mockDeviceContactRepository.update.mockResolvedValue({
        id: "device-contact-1",
        userId: targetUserId,
        encryptedPayloadRef: "ref1",
      });
      mockAuthSessionRepository.update.mockResolvedValue({
        id: "session-1",
        userId: targetUserId,
        deviceId: "device-1",
      });
      mockRefreshTokenRepository.update.mockResolvedValue({
        id: "refresh-token-1",
        userId: targetUserId,
      });
      mockOTPRequestRepository.update.mockResolvedValue({
        id: "otp-request-1",
        userId: targetUserId,
        phone: "+1234567890",
      });
      mockTwoFactorAuthRepository.updateTwoFactorAuth.mockResolvedValue({
        id: "2fa-1",
        userId: targetUserId,
        method: "totp",
        secret: "secret123",
      });

      mockUserRepository.update.mockImplementation(
        async (userId: string, updates: Partial<User>) => {
          if (userId === sourceUserId) {
            return {
              ...sourceUser,
              status: AccountStatus.INACTIVE,
              deletedAt: new Date(),
              ...updates,
            };
          }
          if (userId === targetUserId) {
            // For target user, upgrade tier and KYC status if needed
            const updatedUser = { ...targetUser, ...updates };
            if (
              updates.tier &&
              authService["getUserTierValue"](updates.tier as UserTier) >
                authService["getUserTierValue"](targetUser.tier)
            ) {
              updatedUser.tier = updates.tier as UserTier;
            }
            if (
              updates.kycStatus &&
              authService["getKYCStatusValue"](updates.kycStatus as KYCStatus) >
                authService["getKYCStatusValue"](targetUser.kycStatus)
            ) {
              updatedUser.kycStatus = updates.kycStatus as KYCStatus;
            }
            return updatedUser;
          }
          return null;
        },
      );

      mockAccountMergeRepository.update.mockResolvedValue(
        completedAccountMerge,
      );

      // Process account merge
      const processResult = await authService.processAccountMerge(
        initiateResult.id,
      );

      expect(processResult.status).toBe(MergeStatus.COMPLETED);

      // Verify all the expected calls were made
      expect(mockAccountMergeRepository.findById).toHaveBeenCalledWith(
        initiateResult.id,
      );
      expect(mockUserRepository.findById).toHaveBeenCalledWith(sourceUserId);
      expect(mockUserRepository.findById).toHaveBeenCalledWith(targetUserId);
      expect(mockDeviceContactRepository.findByUserId).toHaveBeenCalledWith(
        sourceUserId,
      );
      expect(mockAuthSessionRepository.findByUserId).toHaveBeenCalledWith(
        sourceUserId,
      );
      expect(mockRefreshTokenRepository.findByUserId).toHaveBeenCalledWith(
        sourceUserId,
      );
      expect(mockOTPRequestRepository.findByUserId).toHaveBeenCalledWith(
        sourceUserId,
      );
      expect(mockTwoFactorAuthRepository.findByUserId).toHaveBeenCalledWith(
        sourceUserId,
      );
      expect(mockTwoFactorAuthRepository.findByUserId).toHaveBeenCalledWith(
        targetUserId,
      );

      // Verify data transfer operations
      expect(mockDeviceContactRepository.update).toHaveBeenCalledWith(
        "device-contact-1",
        { userId: targetUserId },
      );
      expect(mockAuthSessionRepository.update).toHaveBeenCalledWith(
        "session-1",
        { userId: targetUserId },
      );
      expect(mockRefreshTokenRepository.update).toHaveBeenCalledWith(
        "refresh-token-1",
        { userId: targetUserId },
      );
      expect(mockOTPRequestRepository.update).toHaveBeenCalledWith(
        "otp-request-1",
        { userId: targetUserId },
      );
      expect(
        mockTwoFactorAuthRepository.updateTwoFactorAuth,
      ).toHaveBeenCalledWith("2fa-1", { userId: targetUserId });

      // Verify source user deactivation
      expect(mockUserRepository.update).toHaveBeenCalledWith(sourceUserId, {
        status: AccountStatus.INACTIVE,
        deletedAt: expect.any(Date),
      });

      // Verify target user upgrades
      expect(mockUserRepository.update).toHaveBeenCalledWith(targetUserId, {
        tier: UserTier.GOLD, // Should upgrade from Silver to Gold
      });
      expect(mockUserRepository.update).toHaveBeenCalledWith(targetUserId, {
        kycStatus: KYCStatus.VERIFIED, // Should upgrade from Pending to Verified
      });
    });

    it("should require manual approval for high risk score", async () => {
      const sourceUserId = "source-user-123";
      const targetUserId = "target-user-456";
      const riskScore = 0.9; // High risk score, should require manual approval

      const pendingAccountMerge: AccountMerge = {
        id: "merge-123",
        sourceUserId,
        targetUserId,
        riskScore,
        status: MergeStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const approvedAccountMerge: AccountMerge = {
        ...pendingAccountMerge,
        status: MergeStatus.APPROVED,
        updatedAt: new Date(),
      };

      const completedAccountMerge: AccountMerge = {
        ...approvedAccountMerge,
        status: MergeStatus.COMPLETED,
        updatedAt: new Date(),
      };

      // Mock repositories for initiateAccountMerge
      mockAccountMergeRepository.create.mockResolvedValue(pendingAccountMerge);

      // Initiate account merge
      const initiateResult = await authService.initiateAccountMerge(
        sourceUserId,
        targetUserId,
      );

      expect(initiateResult.status).toBe(MergeStatus.PENDING);
      expect(initiateResult.riskScore).toBe(riskScore);

      // Mock repositories for approveAccountMerge
      mockAccountMergeRepository.findById.mockResolvedValueOnce(
        pendingAccountMerge,
      );
      mockAccountMergeRepository.update.mockResolvedValueOnce(
        approvedAccountMerge,
      );

      // Approve account merge
      const approveResult = await authService.approveAccountMerge(
        initiateResult.id,
      );

      expect(approveResult.status).toBe(MergeStatus.APPROVED);

      // Mock repositories for processAccountMerge
      mockAccountMergeRepository.findById.mockResolvedValueOnce(
        approvedAccountMerge,
      );
      mockUserRepository.findById.mockResolvedValueOnce({
        id: sourceUserId,
        phone: "+1234567890",
        email: "source@example.com",
        passwordHash: "hashed-password",
        verified: true,
        kycStatus: KYCStatus.NOT_SUBMITTED,
        role: UserRole.USER,
        status: AccountStatus.ACTIVE,
        tier: UserTier.BASIC,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      mockUserRepository.findById.mockResolvedValueOnce({
        id: targetUserId,
        phone: "+0987654321",
        email: "target@example.com",
        passwordHash: "hashed-password",
        verified: true,
        kycStatus: KYCStatus.NOT_SUBMITTED,
        role: UserRole.USER,
        status: AccountStatus.ACTIVE,
        tier: UserTier.BASIC,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // Mock data transfer repositories
      mockDeviceContactRepository.findByUserId.mockResolvedValue([]);
      mockAuthSessionRepository.findByUserId.mockResolvedValue([]);
      mockRefreshTokenRepository.findByUserId.mockResolvedValue([]);
      mockOTPRequestRepository.findByUserId.mockResolvedValue([]);
      mockTwoFactorAuthRepository.findByUserId.mockResolvedValue(null);

      mockUserRepository.update.mockImplementation(
        async (userId: string, updates: Partial<User>) => {
          if (userId === sourceUserId) {
            return {
              id: sourceUserId,
              phone: "+1234567890",
              email: "source@example.com",
              passwordHash: "hashed-password",
              verified: true,
              kycStatus: KYCStatus.NOT_SUBMITTED,
              role: UserRole.USER,
              status: AccountStatus.INACTIVE,
              tier: UserTier.BASIC,
              createdAt: new Date(),
              updatedAt: new Date(),
              deletedAt: new Date(),
              ...updates,
            };
          }
          return null;
        },
      );

      mockAccountMergeRepository.update.mockResolvedValueOnce(
        completedAccountMerge,
      );

      // Process account merge
      const processResult = await authService.processAccountMerge(
        approveResult.id,
      );

      expect(processResult.status).toBe(MergeStatus.COMPLETED);
    });
  });

  describe("Account Merge Edge Cases", () => {
    it("should handle merge when both users have 2FA enabled", async () => {
      const sourceUserId = "source-user-123";
      const targetUserId = "target-user-456";
      const mergeId = "merge-123";

      const mockAccountMerge: AccountMerge = {
        id: mergeId,
        sourceUserId,
        targetUserId,
        riskScore: 0.5,
        status: MergeStatus.APPROVED,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Mock repositories
      mockAccountMergeRepository.findById.mockResolvedValue(mockAccountMerge);
      mockUserRepository.findById.mockResolvedValue({
        id: sourceUserId,
        phone: "+1234567890",
        email: "source@example.com",
        passwordHash: "hashed-password",
        verified: true,
        kycStatus: KYCStatus.NOT_SUBMITTED,
        role: UserRole.USER,
        status: AccountStatus.ACTIVE,
        tier: UserTier.BASIC,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      mockDeviceContactRepository.findByUserId.mockResolvedValue([]);
      mockAuthSessionRepository.findByUserId.mockResolvedValue([]);
      mockRefreshTokenRepository.findByUserId.mockResolvedValue([]);
      mockOTPRequestRepository.findByUserId.mockResolvedValue([]);

      // Both users have 2FA enabled
      mockTwoFactorAuthRepository.findByUserId.mockImplementation(
        async (userId: string) => {
          if (userId === sourceUserId) {
            return {
              id: "source-2fa",
              userId: sourceUserId,
              method: "totp",
              secret: "source-secret",
            };
          }
          if (userId === targetUserId) {
            return {
              id: "target-2fa",
              userId: targetUserId,
              method: "sms",
              secret: "target-secret",
            };
          }
          return null;
        },
      );

      mockTwoFactorAuthRepository.deleteTwoFactorAuth.mockResolvedValue(
        undefined,
      );
      mockUserRepository.update.mockResolvedValue({
        id: sourceUserId,
        phone: "+1234567890",
        email: "source@example.com",
        passwordHash: "hashed-password",
        verified: true,
        kycStatus: AccountStatus.INACTIVE,
        role: UserRole.USER,
        status: AccountStatus.INACTIVE,
        tier: UserTier.BASIC,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: new Date(),
      });

      mockAccountMergeRepository.update.mockResolvedValue({
        ...mockAccountMerge,
        status: MergeStatus.COMPLETED,
      });

      // Process account merge
      const result = await authService.processAccountMerge(mergeId);

      expect(result.status).toBe(MergeStatus.COMPLETED);

      // Verify that source user's 2FA was deleted (keeping target's 2FA)
      expect(
        mockTwoFactorAuthRepository.deleteTwoFactorAuth,
      ).toHaveBeenCalledWith("source-2fa");
    });

    it("should reject account merge", async () => {
      const mergeId = "merge-123";

      const pendingAccountMerge: AccountMerge = {
        id: mergeId,
        sourceUserId: "source-user-123",
        targetUserId: "target-user-456",
        riskScore: 0.9,
        status: MergeStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const rejectedAccountMerge: AccountMerge = {
        ...pendingAccountMerge,
        status: MergeStatus.REJECTED,
        updatedAt: new Date(),
      };

      // Mock repositories
      mockAccountMergeRepository.findById.mockResolvedValue(
        pendingAccountMerge,
      );
      mockAccountMergeRepository.update.mockResolvedValue(rejectedAccountMerge);

      // Reject account merge
      const result = await authService.rejectAccountMerge(mergeId);

      expect(result.status).toBe(MergeStatus.REJECTED);
    });
  });
});
