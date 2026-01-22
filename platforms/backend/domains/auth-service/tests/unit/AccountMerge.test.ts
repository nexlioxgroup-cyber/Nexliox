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
};

const mockRefreshTokenRepository: any = {
  findByUserId: jest.fn(),
  update: jest.fn(),
};

const mockOTPRequestRepository: any = {
  findByUserId: jest.fn(),
  update: jest.fn(),
};

const mockFailedLoginRepository: any = {};

const mockDeviceContactRepository: any = {
  findByUserId: jest.fn(),
  update: jest.fn(),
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
};

const mockPasswordService: any = {};
const mockTokenService: any = {};
const mockOTPService: any = {};
const mockSecurityService: any = {};

describe("AccountMerge", () => {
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

  describe("initiateAccountMerge", () => {
    it("should create account merge request with pending status for high risk score", async () => {
      const sourceUserId = "source-user-123";
      const targetUserId = "target-user-456";
      
      // Set environment variable to make risk threshold lower for testing
      process.env.ACCOUNT_MERGE_RISK_THRESHOLD = "0.05";

      const mockAccountMerge: AccountMerge = {
        id: "merge-123",
        sourceUserId,
        targetUserId,
        riskScore: 0.1, // This will be higher than threshold
        status: MergeStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Mock account merge repository
      mockAccountMergeRepository.create.mockResolvedValue(mockAccountMerge);

      const result = await authService.initiateAccountMerge(
        sourceUserId,
        targetUserId,
      );

      expect(mockAccountMergeRepository.create).toHaveBeenCalledWith({
        sourceUserId,
        targetUserId,
        riskScore: expect.any(Number),
        status: MergeStatus.PENDING,
      });

      expect(result).toEqual(mockAccountMerge);
      expect(result.status).toBe(MergeStatus.PENDING);
      
      // Clean up environment variable
      delete process.env.ACCOUNT_MERGE_RISK_THRESHOLD;
    });

    it("should create account merge request with approved status for low risk score", async () => {
      const sourceUserId = "source-user-123";
      const targetUserId = "target-user-456";

      const mockAccountMerge: AccountMerge = {
        id: "merge-123",
        sourceUserId,
        targetUserId,
        riskScore: 0.1, // This will be lower than default threshold (0.8)
        status: MergeStatus.APPROVED,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Mock account merge repository
      mockAccountMergeRepository.create.mockResolvedValue(mockAccountMerge);

      const result = await authService.initiateAccountMerge(
        sourceUserId,
        targetUserId,
      );

      expect(mockAccountMergeRepository.create).toHaveBeenCalledWith({
        sourceUserId,
        targetUserId,
        riskScore: expect.any(Number),
        status: MergeStatus.APPROVED,
      });

      expect(result).toEqual(mockAccountMerge);
      expect(result.status).toBe(MergeStatus.APPROVED);
    });

    it("should throw error for invalid parameters", async () => {
      const sourceUserId = "";
      const targetUserId = "target-user-456";

      await expect(
        authService.initiateAccountMerge(sourceUserId, targetUserId),
      ).rejects.toThrow("Source user ID is required and must be a non-empty string");
    });
  });

  describe("approveAccountMerge", () => {
    it("should approve account merge request", async () => {
      const mergeId = "merge-123";

      const mockAccountMerge: AccountMerge = {
        id: mergeId,
        sourceUserId: "source-user-123",
        targetUserId: "target-user-456",
        riskScore: 0.5,
        status: MergeStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const approvedAccountMerge: AccountMerge = {
        ...mockAccountMerge,
        status: MergeStatus.APPROVED,
        updatedAt: new Date(),
      };

      // Mock account merge repository
      mockAccountMergeRepository.findById.mockResolvedValue(mockAccountMerge);
      mockAccountMergeRepository.update.mockResolvedValue(approvedAccountMerge);

      const result = await authService.approveAccountMerge(mergeId);

      expect(mockAccountMergeRepository.findById).toHaveBeenCalledWith(mergeId);
      expect(mockAccountMergeRepository.update).toHaveBeenCalledWith(mergeId, {
        status: MergeStatus.APPROVED,
      });

      expect(result).toEqual(approvedAccountMerge);
      expect(result.status).toBe(MergeStatus.APPROVED);
    });

    it("should throw error when merge request not found", async () => {
      const mergeId = "non-existent-merge";

      // Mock account merge repository to return null
      mockAccountMergeRepository.findById.mockResolvedValue(null);

      await expect(authService.approveAccountMerge(mergeId)).rejects.toThrow(
        "Account merge request not found",
      );
    });
  });

  describe("rejectAccountMerge", () => {
    it("should reject account merge request", async () => {
      const mergeId = "merge-123";

      const mockAccountMerge: AccountMerge = {
        id: mergeId,
        sourceUserId: "source-user-123",
        targetUserId: "target-user-456",
        riskScore: 0.5,
        status: MergeStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const rejectedAccountMerge: AccountMerge = {
        ...mockAccountMerge,
        status: MergeStatus.REJECTED,
        updatedAt: new Date(),
      };

      // Mock account merge repository
      mockAccountMergeRepository.findById.mockResolvedValue(mockAccountMerge);
      mockAccountMergeRepository.update.mockResolvedValue(rejectedAccountMerge);

      const result = await authService.rejectAccountMerge(mergeId);

      expect(mockAccountMergeRepository.findById).toHaveBeenCalledWith(mergeId);
      expect(mockAccountMergeRepository.update).toHaveBeenCalledWith(mergeId, {
        status: MergeStatus.REJECTED,
      });

      expect(result).toEqual(rejectedAccountMerge);
      expect(result.status).toBe(MergeStatus.REJECTED);
    });
  });

  describe("processAccountMerge", () => {
    it("should process approved account merge successfully", async () => {
      const mergeId = "merge-123";
      const sourceUserId = "source-user-123";
      const targetUserId = "target-user-456";

      const mockAccountMerge: AccountMerge = {
        id: mergeId,
        sourceUserId,
        targetUserId,
        riskScore: 0.5,
        status: MergeStatus.APPROVED,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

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

      const completedAccountMerge: AccountMerge = {
        ...mockAccountMerge,
        status: MergeStatus.COMPLETED,
        updatedAt: new Date(),
      };

      // Mock repositories
      mockAccountMergeRepository.findById.mockResolvedValue(mockAccountMerge);
      mockUserRepository.findById.mockImplementation(async (userId: string) => {
        if (userId === sourceUserId) return sourceUser;
        if (userId === targetUserId) return targetUser;
        return null;
      });

      mockDeviceContactRepository.findByUserId.mockResolvedValue([]);
      mockAuthSessionRepository.findByUserId.mockResolvedValue([]);
      mockRefreshTokenRepository.findByUserId.mockResolvedValue([]);
      mockOTPRequestRepository.findByUserId.mockResolvedValue([]);
      mockTwoFactorAuthRepository.findByUserId.mockResolvedValue(null);

      mockUserRepository.update.mockImplementation(
        async (userId: string, updates: Partial<User>) => {
          if (userId === sourceUserId) {
            return { ...sourceUser, ...updates };
          }
          if (userId === targetUserId) {
            return { ...targetUser, ...updates };
          }
          return null;
        },
      );

      mockAccountMergeRepository.update.mockResolvedValue(
        completedAccountMerge,
      );

      const result = await authService.processAccountMerge(mergeId);

      expect(mockAccountMergeRepository.findById).toHaveBeenCalledWith(mergeId);
      expect(mockUserRepository.findById).toHaveBeenCalledWith(sourceUserId);
      expect(mockUserRepository.findById).toHaveBeenCalledWith(targetUserId);
      expect(mockAccountMergeRepository.update).toHaveBeenCalledWith(mergeId, {
        status: MergeStatus.COMPLETED,
      });

      expect(result).toEqual(completedAccountMerge);
      expect(result.status).toBe(MergeStatus.COMPLETED);
    });

    it("should throw error when merge request is not approved", async () => {
      const mergeId = "merge-123";

      const mockAccountMerge: AccountMerge = {
        id: mergeId,
        sourceUserId: "source-user-123",
        targetUserId: "target-user-456",
        riskScore: 0.5,
        status: MergeStatus.PENDING, // Not approved
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Mock account merge repository
      mockAccountMergeRepository.findById.mockResolvedValue(mockAccountMerge);

      await expect(authService.processAccountMerge(mergeId)).rejects.toThrow(
        "Account merge request is not approved",
      );
    });
  });
});