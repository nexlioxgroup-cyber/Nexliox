import {
  DsrServiceInterface,
  DsrRequest,
  UserDataExport,
} from "../../../../../platform/dist/index.js";
import {
  User,
  UserRole,
  KYCStatus,
  AccountStatus,
} from "../../domain/models/User";
import { AuthSession } from "../../domain/models/AuthSession";
import { RefreshToken } from "../../domain/models/RefreshToken";
import { OTPRequest } from "../../domain/models/OTPRequest";
import { FailedLogin } from "../../domain/models/FailedLogin";
import { DeviceContact } from "../../domain/models/DeviceContact";
import { AccountMerge } from "../../domain/models/AccountMerge";
import { TwoFactorAuth } from "../../domain/models/TwoFactorAuth";

import { UserRepository } from "../../domain/repositories/UserRepository";
import { AuthSessionRepository } from "../../domain/repositories/AuthSessionRepository";
import { RefreshTokenRepository } from "../../domain/repositories/RefreshTokenRepository";
import { OTPRequestRepository } from "../../domain/repositories/OTPRequestRepository";
import { FailedLoginRepository } from "../../domain/repositories/FailedLoginRepository";
import { DeviceContactRepository } from "../../domain/repositories/DeviceContactRepository";
import { AccountMergeRepository } from "../../domain/repositories/AccountMergeRepository";
import { TwoFactorAuthRepository } from "../../domain/repositories/TwoFactorAuthRepository";

// Import audit logging
import { AuditLogRepository } from "../../domain/repositories/AuditLogRepository";

export class AuthDsrService implements DsrServiceInterface {
  private auditLogRepository: AuditLogRepository | null = null;

  constructor(
    private userRepository: UserRepository,
    private authSessionRepository: AuthSessionRepository,
    private refreshTokenRepository: RefreshTokenRepository,
    private otpRequestRepository: OTPRequestRepository,
    private failedLoginRepository: FailedLoginRepository,
    private deviceContactRepository: DeviceContactRepository,
    private accountMergeRepository: AccountMergeRepository,
    private twoFactorAuthRepository: TwoFactorAuthRepository,
  ) {}

  setAuditLogRepository(auditLogRepository: AuditLogRepository): void {
    this.auditLogRepository = auditLogRepository;
  }

  async createDsrRequest(
    userId: string,
    type: "export" | "delete" | "anonymize" | "correct",
    reason?: string,
  ): Promise<DsrRequest> {
    // This would be handled by the centralized service
    throw new Error("Not implemented - use centralized DSR service");
  }

  async processExportRequest(requestId: string): Promise<UserDataExport[]> {
    // This would be handled by the centralized service
    throw new Error("Not implemented - use centralized DSR service");
  }

  async processDeletionRequest(requestId: string): Promise<number> {
    // This would be handled by the centralized service
    throw new Error("Not implemented - use centralized DSR service");
  }

  async processAnonymizationRequest(requestId: string): Promise<number> {
    // This would be handled by the centralized service
    throw new Error("Not implemented - use centralized DSR service");
  }

  async processCorrectionRequest(
    requestId: string,
    corrections: Record<string, any>,
  ): Promise<boolean> {
    // This would be handled by the centralized service
    throw new Error("Not implemented - use centralized DSR service");
  }

  async getDsrRequestStatus(requestId: string): Promise<DsrRequest> {
    // This would be handled by the centralized service
    throw new Error("Not implemented - use centralized DSR service");
  }

  async cancelDsrRequest(requestId: string): Promise<boolean> {
    // This would be handled by the centralized service
    throw new Error("Not implemented - use centralized DSR service");
  }

  /**
   * Log audit actions for DSR operations
   * @param action The action being performed
   * @param resourceType The type of resource
   * @param userId The user ID
   * @param resourceId The resource ID (optional)
   * @param details Additional details (optional)
   */
  private async logAuditAction(
    action: string,
    resourceType: string,
    userId?: string,
    resourceId?: string,
    details?: any,
  ): Promise<void> {
    if (!this.auditLogRepository) {
      console.warn("Audit logging repository not configured");
      return;
    }

    try {
      const auditLog = await import("../../domain/models/AuditLog").then(
        (module) =>
          module.AuditLogEntity.create(
            action,
            resourceType,
            userId,
            resourceId,
            details,
          ),
      );
      await this.auditLogRepository.save(auditLog);
    } catch (error) {
      console.error("Failed to log audit action", error);
    }
  }

