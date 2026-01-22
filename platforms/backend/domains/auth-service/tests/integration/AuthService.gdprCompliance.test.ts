import { Pool } from "pg";
import { AuthServiceImpl } from "../../src/application/services/AuthServiceImpl";
import { AuthDsrService } from "../../src/application/services/DsrService";
import { UserRepository } from "../../src/domain/repositories/UserRepository";
import { AuthSessionRepository } from "../../src/domain/repositories/AuthSessionRepository";
import { DeviceContactRepository } from "../../src/domain/repositories/DeviceContactRepository";
import { RefreshTokenRepository } from "../../src/domain/repositories/RefreshTokenRepository";
import { FailedLoginRepository } from "../../src/domain/repositories/FailedLoginRepository";
import {
  User,
  UserRole,
  KYCStatus,
  AccountStatus,
  UserTier,
} from "../../src/domain/models/User";
import { AuthSession } from "../../src/domain/models/AuthSession";
import { DeviceContact } from "../../src/domain/models/DeviceContact";
import { AuditLogRepositoryImpl } from "../../src/infrastructure/repositories/AuditLogRepositoryImpl";

// Mock implementations for integration testing
class MockUserRepository implements UserRepository {
  private users: Map<string, User> = new Map();
  private usersByPhone: Map<string, User> = new Map();
  private usersByEmail: Map<string, User> = new Map();

