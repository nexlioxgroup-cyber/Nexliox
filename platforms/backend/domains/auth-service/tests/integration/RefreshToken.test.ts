import { Pool, QueryResult } from "pg";
import { AuthServiceImpl } from "../../src/application/services/AuthServiceImpl";
import { UserRepositoryImpl } from "../../src/infrastructure/repositories/UserRepositoryImpl";
import { AuthSessionRepositoryImpl } from "../../src/infrastructure/repositories/AuthSessionRepositoryImpl";
import { RefreshTokenRepositoryImpl } from "../../src/infrastructure/repositories/RefreshTokenRepositoryImpl";
import { OTPRequestRepositoryImpl } from "../../src/infrastructure/repositories/OTPRequestRepositoryImpl";
import { FailedLoginRepositoryImpl } from "../../src/infrastructure/repositories/FailedLoginRepositoryImpl";
import { DeviceContactRepositoryImpl } from "../../src/infrastructure/repositories/DeviceContactRepositoryImpl";
import { AccountMergeRepositoryImpl } from "../../src/infrastructure/repositories/AccountMergeRepositoryImpl";
import { PasswordServiceImpl } from "../../src/infrastructure/services/PasswordServiceImpl";
import { TokenServiceImpl } from "../../src/infrastructure/services/TokenServiceImpl";
import { OTPServiceImpl } from "../../src/infrastructure/services/OTPServiceImpl";
import { SecurityServiceImpl } from "../../src/infrastructure/services/SecurityServiceImpl";
import {
  User,
  UserRole,
  KYCStatus,
  AccountStatus,
} from "../../src/domain/models/User";

// Mock database pool
const mockDbPool = {
  query: jest.fn(),
} as unknown as Pool;