  /**
   * Export all user data for GDPR right to access
   * @param userId The user ID
   * @returns Array of user data exports
   */
  async exportUserData(userId: string): Promise<UserDataExport[]> {
    const exports: UserDataExport[] = [];

    try {
      // Log the export request
      await this.logAuditAction(
        "dsr_export_requested",
        "user_data",
        userId,
        undefined,
        { userId },
      );

      // Export user profile data
      const user = await this.userRepository.findById(userId);
      if (user) {
        exports.push({
          userId,
          serviceName: "auth",
          data: [
            {
              type: "user_profile",
              data: {
                id: user.id,
                phone: user.phone,
                email: user.email,
                username: user.username,
                verified: user.verified,
                kycStatus: user.kycStatus,
                role: user.role,
                status: user.status,
                tier: user.tier,
                createdAt: user.createdAt,
                updatedAt: user.updatedAt,
              },
            },
          ],
          exportedAt: new Date(),
        });
      }

      // Export authentication sessions
      const sessions = await this.authSessionRepository.findByUserId(userId);
      if (sessions.length > 0) {
        exports.push({
          userId,
          serviceName: "auth",
          data: sessions.map((session) => ({
            type: "auth_session",
            data: {
              id: session.id,
              deviceId: session.deviceId,
              deviceMetadata: session.deviceMetadata,
              ipHash: session.ipHash,
              userAgentHash: session.userAgentHash,
              expiresAt: session.expiresAt,
              createdAt: session.createdAt,
              updatedAt: session.updatedAt,
            },
          })),
          exportedAt: new Date(),
        });
      }

      // Export refresh tokens (without sensitive data)
      const refreshTokens =
        await this.refreshTokenRepository.findByUserId(userId);
      if (refreshTokens.length > 0) {
        exports.push({
          userId,
          serviceName: "auth",
          data: refreshTokens.map((token) => ({
            type: "refresh_token",
            data: {
              id: token.id,
              userId: token.userId,
              rotatedFrom: token.rotatedFrom,
              revokedAt: token.revokedAt,
              expiresAt: token.expiresAt,
              createdAt: token.createdAt,
            },
          })),
          exportedAt: new Date(),
        });
      }

      // Export OTP requests (without sensitive data)
      const otpRequests = await this.otpRequestRepository.findByUserId(userId);
      if (otpRequests.length > 0) {
        exports.push({
          userId,
          serviceName: "auth",
          data: otpRequests.map((otp) => ({
            type: "otp_request",
            data: {
              id: otp.id,
              phone: otp.phone,
              attempts: otp.attempts,
              status: otp.status,
              expiresAt: otp.expiresAt,
              createdAt: otp.createdAt,
            },
          })),
          exportedAt: new Date(),
        });
      }

      // Export failed login attempts
      const failedLogins =
        await this.failedLoginRepository.findByUserId(userId);
      if (failedLogins.length > 0) {
        exports.push({
          userId,
          serviceName: "auth",
          data: failedLogins.map((failedLogin) => ({
            type: "failed_login",
            data: {
              id: failedLogin.id,
              identifier: failedLogin.identifier,
              ipHash: failedLogin.ipHash,
              userAgentHash: failedLogin.userAgentHash,
              count: failedLogin.count,
              lastAttemptAt: failedLogin.lastAttemptAt,
              blockedUntil: failedLogin.blockedUntil,
              createdAt: failedLogin.createdAt,
            },
          })),
          exportedAt: new Date(),
        });
      }

      // Export device contacts
      const deviceContacts =
        await this.deviceContactRepository.findByUserId(userId);
      if (deviceContacts.length > 0) {
        exports.push({
          userId,
          serviceName: "auth",
          data: deviceContacts.map((contact) => ({
            type: "device_contact",
            data: {
              id: contact.id,
              userId: contact.userId,
              consentGiven: contact.consentGiven,
              consentTimestamp: contact.consentTimestamp,
              createdAt: contact.createdAt,
              updatedAt: contact.updatedAt,
            },
          })),
          exportedAt: new Date(),
        });
      }

      // Export account merges
      const accountMerges =
        await this.accountMergeRepository.findByUserId(userId);
      if (accountMerges.length > 0) {
        exports.push({
          userId,
          serviceName: "auth",
          data: accountMerges.map((merge) => ({
            type: "account_merge",
            data: {
              id: merge.id,
              sourceUserId: merge.sourceUserId,
              targetUserId: merge.targetUserId,
              riskScore: merge.riskScore,
              status: merge.status,
              createdAt: merge.createdAt,
              updatedAt: merge.updatedAt,
            },
          })),
          exportedAt: new Date(),
        });
      }

      // Export two-factor authentication data
      const twoFactorAuth =
        await this.twoFactorAuthRepository.findByUserId(userId);
      if (twoFactorAuth) {
        exports.push({
          userId,
          serviceName: "auth",
          data: [
            {
              type: "two_factor_auth",
              data: {
                id: twoFactorAuth.id,
                userId: twoFactorAuth.userId,
                method: twoFactorAuth.method,
                isEnabled: twoFactorAuth.isEnabled,
                lastUsedAt: twoFactorAuth.lastUsedAt,
                createdAt: twoFactorAuth.createdAt,
                updatedAt: twoFactorAuth.updatedAt,
              },
            },
          ],
          exportedAt: new Date(),
        });
      }

      // Log successful export
      await this.logAuditAction(
        "dsr_export_completed",
        "user_data",
        userId,
        undefined,
        {
          userId,
          exportCount: exports.length,
        },
      );

      console.log(`Exported ${exports.length} data sets for user ${userId}`);
    } catch (error: any) {
      // Log export failure
      await this.logAuditAction(
        "dsr_export_failed",
        "user_data",
        userId,
        undefined,
        {
          userId,
          error: error.message,
        },
      );
      console.error(`Failed to export user data for user ${userId}:`, error);
      throw error;
    }

    return exports;
  }

