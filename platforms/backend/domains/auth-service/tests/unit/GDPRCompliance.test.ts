import { AuthDsrService } from "../../src/application/services/DsrService";
import {
  User,
  UserRole,
  KYCStatus,
  AccountStatus,
  UserTier,
} from "../../src/domain/models/User";
import { AuthSession } from "../../src/domain/models/AuthSession";
import { DeviceContact } from "../../src/domain/models/DeviceContact";
import { AuditLogRepository } from "../../src/domain/repositories/AuditLogRepository";
import { AuditLogEntity } from "../../src/domain/models/AuditLog";

// Mock repositories
class MockUserRepository {
  async findById(id: string): Promise<User | null> {
    if (id === "user1") {
      return {
        id: "user1",
        phone: "+1234567890",
        email: "test@example.com",
        username: "testuser",
        passwordHash: "hash123",
        verified: true,
        kycStatus: KYCStatus.VERIFIED,
        role: UserRole.USER,
        status: AccountStatus.ACTIVE,
        tier: UserTier.GOLD,
        createdAt: new Date("2025-01-01T00:00:00.000Z"),
        updatedAt: new Date("2025-01-01T00:00:00.000Z"),
      };
    }
    return null;
  }

  async update(id: string, updates: Partial<User>): Promise<User> {
    const user = await this.findById(id);
    if (!user) throw new Error("User not found");
    return { ...user, ...updates };
  }
}

class MockAuthSessionRepository {
  async findByUserId(userId: string): Promise<AuthSession[]> {
    if (userId === "user1") {
      return [
        {
          id: "session1",
          userId: "user1",
          deviceId: "device123",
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
          expiresAt: new Date("2025-01-02T00:00:00.000Z"), // 1 day from fixed timestamp
          createdAt: new Date("2025-01-01T00:00:00.000Z"),
          updatedAt: new Date("2025-01-01T00:00:00.000Z"),
        },
      ];
    }
    return [];
  }

  async deleteByUserId(userId: string): Promise<number> {
    return userId === "user1" ? 1 : 0;
  }

  async update(
    id: string,
    updates: Partial<AuthSession>,
  ): Promise<AuthSession> {
    const sessions = await this.findByUserId("user1");
    const session = sessions.find((s) => s.id === id);
    if (!session) throw new Error("Session not found");
    return { ...session, ...updates };
  }
}

class MockDeviceContactRepository {
  async findByUserId(userId: string): Promise<DeviceContact[]> {
    if (userId === "user1") {
      return [
        {
          id: "contact1",
          userId: "user1",
          encryptedPayloadRef: "encrypted123",
          consentGiven: true,
          consentTimestamp: new Date("2025-01-01T00:00:00.000Z"),
          createdAt: new Date("2025-01-01T00:00:00.000Z"),
          updatedAt: new Date("2025-01-01T00:00:00.000Z"),
        },
      ];
    }
    return [];
  }

  async deleteByUserId(userId: string): Promise<number> {
    return userId === "user1" ? 1 : 0;
  }

  async update(
    id: string,
    updates: Partial<DeviceContact>,
  ): Promise<DeviceContact> {
    const contacts = await this.findByUserId("user1");
    const contact = contacts.find((c) => c.id === id);
    if (!contact) throw new Error("Contact not found");
    return { ...contact, ...updates };
  }
}

// Add mocks for other repositories
class MockRefreshTokenRepository {
  async findByUserId(userId: string): Promise<any[]> {
    return [];
  }

  async deleteByUserId(userId: string): Promise<number> {
    return 0;
  }

  async update(id: string, updates: Partial<any>): Promise<any> {
    return {};
  }
}

class MockOTPRequestRepository {
  async findByUserId(userId: string): Promise<any[]> {
    return [];
  }

  async deleteByUserId(userId: string): Promise<number> {
    return 0;
  }

  async update(id: string, updates: Partial<any>): Promise<any> {
    return {};
  }
}

