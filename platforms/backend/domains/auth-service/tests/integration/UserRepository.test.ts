import { Pool, QueryResult } from "pg";
import { UserRepositoryImpl } from "../../src/infrastructure/repositories/UserRepositoryImpl";
import {
  User,
  UserRole,
  KYCStatus,
  AccountStatus,
  UserTier,
} from "../../src/domain/models/User";

// Mock database pool
const mockDbPool = {
  query: jest.fn(),
} as unknown as Pool;

describe("UserRepository Integration", () => {
  let userRepository: UserRepositoryImpl;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
    userRepository = new UserRepositoryImpl(mockDbPool);
  });

  describe("create", () => {
    it("should create a new user", async () => {
      const userData = {
        phone: "+1234567890",
        email: "test@example.com",
        username: "testuser",
        passwordHash: "hashed-password",
        verified: false,
        kycStatus: KYCStatus.NOT_SUBMITTED,
        role: UserRole.USER,
        status: AccountStatus.ACTIVE,
        tier: UserTier.BASIC,
      };

      const mockResult = {
        id: "user-id",
        phone: "+1234567890",
        email: "test@example.com",
        username: "testuser",
        password_hash: "hashed-password",
        verified: false,
        kyc_status: "not_submitted",
        role: "user",
        status: "active",
        tier: "basic",
        created_at: new Date("2025-01-01T00:00:00.000Z"),
        updated_at: new Date("2025-01-01T00:00:00.000Z"),
        deleted_at: null,
      };

      const mockQueryResult: QueryResult = {
        rows: [mockResult],
        rowCount: 1,
        command: "",
        oid: 0,
        fields: [],
      };

      (mockDbPool.query as jest.Mock).mockResolvedValueOnce(mockQueryResult);

      const user = await userRepository.create(userData);

      expect(user).toEqual({
        id: "user-id",
        phone: "+1234567890",
        email: "test@example.com",
        username: "testuser",
        passwordHash: "hashed-password",
        verified: false,
        kycStatus: KYCStatus.NOT_SUBMITTED,
        role: UserRole.USER,
        status: AccountStatus.ACTIVE,
        tier: UserTier.BASIC,
        createdAt: mockResult.created_at,
        updatedAt: mockResult.updated_at,
        deletedAt: null,
      });
      expect(mockDbPool.query).toHaveBeenCalledWith(
        expect.stringContaining("INSERT INTO users"),
        [
          "+1234567890",
          "test@example.com",
          "testuser",
          "hashed-password",
          false,
          "not_submitted",
          "user",
          "active",
          "basic",
        ],
      );
    });
  });

  describe("findById", () => {
    it("should find a user by ID", async () => {
      const mockResult = {
        id: "user-id",
        phone: "+1234567890",
        email: "test@example.com",
        username: "testuser",
        password_hash: "hashed-password",
        verified: true,
        kyc_status: "verified",
        role: "user",
        status: "active",
        tier: "basic",
        created_at: new Date("2025-01-01T00:00:00.000Z"),
        updated_at: new Date("2025-01-01T00:00:00.000Z"),
        deleted_at: null,
      };

      const mockQueryResult: QueryResult = {
        rows: [mockResult],
        rowCount: 1,
        command: "",
        oid: 0,
        fields: [],
      };

      (mockDbPool.query as jest.Mock).mockResolvedValueOnce(mockQueryResult);

      const user = await userRepository.findById("user-id");

      expect(user).toEqual({
        id: "user-id",
        phone: "+1234567890",
        email: "test@example.com",
        username: "testuser",
        passwordHash: "hashed-password",
        verified: true,
        kycStatus: KYCStatus.VERIFIED,
        role: UserRole.USER,
        status: AccountStatus.ACTIVE,
        tier: UserTier.BASIC,
        createdAt: mockResult.created_at,
        updatedAt: mockResult.updated_at,
        deletedAt: null,
      });
    });

    it("should return null if user not found", async () => {
      const mockQueryResult: QueryResult = {
        rows: [],
        rowCount: 0,
        command: "",
        oid: 0,
        fields: [],
      };

      (mockDbPool.query as jest.Mock).mockResolvedValueOnce(mockQueryResult);

      const user = await userRepository.findById("non-existent-id");

      expect(user).toBeNull();
    });
  });

  describe("findByPhone", () => {
    it("should find a user by phone number", async () => {
      const mockResult = {
        id: "user-id",
        phone: "+1234567890",
        email: "test@example.com",
        username: "testuser",
        password_hash: "hashed-password",
        verified: true,
        kyc_status: "verified",
        role: "user",
        status: "active",
        tier: "basic",
        created_at: new Date("2025-01-01T00:00:00.000Z"),
        updated_at: new Date("2025-01-01T00:00:00.000Z"),
        deleted_at: null,
      };

      const mockQueryResult: QueryResult = {
        rows: [mockResult],
        rowCount: 1,
        command: "",
        oid: 0,
        fields: [],
      };

      (mockDbPool.query as jest.Mock).mockResolvedValueOnce(mockQueryResult);

      const user = await userRepository.findByPhone("+1234567890");

      expect(user).toEqual({
        id: "user-id",
        phone: "+1234567890",
        email: "test@example.com",
        username: "testuser",
        passwordHash: "hashed-password",
        verified: true,
        kycStatus: KYCStatus.VERIFIED,
        role: UserRole.USER,
        status: AccountStatus.ACTIVE,
        tier: UserTier.BASIC,
        createdAt: mockResult.created_at,
        updatedAt: mockResult.updated_at,
        deletedAt: null,
      });
    });
  });

  describe("findByEmail", () => {
    it("should find a user by email", async () => {
      const mockResult = {
        id: "user-id",
        phone: "+1234567890",
        email: "test@example.com",
        username: "testuser",
        password_hash: "hashed-password",
        verified: true,
        kyc_status: "verified",
        role: "user",
        status: "active",
        tier: "basic",
        created_at: new Date("2025-01-01T00:00:00.000Z"),
        updated_at: new Date("2025-01-01T00:00:00.000Z"),
        deleted_at: null,
      };

      const mockQueryResult: QueryResult = {
        rows: [mockResult],
        rowCount: 1,
        command: "",
        oid: 0,
        fields: [],
      };

      (mockDbPool.query as jest.Mock).mockResolvedValueOnce(mockQueryResult);

      const user = await userRepository.findByEmail("test@example.com");

      expect(user).toEqual({
        id: "user-id",
        phone: "+1234567890",
        email: "test@example.com",
        username: "testuser",
        passwordHash: "hashed-password",
        verified: true,
        kycStatus: KYCStatus.VERIFIED,
        role: UserRole.USER,
        status: AccountStatus.ACTIVE,
        tier: UserTier.BASIC,
        createdAt: mockResult.created_at,
        updatedAt: mockResult.updated_at,
        deletedAt: null,
      });
    });
  });

  describe("findByUsername", () => {
    it("should find a user by username", async () => {
      const mockResult = {
        id: "user-id",
        phone: "+1234567890",
        email: "test@example.com",
        username: "testuser",
        password_hash: "hashed-password",
        verified: true,
        kyc_status: "verified",
        role: "user",
        status: "active",
        tier: "basic",
        created_at: new Date("2025-01-01T00:00:00.000Z"),
        updated_at: new Date("2025-01-01T00:00:00.000Z"),
        deleted_at: null,
      };

      const mockQueryResult: QueryResult = {
        rows: [mockResult],
        rowCount: 1,
        command: "",
        oid: 0,
        fields: [],
      };

      (mockDbPool.query as jest.Mock).mockResolvedValueOnce(mockQueryResult);

      const user = await userRepository.findByUsername("testuser");

      expect(user).toEqual({
        id: "user-id",
        phone: "+1234567890",
        email: "test@example.com",
        username: "testuser",
        passwordHash: "hashed-password",
        verified: true,
        kycStatus: KYCStatus.VERIFIED,
        role: UserRole.USER,
        status: AccountStatus.ACTIVE,
        tier: UserTier.BASIC,
        createdAt: mockResult.created_at,
        updatedAt: mockResult.updated_at,
        deletedAt: null,
      });
    });
  });

  describe("update", () => {
    it("should update a user", async () => {
      const updates = {
        email: "updated@example.com",
        verified: true,
      };

      const mockResult = {
        id: "user-id",
        phone: "+1234567890",
        email: "updated@example.com",
        username: "testuser",
        password_hash: "hashed-password",
        verified: true,
        kyc_status: "not_submitted",
        role: "user",
        status: "active",
        tier: "basic",
        created_at: new Date(),
        updated_at: new Date(),
        deleted_at: null,
      };

      const mockQueryResult: QueryResult = {
        rows: [mockResult],
        rowCount: 1,
        command: "",
        oid: 0,
        fields: [],
      };

      (mockDbPool.query as jest.Mock).mockResolvedValueOnce(mockQueryResult);

      const user = await userRepository.update("user-id", updates);

      expect(user).toEqual({
        id: "user-id",
        phone: "+1234567890",
        email: "updated@example.com",
        username: "testuser",
        passwordHash: "hashed-password",
        verified: true,
        kycStatus: KYCStatus.NOT_SUBMITTED,
        role: UserRole.USER,
        status: AccountStatus.ACTIVE,
        tier: UserTier.BASIC,
        createdAt: mockResult.created_at,
        updatedAt: mockResult.updated_at,
        deletedAt: null,
      });
    });
  });

  describe("delete", () => {
    it("should mark a user as deleted", async () => {
      const mockQueryResult: QueryResult = {
        rows: [],
        rowCount: 1,
        command: "",
        oid: 0,
        fields: [],
      };

      (mockDbPool.query as jest.Mock).mockResolvedValueOnce(mockQueryResult);

      await userRepository.delete("user-id");

      expect(mockDbPool.query).toHaveBeenCalledWith(
        "UPDATE users SET deleted_at = CURRENT_TIMESTAMP WHERE id = $1",
        ["user-id"],
      );
    });
  });

  describe("findActive", () => {
    it("should find all active users", async () => {
      const mockResults = [
        {
          id: "user-id-1",
          phone: "+1234567890",
          email: "test1@example.com",
          username: "testuser1",
          password_hash: "hashed-password",
          verified: true,
          kyc_status: "verified",
          role: "user",
          status: "active",
          tier: "basic",
          created_at: new Date(),
          updated_at: new Date(),
          deleted_at: null,
        },
        {
          id: "user-id-2",
          phone: "+1234567891",
          email: "test2@example.com",
          username: "testuser2",
          password_hash: "hashed-password",
          verified: true,
          kyc_status: "verified",
          role: "user",
          status: "active",
          tier: "basic",
          created_at: new Date(),
          updated_at: new Date(),
          deleted_at: null,
        },
      ];

      const mockQueryResult: QueryResult = {
        rows: mockResults,
        rowCount: 2,
        command: "",
        oid: 0,
        fields: [],
      };

      (mockDbPool.query as jest.Mock).mockResolvedValueOnce(mockQueryResult);

      const users = await userRepository.findActive();

      expect(users).toHaveLength(2);
      expect(users[0]).toEqual({
        id: "user-id-1",
        phone: "+1234567890",
        email: "test1@example.com",
        username: "testuser1",
        passwordHash: "hashed-password",
        verified: true,
        kycStatus: KYCStatus.VERIFIED,
        role: UserRole.USER,
        status: AccountStatus.ACTIVE,
        tier: UserTier.BASIC,
        createdAt: mockResults[0].created_at,
        updatedAt: mockResults[0].updated_at,
        deletedAt: null,
      });
    });
  });
});