  /**
   * Delete all user data for GDPR right to be forgotten
   * @param userId The user ID
   * @returns Number of records deleted
   */
  async deleteUserData(userId: string): Promise<number> {
    let totalDeleted = 0;

    try {
      // Log the deletion request
      await this.logAuditAction(
        "dsr_delete_requested",
        "user_data",
        userId,
        undefined,
        { userId },
      );

      // Delete authentication sessions
      const deletedSessions =
        await this.authSessionRepository.deleteByUserId(userId);
      totalDeleted += deletedSessions;

      // Delete refresh tokens
      const deletedTokens =
        await this.refreshTokenRepository.deleteByUserId(userId);
      totalDeleted += deletedTokens;

      // Delete OTP requests
      const deletedOtps =
        await this.otpRequestRepository.deleteByUserId(userId);
      totalDeleted += deletedOtps;

      // Delete failed login attempts
      const deletedFailedLogins =
        await this.failedLoginRepository.deleteByUserId(userId);
      totalDeleted += deletedFailedLogins;

      // Delete device contacts
      const deletedDeviceContacts =
        await this.deviceContactRepository.deleteByUserId(userId);
      totalDeleted += deletedDeviceContacts;

      // Delete account merges
      const deletedAccountMerges =
        await this.accountMergeRepository.deleteByUserId(userId);
      totalDeleted += deletedAccountMerges;

      // Delete two-factor authentication data
      const twoFactorAuth =
        await this.twoFactorAuthRepository.findByUserId(userId);
      if (twoFactorAuth) {
        await this.twoFactorAuthRepository.deleteTwoFactorAuth(
          twoFactorAuth.id,
        );
        totalDeleted += 1;
      }

      // Anonymize user data (instead of deleting the user record to maintain referential integrity)
      const user = await this.userRepository.findById(userId);
      if (user) {
        await this.userRepository.update(userId, {
          phone: `DELETED_${userId}`,
          email: `deleted_${userId}@example.com`,
          username: `deleted_${userId}`,
          passwordHash: "DELETED",
          verified: false,
          kycStatus: KYCStatus.NOT_SUBMITTED,
          role: UserRole.USER,
          status: AccountStatus.DELETED,
        });
        // We don't increment totalDeleted here because we're anonymizing, not deleting
      }

      // Log successful deletion
      await this.logAuditAction(
        "dsr_delete_completed",
        "user_data",
        userId,
        undefined,
        {
          userId,
          deletedCount: totalDeleted,
        },
      );

      console.log(`Deleted ${totalDeleted} records for user ${userId}`);
    } catch (error: any) {
      // Log deletion failure
      await this.logAuditAction(
        "dsr_delete_failed",
        "user_data",
        userId,
        undefined,
        {
          userId,
          error: error.message,
        },
      );
      console.error(`Failed to delete user data for user ${userId}:`, error);
      throw error;
    }

    return totalDeleted;
  }

