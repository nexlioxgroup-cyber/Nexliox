// Define the DataRetentionAdapter interface locally to avoid cross-package imports
interface DataRetentionAdapter {
  deleteDataOlderThan(dataType: string, cutoffDate: Date): Promise<number>;
  anonymizeDataOlderThan(dataType: string, cutoffDate: Date): Promise<number>;
  archiveDataOlderThan(dataType: string, cutoffDate: Date): Promise<number>;
}

import { UserRepository } from "../../domain/repositories/UserRepository";
import { AuthSessionRepository } from "../../domain/repositories/AuthSessionRepository";
import { RefreshTokenRepository } from "../../domain/repositories/RefreshTokenRepository";
import { OTPRequestRepository } from "../../domain/repositories/OTPRequestRepository";
import { FailedLoginRepository } from "../../domain/repositories/FailedLoginRepository";
import { DeviceContactRepository } from "../../domain/repositories/DeviceContactRepository";
import { AccountMergeRepository } from "../../domain/repositories/AccountMergeRepository";
import { TwoFactorAuthRepository } from "../../domain/repositories/TwoFactorAuthRepository";
import { AuditLogRepository } from "../../domain/repositories/AuditLogRepository";

export class AuthDataRetentionAdapter implements DataRetentionAdapter {
  constructor(
    private userRepository: UserRepository,
    private authSessionRepository: AuthSessionRepository,
    private refreshTokenRepository: RefreshTokenRepository,
    private otpRequestRepository: OTPRequestRepository,
    private failedLoginRepository: FailedLoginRepository,
    private deviceContactRepository: DeviceContactRepository,
    private accountMergeRepository: AccountMergeRepository,
    private twoFactorAuthRepository: TwoFactorAuthRepository,
    private auditLogRepository: AuditLogRepository,
  ) {}

  async deleteDataOlderThan(
    dataType: string,
    cutoffDate: Date,
  ): Promise<number> {
    switch (dataType) {
      case "auth_sessions":
        // Delete expired sessions older than cutoff date
        return await this.authSessionRepository.deleteExpiredBefore(cutoffDate);

      case "refresh_tokens":
        // Delete expired refresh tokens older than cutoff date
        return await this.refreshTokenRepository.deleteExpiredBefore(
          cutoffDate,
        );

      case "otp_requests":
        // Delete expired OTP requests older than cutoff date
        return await this.otpRequestRepository.deleteExpiredBefore(cutoffDate);

      case "failed_logins":
        // Delete failed login attempts older than cutoff date
        return await this.failedLoginRepository.deleteOlderThan(cutoffDate);

      case "device_contacts":
        // For device contacts, we might want to delete them if they're older than a certain period
        // This would be a business decision based on privacy requirements
        return await this.deviceContactRepository.deleteOlderThan(cutoffDate);

      case "account_merges":
        // Delete completed account merges older than cutoff date
        return await this.accountMergeRepository.deleteCompletedOlderThan(
          cutoffDate,
        );

      case "two_factor_auth":
        // Delete 2FA data for deleted users
        return await this.twoFactorAuthRepository.deleteForDeletedUsers();

      case "audit_logs":
        // Delete audit logs older than cutoff date
        return await this.auditLogRepository.deleteOlderThan(cutoffDate);

      default:
        console.warn(`Unknown data type for deletion: ${dataType}`);
        return 0;
    }
  }

  async anonymizeDataOlderThan(
    dataType: string,
    cutoffDate: Date,
  ): Promise<number> {
    switch (dataType) {
      case "users":
        // Anonymize deleted user profiles older than cutoff date
        return await this.userRepository.anonymizeDeletedProfilesOlderThan(
          cutoffDate,
        );

      case "auth_sessions":
        // Anonymize session data (remove identifying information)
        return await this.authSessionRepository.anonymizeOlderThan(cutoffDate);

      case "refresh_tokens":
        // Anonymize refresh token data
        return await this.refreshTokenRepository.anonymizeOlderThan(cutoffDate);

      case "otp_requests":
        // Anonymize OTP request data
        return await this.otpRequestRepository.anonymizeOlderThan(cutoffDate);

      case "failed_logins":
        // Anonymize failed login data
        return await this.failedLoginRepository.anonymizeOlderThan(cutoffDate);

      case "device_contacts":
        // Anonymize device contact data
        return await this.deviceContactRepository.anonymizeOlderThan(
          cutoffDate,
        );

      case "account_merges":
        // Anonymize account merge data
        return await this.accountMergeRepository.anonymizeOlderThan(cutoffDate);

      case "two_factor_auth":
        // Anonymize 2FA data
        return await this.twoFactorAuthRepository.anonymizeOlderThan(
          cutoffDate,
        );

      default:
        console.warn(`Unknown data type for anonymization: ${dataType}`);
        return 0;
    }
  }

  async archiveDataOlderThan(
    dataType: string,
    cutoffDate: Date,
  ): Promise<number> {
    // For the auth service, archiving might not be as common as deletion or anonymization
    // but we can implement it for certain data types if needed
    switch (dataType) {
      default:
        console.warn(`Unknown data type for archiving: ${dataType}`);
        return 0;
    }
  }
}