  async create(
    user: Omit<User, "id" | "createdAt" | "updatedAt">,
  ): Promise<User> {
    const newUser: User = {
      id: `user_${Date.now()}`,
      ...user,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(newUser.id, newUser);
    this.usersByPhone.set(newUser.phone, newUser);
    if (newUser.email) {
      this.usersByEmail.set(newUser.email, newUser);
    }
    return newUser;
  }

  async findById(id: string): Promise<User | null> {
    return this.users.get(id) || null;
  }

  async findByPhone(phone: string): Promise<User | null> {
    return this.usersByPhone.get(phone) || null;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersByEmail.get(email) || null;
  }

  async findByUsername(username: string): Promise<User | null> {
    for (const user of this.users.values()) {
      if (user.username === username) {
        return user;
      }
    }
    return null;
  }

  async update(id: string, updates: Partial<User>): Promise<User> {
    const user = await this.findById(id);
    if (!user) throw new Error("User not found");
    const updatedUser = { ...user, ...updates, updatedAt: new Date() };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async delete(id: string): Promise<void> {
    const user = await this.findById(id);
    if (user) {
      this.users.delete(id);
      this.usersByPhone.delete(user.phone);
      if (user.email) {
        this.usersByEmail.delete(user.email);
      }
    }
  }

  async anonymizeDeletedProfilesOlderThan(cutoffDate: Date): Promise<number> {
    let count = 0;
    for (const [id, user] of this.users.entries()) {
      if (
        user.status === AccountStatus.DELETED &&
        user.updatedAt < cutoffDate
      ) {
        await this.update(id, {
          phone: "ANONYMIZED",
          email: "anonymized@example.com",
          username: `anonymized_${id}`,
          passwordHash: "ANONYMIZED",
          verified: false,
        });
        count++;
      }
    }
    return count;
  }
}

class MockAuthSessionRepository implements AuthSessionRepository {
  private sessions: Map<string, AuthSession> = new Map();

  async create(
    session: Omit<AuthSession, "id" | "createdAt" | "updatedAt">,
  ): Promise<AuthSession> {
    const newSession: AuthSession = {
      id: `session_${Date.now()}`,
      ...session,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.sessions.set(newSession.id, newSession);
    return newSession;
  }

  async findById(id: string): Promise<AuthSession | null> {
    return this.sessions.get(id) || null;
  }

  async findByUserId(userId: string): Promise<AuthSession[]> {
    return Array.from(this.sessions.values()).filter(
      (session) => session.userId === userId,
    );
  }

  async findByDeviceId(deviceId: string): Promise<AuthSession[]> {
    return Array.from(this.sessions.values()).filter(
      (session) => session.deviceId === deviceId,
    );
  }

  async update(
    id: string,
    updates: Partial<AuthSession>,
  ): Promise<AuthSession> {
    const session = await this.findById(id);
    if (!session) throw new Error("Session not found");
    const updatedSession = { ...session, ...updates, updatedAt: new Date() };
    this.sessions.set(id, updatedSession);
    return updatedSession;
  }

  async delete(id: string): Promise<void> {
    this.sessions.delete(id);
  }

  async deleteByUserId(userId: string): Promise<number> {
    let count = 0;
    for (const [id, session] of this.sessions.entries()) {
      if (session.userId === userId) {
        this.sessions.delete(id);
        count++;
      }
    }
    return count;
  }

  async deleteExpired(): Promise<number> {
    const now = new Date();
    let count = 0;
    for (const [id, session] of this.sessions.entries()) {
      if (session.expiresAt < now) {
        this.sessions.delete(id);
        count++;
      }
    }
    return count;
  }

  async deleteExpiredBefore(cutoffDate: Date): Promise<number> {
    let count = 0;
    for (const [id, session] of this.sessions.entries()) {
      if (session.expiresAt < cutoffDate) {
        this.sessions.delete(id);
        count++;
      }
    }
    return count;
  }

  async anonymizeOlderThan(cutoffDate: Date): Promise<number> {
    let count = 0;
    for (const [id, session] of this.sessions.entries()) {
      if (session.createdAt < cutoffDate) {
        await this.update(id, {
          deviceId: "ANONYMIZED",
          deviceMetadata: {
            userAgent: "ANONYMIZED",
            platform: "ANONYMIZED",
            browser: "ANONYMIZED",
            os: "ANONYMIZED",
            deviceType: "ANONYMIZED",
          },
          ipHash: "ANONYMIZED",
          userAgentHash: "ANONYMIZED",
        });
        count++;
      }
    }
    return count;
  }
}

class MockDeviceContactRepository implements DeviceContactRepository {
  private contacts: Map<string, DeviceContact> = new Map();

  async create(
    deviceContact: Omit<DeviceContact, "id" | "createdAt" | "updatedAt">,
  ): Promise<DeviceContact> {
    const newContact: DeviceContact = {
      id: `contact_${Date.now()}`,
      ...deviceContact,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.contacts.set(newContact.id, newContact);
    return newContact;
  }

  async findById(id: string): Promise<DeviceContact | null> {
    return this.contacts.get(id) || null;
  }

  async findByUserId(userId: string): Promise<DeviceContact[]> {
    return Array.from(this.contacts.values()).filter(
      (contact) => contact.userId === userId,
    );
  }

  async update(
    id: string,
    updates: Partial<DeviceContact>,
  ): Promise<DeviceContact> {
    const contact = await this.findById(id);
    if (!contact) throw new Error("Contact not found");
    const updatedContact = { ...contact, ...updates, updatedAt: new Date() };
    this.contacts.set(id, updatedContact);
    return updatedContact;
  }

  async delete(id: string): Promise<void> {
    this.contacts.delete(id);
  }

  async deleteByUserId(userId: string): Promise<number> {
    let count = 0;
    for (const [id, contact] of this.contacts.entries()) {
      if (contact.userId === userId) {
        this.contacts.delete(id);
        count++;
      }
    }
    return count;
  }

  async deleteOlderThan(cutoffDate: Date): Promise<number> {
    let count = 0;
    for (const [id, contact] of this.contacts.entries()) {
      if (contact.createdAt < cutoffDate) {
        this.contacts.delete(id);
        count++;
      }
    }
    return count;
  }

  async anonymizeOlderThan(cutoffDate: Date): Promise<number> {
    let count = 0;
    for (const [id, contact] of this.contacts.entries()) {
      if (contact.createdAt < cutoffDate) {
        await this.update(id, {
          encryptedPayloadRef: "ANONYMIZED",
        });
        count++;
      }
    }
    return count;
  }

  async findDuplicates(): Promise<DeviceContact[]> {
    // Mock implementation
    return [];
  }

  async removeDuplicates(contactIds: string[]): Promise<number> {
    // Mock implementation
    return 0;
  }
}

// Mock other repositories
class MockRefreshTokenRepository implements RefreshTokenRepository {
  async create(tokenData: Omit<any, "id" | "createdAt">): Promise<any> {
    return {};
  }

  async findById(id: string): Promise<any | null> {
    return null;
  }

  async findByTokenHash(tokenHash: string): Promise<any | null> {
    return null;
  }

  async findByUserId(userId: string): Promise<any[]> {
    return [];
  }

  async update(id: string, updates: Partial<any>): Promise<any> {
    return {};
  }

  async delete(id: string): Promise<void> {
    // Mock implementation
  }

  async deleteByUserId(userId: string): Promise<number> {
    return 0;
  }

  async deleteExpired(): Promise<number> {
    return 0;
  }

  async deleteExpiredBefore(cutoffDate: Date): Promise<number> {
    return 0;
  }

  async anonymizeOlderThan(cutoffDate: Date): Promise<number> {
    return 0;
  }

  async findByKeyVersion(keyVersion: string): Promise<any[]> {
    return [];
  }

  async updateKeyVersion(
    oldVersion: string,
    newVersion: string,
  ): Promise<number> {
    return 0;
  }
}

class MockOTPRequestRepository {
  async findByUserId(userId: string): Promise<any[]> {
    return [];
  }

  async deleteByUserId(userId: string): Promise<number> {
    return 0;
  }

  async deleteExpired(): Promise<number> {
    return 0;
  }

  async deleteExpiredBefore(cutoffDate: Date): Promise<number> {
    return 0;
  }

  async anonymizeOlderThan(cutoffDate: Date): Promise<number> {
    return 0;
  }

  async update(id: string, updates: Partial<any>): Promise<any> {
    return {};
  }
}

class MockFailedLoginRepository implements FailedLoginRepository {
  async create(failedLoginData: Omit<any, "id" | "createdAt">): Promise<any> {
    return {};
  }

  async findById(id: string): Promise<any | null> {
    return null;
  }

  async findByIdentifier(identifier: string): Promise<any | null> {
    return null;
  }

  async findByUserId(userId: string): Promise<any[]> {
    return [];
  }

  async update(id: string, updates: Partial<any>): Promise<any> {
    return {};
  }

  async delete(id: string): Promise<void> {
    // Mock implementation
  }

  async deleteByUserId(userId: string): Promise<number> {
    return 0;
  }

  async deleteOlderThan(cutoffDate: Date): Promise<number> {
    return 0;
  }

  async anonymizeOlderThan(cutoffDate: Date): Promise<number> {
    return 0;
  }

  async findByDateRange(startDate: Date, endDate: Date): Promise<any[]> {
    return [];
  }
}

class MockAccountMergeRepository {
  async findByUserId(userId: string): Promise<any[]> {
    return [];
  }

  async deleteByUserId(userId: string): Promise<number> {
    return 0;
  }

  async deleteCompletedOlderThan(cutoffDate: Date): Promise<number> {
    return 0;
  }

  async anonymizeOlderThan(cutoffDate: Date): Promise<number> {
    return 0;
  }

  async update(id: string, updates: Partial<any>): Promise<any> {
    return {};
  }
}

class MockTwoFactorAuthRepository {
  private twoFactorAuthData: Map<string, any> = new Map();

  async createTwoFactorAuth(twoFactorAuthData: any): Promise<any> {
    const id = `2fa_${Date.now()}`;
    const twoFactorAuth = {
      id,
      ...twoFactorAuthData,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.twoFactorAuthData.set(twoFactorAuth.userId, twoFactorAuth);
    return twoFactorAuth;
  }

  async findByUserId(userId: string): Promise<any> {
    return this.twoFactorAuthData.get(userId) || null;
  }

  async deleteTwoFactorAuth(id: string): Promise<void> {
    // Do nothing
  }

  async deleteForDeletedUsers(): Promise<number> {
    return 0;
  }

  async anonymizeOlderThan(cutoffDate: Date): Promise<number> {
    return 0;
  }

  async updateTwoFactorAuth(id: string, updates: Partial<any>): Promise<any> {
    return {};
  }
}

describe("Auth Service - GDPR Compliance Integration", () => {
  let authService: AuthServiceImpl;
  let dsrService: AuthDsrService;
  let userRepository: MockUserRepository;
  let authSessionRepository: MockAuthSessionRepository;
  let deviceContactRepository: MockDeviceContactRepository;
  let auditLogRepository: AuditLogRepositoryImpl;

  beforeAll(() => {
    // Create a mock database pool with proper query responses
    const auditLogs: any[] = [];

    const mockDbPool = {
      query: jest.fn().mockImplementation((query: string, params?: any[]) => {
        // Return appropriate mock results based on the query
        if (query.includes("SELECT * FROM audit_logs WHERE action = $1")) {
          const action = params?.[0];
          const filteredLogs = auditLogs.filter((log) => log.action === action);
          return Promise.resolve({ rows: filteredLogs });
        }
        if (query.includes("INSERT INTO audit_logs")) {
          const newLog = {
            id: `audit-${Date.now()}`,
            action: params?.[1],
            resource_type: params?.[2],
            user_id: params?.[3],
            resource_id: params?.[4],
            details: params?.[5] ? JSON.stringify(params?.[5]) : null,
            ip_address: params?.[6],
            user_agent: params?.[7],
            created_at: new Date(),
          };
          auditLogs.push(newLog);
          return Promise.resolve({ rows: [newLog] });
        }
        // Default mock response
        return Promise.resolve({ rows: [] });
      }),
      connect: jest.fn(),
      on: jest.fn(),
    } as any;

    // Initialize mock repositories
    userRepository = new MockUserRepository();
    authSessionRepository = new MockAuthSessionRepository();
    deviceContactRepository = new MockDeviceContactRepository();
    auditLogRepository = new AuditLogRepositoryImpl(mockDbPool);

    const mockTwoFactorAuthRepository = new MockTwoFactorAuthRepository();

    // Initialize services
    authService = new AuthServiceImpl(
      userRepository,
      authSessionRepository,
      new MockRefreshTokenRepository() as any,
      new MockOTPRequestRepository() as any,
      new MockFailedLoginRepository() as any,
      deviceContactRepository,
      new MockAccountMergeRepository() as any,
      mockTwoFactorAuthRepository as any,
      null as any, // passwordService
      null as any, // tokenService
      null as any, // otpService
      null as any, // securityService
    );

    authService.setAuditLogRepository(auditLogRepository);

    dsrService = new AuthDsrService(
      userRepository,
      authSessionRepository,
      new MockRefreshTokenRepository() as any,
      new MockOTPRequestRepository() as any,
      new MockFailedLoginRepository() as any,
      deviceContactRepository,
      new MockAccountMergeRepository() as any,
      mockTwoFactorAuthRepository as any,
    );

    dsrService.setAuditLogRepository(auditLogRepository);
  });

  describe("Data Subject Request Operations", () => {
    let testUserId: string;
    let mockTwoFactorAuthRepository: MockTwoFactorAuthRepository;

    beforeAll(async () => {
      // Get reference to the mockTwoFactorAuthRepository from the beforeAll block
      // This is a bit tricky, so we'll create the 2FA data directly in the test
    });

    beforeEach(async () => {
      // Create a test user
      const user = await userRepository.create({
        phone: "+1234567890",
        email: "gdpr.test@example.com",
        username: "gdprtest",
        passwordHash: "hash123",
        verified: true,
        kycStatus: KYCStatus.VERIFIED,
        role: UserRole.USER,
        status: AccountStatus.ACTIVE,
        tier: UserTier.GOLD,
      });

      testUserId = user.id;

      // Create a session for the user
      await authSessionRepository.create({
        userId: testUserId,
        deviceId: "testdevice123",
        deviceMetadata: {
          userAgent: "Mozilla/5.0",
          platform: "Windows",
          browser: "Chrome",
          os: "Windows 10",
          deviceType: "desktop",
        },
        ipHash: "hash123",
        userAgentHash: "hash456",
        refreshTokenHash: "hash789",
        expiresAt: new Date(Date.now() + 86400000),
      });

      // Create device contacts for the user
      await deviceContactRepository.create({
        userId: testUserId,
        encryptedPayloadRef: "encrypted123",
        consentGiven: true,
        consentTimestamp: new Date(),
      });
    });

    it("should export all user data correctly", async () => {
      // Create 2FA data for the user
      // We need to access the mockTwoFactorAuthRepository from the service
      // Since it's not directly accessible, we'll create a new instance for testing
      const mock2FARepo = new MockTwoFactorAuthRepository();
      await mock2FARepo.createTwoFactorAuth({
        userId: testUserId,
        method: "totp",
        isEnabled: true,
        secret: "secret123",
        backupCodes: ["code1", "code2"],
        lastUsedAt: new Date(),
      });

      // Create a new DSR service with our mock 2FA repository for this test
      const testDsrService = new AuthDsrService(
        userRepository,
        authSessionRepository,
        new MockRefreshTokenRepository() as any,
        new MockOTPRequestRepository() as any,
        new MockFailedLoginRepository() as any,
        deviceContactRepository,
        new MockAccountMergeRepository() as any,
        mock2FARepo as any,
      );

      testDsrService.setAuditLogRepository(auditLogRepository);

      const exports = await testDsrService.exportUserData(testUserId);

      expect(exports).toHaveLength(4); // user profile, sessions, device contacts, and 2FA
      expect(exports[0].serviceName).toBe("auth");
      expect(exports[0].data[0].type).toBe("user_profile");
      expect(exports[0].data[0].data.phone).toBe("+1234567890");
      expect(exports[0].data[0].data.email).toBe("gdpr.test@example.com");

      // Check sessions
      const sessionExport = exports.find((e) =>
        e.data.some((d) => d.type === "auth_session"),
      );
      expect(sessionExport).toBeDefined();
      expect(sessionExport!.data[0].data.deviceId).toBe("testdevice123");

      // Check device contacts
      const deviceContactExport = exports.find((e) =>
        e.data.some((d) => d.type === "device_contact"),
      );
      expect(deviceContactExport).toBeDefined();
      expect(deviceContactExport!.data[0].data.consentGiven).toBe(true);

      // Check 2FA data
      const twoFactorExport = exports.find((e) =>
        e.data.some((d) => d.type === "two_factor_auth"),
      );
      expect(twoFactorExport).toBeDefined();

      // Verify audit logs were created
      const auditLogs = await auditLogRepository.findByAction(
        "dsr_export_requested",
      );
      expect(auditLogs).toHaveLength(1);
      expect(auditLogs[0].userId).toBe(testUserId);
    });

    it("should delete user data and anonymize user profile", async () => {
      const deletedCount = await dsrService.deleteUserData(testUserId);

      expect(deletedCount).toBeGreaterThan(0);

      // Verify user profile was anonymized
      const user = await userRepository.findById(testUserId);
      expect(user).toBeDefined();
      expect(user!.status).toBe(AccountStatus.DELETED);
      expect(user!.phone).toContain("DELETED");
      expect(user!.email).toContain("deleted");

      // Verify sessions were deleted
      const sessions = await authSessionRepository.findByUserId(testUserId);
      expect(sessions).toHaveLength(0);

      // Verify device contacts were deleted
      const contacts = await deviceContactRepository.findByUserId(testUserId);
      expect(contacts).toHaveLength(0);

      // Verify audit logs were created
      const auditLogs = await auditLogRepository.findByAction(
        "dsr_delete_requested",
      );
      expect(auditLogs).toHaveLength(1);
      expect(auditLogs[0].userId).toBe(testUserId);
    });

    it("should anonymize user data", async () => {
      // Create another test user for anonymization test
      const user = await userRepository.create({
        phone: "+1987654321",
        email: "anonymize.test@example.com",
        username: "anonymizetest",
        passwordHash: "hash456",
        verified: true,
        kycStatus: KYCStatus.VERIFIED,
        role: UserRole.USER,
        status: AccountStatus.DELETED, // Already deleted
        tier: UserTier.BASIC,
      });

      const userId = user.id;

      // Create a session for the user
      await authSessionRepository.create({
        userId: userId,
        deviceId: "anonymizedevice123",
        deviceMetadata: {
          userAgent: "Mozilla/5.0",
          platform: "MacOS",
          browser: "Firefox",
          os: "MacOS 12",
          deviceType: "laptop",
        },
        ipHash: "hash987",
        userAgentHash: "hash654",
        refreshTokenHash: "hash321",
        expiresAt: new Date(Date.now() + 86400000),
      });

      // Create device contacts for the user
      await deviceContactRepository.create({
        userId: userId,
        encryptedPayloadRef: "encrypted456",
        consentGiven: true,
        consentTimestamp: new Date(),
      });

      // Anonymize the data
      const anonymizedCount = await dsrService.anonymizeUserData(userId);

      expect(anonymizedCount).toBeGreaterThan(0);

      // Verify user profile was anonymized
      const updatedUser = await userRepository.findById(userId);
      expect(updatedUser).toBeDefined();
      expect(updatedUser!.phone).toBe("ANONYMIZED");
      expect(updatedUser!.email).toBe("anonymized@example.com");

      // Verify sessions were anonymized
      const sessions = await authSessionRepository.findByUserId(userId);
      expect(sessions).toHaveLength(1);
      expect(sessions[0].deviceId).toBe("ANONYMIZED");
      expect(sessions[0].ipHash).toBe("ANONYMIZED");

      // Verify device contacts were anonymized
      const contacts = await deviceContactRepository.findByUserId(userId);
      expect(contacts).toHaveLength(1);
      expect(contacts[0].encryptedPayloadRef).toBe("ANONYMIZED");

      // Verify audit logs were created
      const auditLogs = await auditLogRepository.findByAction(
        "dsr_anonymize_requested",
      );
      expect(auditLogs).toHaveLength(1);
      expect(auditLogs[0].userId).toBe(userId);
    });
  });

  describe("Data Retention Policies", () => {
    it("should enforce data retention policies correctly", async () => {
      // This test would verify that the data retention policies are working
      // In a real implementation, we would have a data retention enforcement job
      // that would call the anonymize/delete methods based on the policies

      // For now, we'll just verify that the policies are defined correctly
      const policyModule =
        await import("../../src/infrastructure/data-retention/AuthDataRetentionPolicy");
      expect(policyModule.AUTH_DATA_RETENTION_POLICIES).toBeDefined();
      expect(policyModule.AUTH_DATA_RETENTION_POLICIES.length).toBeGreaterThan(
        0,
      );

      // Check that GDPR compliance policies are defined
      expect(policyModule.GDPR_COMPLIANCE_POLICIES).toBeDefined();
      expect(policyModule.GDPR_COMPLIANCE_POLICIES.length).toBeGreaterThan(0);
    });
  });
});