  /**
   * Anonymize user data for GDPR right to erasure with retention requirements
   * @param userId The user ID
   * @returns Number of records anonymized
   */
  async anonymizeUserData(userId: string): Promise<number> {
    let totalAnonymized = 0;

    try {
      // Log the anonymization request
      await this.logAuditAction(
        "dsr_anonymize_requested",
        "user_data",
        userId,
        undefined,
        { userId },
      );

      // Anonymize authentication sessions
      const sessions = await this.authSessionRepository.findByUserId(userId);
      for (const session of sessions) {
        await this.authSessionRepository.update(session.id, {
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
        totalAnonymized += 1;
      }

      // Anonymize refresh tokens (just remove the hash)
      const tokens = await this.refreshTokenRepository.findByUserId(userId);
      for (const token of tokens) {
        await this.refreshTokenRepository.update(token.id, {
          tokenHash: "ANONYMIZED",
        });
        totalAnonymized += 1;
      }

      // Anonymize OTP requests
      const otpRequests = await this.otpRequestRepository.findByUserId(userId);
      for (const otp of otpRequests) {
        await this.otpRequestRepository.update(otp.id, {
          phone: "ANONYMIZED",
          codeHash: "ANONYMIZED",
        });
        totalAnonymized += 1;
      }

      // Anonymize failed login attempts
      const failedLogins =
        await this.failedLoginRepository.findByUserId(userId);
      for (const failedLogin of failedLogins) {
        await this.failedLoginRepository.update(failedLogin.id, {
          identifier: "ANONYMIZED",
          ipHash: "ANONYMIZED",
          userAgentHash: "ANONYMIZED",
        });
        totalAnonymized += 1;
      }

      // Anonymize device contacts
      const deviceContacts =
        await this.deviceContactRepository.findByUserId(userId);
      for (const contact of deviceContacts) {
        await this.deviceContactRepository.update(contact.id, {
          encryptedPayloadRef: "ANONYMIZED",
        });
        totalAnonymized += 1;
      }

      // Anonymize account merges
      const accountMerges =
        await this.accountMergeRepository.findByUserId(userId);
      for (const merge of accountMerges) {
        await this.accountMergeRepository.update(merge.id, {
          sourceUserId: "ANONYMIZED",
          targetUserId: "ANONYMIZED",
        });
        totalAnonymized += 1;
      }

      // Anonymize two-factor authentication data
      const twoFactorAuth =
        await this.twoFactorAuthRepository.findByUserId(userId);
      if (twoFactorAuth) {
        await this.twoFactorAuthRepository.updateTwoFactorAuth(
          twoFactorAuth.id,
          {
            secret: "ANONYMIZED",
            backupCodes: [],
          },
        );
        totalAnonymized += 1;
      }

      // Anonymize user data
      const user = await this.userRepository.findById(userId);
      if (user) {
        await this.userRepository.update(userId, {
          phone: "ANONYMIZED",
          email: "anonymized@example.com",
          username: `anonymized_${userId}`,
          passwordHash: "ANONYMIZED",
          verified: false,
        });
        totalAnonymized += 1;
      }

      // Log successful anonymization
      await this.logAuditAction(
        "dsr_anonymize_completed",
        "user_data",
        userId,
        undefined,
        {
          userId,
          anonymizedCount: totalAnonymized,
        },
      );

      console.log(`Anonymized ${totalAnonymized} records for user ${userId}`);
    } catch (error: any) {
      // Log anonymization failure
      await this.logAuditAction(
        "dsr_anonymize_failed",
        "user_data",
        userId,
        undefined,
        {
          userId,
          error: error.message,
        },
      );
      console.error(`Failed to anonymize user data for user ${userId}:`, error);
      throw error;
    }

    return totalAnonymized;
  }
}