describe("RefreshToken Integration", () => {
  let authService: AuthServiceImpl;
  let userRepository: UserRepositoryImpl;
  let authSessionRepository: AuthSessionRepositoryImpl;
  let refreshTokenRepository: RefreshTokenRepositoryImpl;
  let otpRequestRepository: OTPRequestRepositoryImpl;
  let failedLoginRepository: FailedLoginRepositoryImpl;
  let deviceContactRepository: DeviceContactRepositoryImpl;
  let accountMergeRepository: AccountMergeRepositoryImpl;
  let passwordService: PasswordServiceImpl;
  let tokenService: TokenServiceImpl;
  let otpService: OTPServiceImpl;
  let securityService: SecurityServiceImpl;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();

    // Initialize services
    userRepository = new UserRepositoryImpl(mockDbPool);
    authSessionRepository = new AuthSessionRepositoryImpl(mockDbPool);
    refreshTokenRepository = new RefreshTokenRepositoryImpl(mockDbPool);
    otpRequestRepository = new OTPRequestRepositoryImpl(mockDbPool);
    failedLoginRepository = new FailedLoginRepositoryImpl(mockDbPool);
    deviceContactRepository = new DeviceContactRepositoryImpl(mockDbPool);
    accountMergeRepository = new AccountMergeRepositoryImpl(mockDbPool);
    passwordService = new PasswordServiceImpl();
    tokenService = new TokenServiceImpl();
    otpService = new OTPServiceImpl();
    securityService = new SecurityServiceImpl();

    // Initialize auth service
    authService = new AuthServiceImpl(
      userRepository,
      authSessionRepository,
      refreshTokenRepository,
      otpRequestRepository,
      failedLoginRepository,
      deviceContactRepository,
      accountMergeRepository,
      null as any, // twoFactorAuthRepository
      passwordService,
      tokenService,
      otpService,
      securityService,
      null, // auditLogRepository
    );
  });

  describe("refreshToken", () => {
    it("should refresh tokens successfully", async () => {
      const mockUser = {
        id: "user-id",
        phone: "+1234567890",
        email: "test@example.com",
        username: "testuser",
        passwordHash: "$argon2id$v=19$m=65536,t=3,p=4$someSalt$hashedPassword",
        verified: true,
        kycStatus: KYCStatus.VERIFIED,
        role: UserRole.USER,
        status: AccountStatus.ACTIVE,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const oldRefreshToken = {
        id: "old-refresh-token-id",
        userId: "user-id",
        tokenHash: "old-refresh-token-hash",
        rotatedFrom: null,
        revokedAt: null,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        createdAt: new Date(),
      };

      const newRefreshToken = {
        id: "new-refresh-token-id",
        userId: "user-id",
        tokenHash: "new-refresh-token-hash",
        rotatedFrom: "old-refresh-token-id",
        revokedAt: null,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        createdAt: new Date(),
      };

      // Mock token service methods
      jest
        .spyOn(tokenService, "verifyRefreshToken")
        .mockResolvedValue({ 
          userId: "user-id", 
          tokenId: "old-refresh-token-id",
          iat: Math.floor(Date.now() / 1000),
          exp: Math.floor(Date.now() / 1000) + 3600
        });
      jest
        .spyOn(tokenService, "generateAccessToken")
        .mockResolvedValue("new-access-token");
      jest
        .spyOn(tokenService, "generateRefreshToken")
        .mockResolvedValue("new-refresh-token");
      jest
        .spyOn(passwordService, "hashPassword")
        .mockImplementation(async (token: string) => {
          if (token === "old-refresh-token") {
            return "old-refresh-token-hash";
          } else if (token === "new-refresh-token") {
            return "new-refresh-token-hash";
          }
          return "token-hash";
        });

      // Mock database responses
      const mockQueryResult1: QueryResult = {
        rows: [oldRefreshToken],
        rowCount: 1,
        command: "",
        oid: 0,
        fields: [],
      };
      const mockQueryResult2: QueryResult = {
        rows: [mockUser],
        rowCount: 1,
        command: "",
        oid: 0,
        fields: [],
      };
      const mockQueryResult3: QueryResult = {
        rows: [newRefreshToken],
        rowCount: 1,
        command: "",
        oid: 0,
        fields: [],
      };
      const mockQueryResult4: QueryResult = {
        rows: [{ ...oldRefreshToken, revokedAt: new Date() }],
        rowCount: 1,
        command: "",
        oid: 0,
        fields: [],
      };

      (mockDbPool.query as jest.Mock)
        .mockResolvedValueOnce(mockQueryResult1) // findByTokenHash
        .mockResolvedValueOnce(mockQueryResult2) // findById (user)
        .mockResolvedValueOnce(mockQueryResult3) // create
        .mockResolvedValueOnce(mockQueryResult4); // update

      const result = await authService.refreshToken("old-refresh-token");

      expect(result.accessToken).toBe("new-access-token");
      expect(result.refreshToken).toBe("new-refresh-token");
    });

    it("should throw an error for invalid refresh token", async () => {
      // Mock token service to return null for invalid token
      jest.spyOn(tokenService, "verifyRefreshToken").mockResolvedValue(null);

      await expect(
        authService.refreshToken("invalid-refresh-token"),
      ).rejects.toThrow("Invalid or expired refresh token");
    });

    it("should throw an error for expired refresh token", async () => {
      // Using snake_case to match database column names
      const expiredRefreshToken = {
        id: "expired-refresh-token-id",
        user_id: "user-id",
        token_hash: "expired-refresh-token-hash",
        rotated_from: null,
        revoked_at: null,
        expires_at: new Date(Date.now() - 24 * 60 * 60 * 1000), // Expired yesterday
        created_at: new Date(),
        updated_at: new Date(),
        key_version: "v1"
      };

      // Mock token service to return a token that will be detected as expired
      jest
        .spyOn(tokenService, "verifyRefreshToken")
        .mockResolvedValue({ 
          userId: "user-id", 
          tokenId: "expired-refresh-token-id",
          iat: Math.floor(Date.now() / 1000) - 7200, // 2 hours ago
          exp: Math.floor(Date.now() / 1000) - 3600  // 1 hour ago (expired)
        });
      jest
        .spyOn(passwordService, "hashPassword")
        .mockResolvedValue("expired-refresh-token-hash");

      // ✅ Only ONE mock — return expired token with correct snake_case fields
      (mockDbPool.query as jest.Mock)
        .mockResolvedValueOnce({
          rows: [expiredRefreshToken]
        });

      // ✅ Expect error to be thrown before any update/create operations
      await expect(
        authService.refreshToken("expired-refresh-token"),
      ).rejects.toThrow("Invalid or expired refresh token");

      // ✅ Ensure only the one expected DB call happened (refresh token lookup)
      expect(mockDbPool.query).toHaveBeenCalledTimes(1);
    });

    it("should throw an error for revoked refresh token", async () => {
      // Using snake_case to match database column names
      const revokedRefreshToken = {
        id: "revoked-refresh-token-id",
        user_id: "user-id",
        token_hash: "revoked-refresh-token-hash",
        rotated_from: null,
        revoked_at: new Date(), // Already revoked
        expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        created_at: new Date(),
        updated_at: new Date(),
        key_version: "v1"
      };

      // Mock token service to return valid token
      jest
        .spyOn(tokenService, "verifyRefreshToken")
        .mockResolvedValue({ 
          userId: "user-id", 
          tokenId: "revoked-refresh-token-id",
          iat: Math.floor(Date.now() / 1000),
          exp: Math.floor(Date.now() / 1000) + 3600
        });
      jest
        .spyOn(passwordService, "hashPassword")
        .mockResolvedValue("revoked-refresh-token-hash");

      // ✅ Only ONE mock — return revoked token with correct snake_case fields
      (mockDbPool.query as jest.Mock)
        .mockResolvedValueOnce({
          rows: [revokedRefreshToken]
        });

      // ✅ Expect error to be thrown before any update/create operations
      await expect(
        authService.refreshToken("revoked-refresh-token"),
      ).rejects.toThrow("Invalid or expired refresh token");

      // ✅ Ensure only the one expected DB call happened (refresh token lookup)
      expect(mockDbPool.query).toHaveBeenCalledTimes(1);
    });

  });
});