class MockFailedLoginRepository {
  async findByUserId(userId: string): Promise<any[]> {
    return [];
  }

  async deleteByUserId(userId: string): Promise<number> {
    return 0;
  }

  async update(id: string, updates: Partial<any>): Promise<any> {
    return {};
  }
}

class MockAccountMergeRepository {
  async findByUserId(userId: string): Promise<any[]> {
    return [];
  }

  async deleteByUserId(userId: string): Promise<number> {
    return 0;
  }

  async update(id: string, updates: Partial<any>): Promise<any> {
    return {};
  }
}

class MockTwoFactorAuthRepository {
  async findByUserId(userId: string): Promise<any> {
    if (userId === "user1") {
      return {
        id: "2fa1",
        userId: "user1",
        method: "totp",
        isEnabled: true,
        secret: "secret123",
        backupCodes: ["code1", "code2"],
        lastUsedAt: new Date("2025-01-01T00:00:00.000Z"),
        createdAt: new Date("2025-01-01T00:00:00.000Z"),
        updatedAt: new Date("2025-01-01T00:00:00.000Z"),
      };
    }
    return null;
  }

  async deleteTwoFactorAuth(id: string): Promise<void> {
    // Do nothing
  }

  async updateTwoFactorAuth(id: string, updates: Partial<any>): Promise<any> {
    return {};
  }
}

// Mock audit log repository
class MockAuditLogRepository implements AuditLogRepository {
  private auditLogs: AuditLogEntity[] = [];

  async save(log: AuditLogEntity): Promise<void> {
    this.auditLogs.push(log);
  }

  async findById(id: string): Promise<AuditLogEntity | null> {
    return this.auditLogs.find((log) => log.id === id) || null;
  }

  async findByUserId(userId: string): Promise<AuditLogEntity[]> {
    return this.auditLogs.filter((log) => log.userId === userId);
  }

  async findByAction(action: string): Promise<AuditLogEntity[]> {
    return this.auditLogs.filter((log) => log.action === action);
  }

  async findByResourceType(resourceType: string): Promise<AuditLogEntity[]> {
    return this.auditLogs.filter((log) => log.resourceType === resourceType);
  }

  async deleteById(id: string): Promise<void> {
    this.auditLogs = this.auditLogs.filter((log) => log.id !== id);
  }

  async deleteOlderThan(date: Date): Promise<number> {
    const initialLength = this.auditLogs.length;
    this.auditLogs = this.auditLogs.filter((log) => log.createdAt >= date);
    return initialLength - this.auditLogs.length;
  }
}

describe("GDPR Compliance - DSR Service", () => {
  let dsrService: AuthDsrService;
  let auditLogRepository: MockAuditLogRepository;

  beforeEach(() => {
    auditLogRepository = new MockAuditLogRepository();

    dsrService = new AuthDsrService(
      new MockUserRepository() as any,
      new MockAuthSessionRepository() as any,
      new MockRefreshTokenRepository() as any,
      new MockOTPRequestRepository() as any,
      new MockFailedLoginRepository() as any,
      new MockDeviceContactRepository() as any,
      new MockAccountMergeRepository() as any,
      new MockTwoFactorAuthRepository() as any,
    );

    dsrService.setAuditLogRepository(auditLogRepository);
  });

  describe("exportUserData", () => {
    it("should export all user data correctly", async () => {
      const exports = await dsrService.exportUserData("user1");

      expect(exports).toHaveLength(4); // user profile, sessions, device contacts, and 2FA (null in mock)
      expect(exports[0].serviceName).toBe("auth");
      expect(exports[0].data[0].type).toBe("user_profile");
      expect(exports[0].data[0].data.phone).toBe("+1234567890");

      // Check that audit logs were created
      const auditLogs = await auditLogRepository.findByAction(
        "dsr_export_requested",
      );
      expect(auditLogs).toHaveLength(1);
    });

    it("should handle export errors gracefully", async () => {
      // Mock a repository to throw an error
      const mockSessionRepo = new MockAuthSessionRepository() as any;
      mockSessionRepo.findByUserId = jest
        .fn()
        .mockRejectedValue(new Error("Database error"));

      const serviceWithFaultyRepo = new AuthDsrService(
        new MockUserRepository() as any,
        mockSessionRepo,
        new MockRefreshTokenRepository() as any,
        new MockOTPRequestRepository() as any,
        new MockFailedLoginRepository() as any,
        new MockDeviceContactRepository() as any,
        new MockAccountMergeRepository() as any,
        new MockTwoFactorAuthRepository() as any,
      );

      serviceWithFaultyRepo.setAuditLogRepository(auditLogRepository);

      await expect(
        serviceWithFaultyRepo.exportUserData("user1"),
      ).rejects.toThrow("Database error");

      // Check that audit logs were created for the failure
      const failureLogs =
        await auditLogRepository.findByAction("dsr_export_failed");
      expect(failureLogs).toHaveLength(1);
    });
  });

  describe("deleteUserData", () => {
    it("should delete user data and anonymize user profile", async () => {
      const deletedCount = await dsrService.deleteUserData("user1");

      expect(deletedCount).toBeGreaterThan(0);

      // Check that audit logs were created
      const auditLogs = await auditLogRepository.findByAction(
        "dsr_delete_requested",
      );
      expect(auditLogs).toHaveLength(1);
    });

    it("should handle delete errors gracefully", async () => {
      // Mock a repository to throw an error
      const mockSessionRepo = new MockAuthSessionRepository() as any;
      mockSessionRepo.deleteByUserId = jest
        .fn()
        .mockRejectedValue(new Error("Database error"));

      const serviceWithFaultyRepo = new AuthDsrService(
        new MockUserRepository() as any,
        mockSessionRepo,
        new MockRefreshTokenRepository() as any,
        new MockOTPRequestRepository() as any,
        new MockFailedLoginRepository() as any,
        new MockDeviceContactRepository() as any,
        new MockAccountMergeRepository() as any,
        new MockTwoFactorAuthRepository() as any,
      );

      serviceWithFaultyRepo.setAuditLogRepository(auditLogRepository);

      await expect(
        serviceWithFaultyRepo.deleteUserData("user1"),
      ).rejects.toThrow("Database error");

      // Check that audit logs were created for the failure
      const failureLogs =
        await auditLogRepository.findByAction("dsr_delete_failed");
      expect(failureLogs).toHaveLength(1);
    });
  });

  describe("anonymizeUserData", () => {
    it("should anonymize user data", async () => {
      const anonymizedCount = await dsrService.anonymizeUserData("user1");

      expect(anonymizedCount).toBeGreaterThan(0);

      // Check that audit logs were created
      const auditLogs = await auditLogRepository.findByAction(
        "dsr_anonymize_requested",
      );
      expect(auditLogs).toHaveLength(1);
    });

    it("should handle anonymize errors gracefully", async () => {
      // Mock a repository to throw an error
      const mockSessionRepo = new MockAuthSessionRepository() as any;
      mockSessionRepo.findByUserId = jest
        .fn()
        .mockRejectedValue(new Error("Database error"));

      const serviceWithFaultyRepo = new AuthDsrService(
        new MockUserRepository() as any,
        mockSessionRepo,
        new MockRefreshTokenRepository() as any,
        new MockOTPRequestRepository() as any,
        new MockFailedLoginRepository() as any,
        new MockDeviceContactRepository() as any,
        new MockAccountMergeRepository() as any,
        new MockTwoFactorAuthRepository() as any,
      );

      serviceWithFaultyRepo.setAuditLogRepository(auditLogRepository);

      await expect(
        serviceWithFaultyRepo.anonymizeUserData("user1"),
      ).rejects.toThrow("Database error");

      // Check that audit logs were created for the failure
      const failureLogs = await auditLogRepository.findByAction(
        "dsr_anonymize_failed",
      );
      expect(failureLogs).toHaveLength(1);
    });
  });
});
