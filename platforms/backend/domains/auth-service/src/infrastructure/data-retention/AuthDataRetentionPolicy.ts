/**
 * Data retention policies for the Auth Service
 * These policies define how long different types of data should be retained
 * and what should happen to them after the retention period expires
 */

export interface AuthDataRetentionPolicy {
  dataType: string;
  retentionPeriod: number; // in days
  retentionType: "delete" | "anonymize" | "archive";
  description: string;
}

export const AUTH_DATA_RETENTION_POLICIES: AuthDataRetentionPolicy[] = [
  {
    dataType: "auth_sessions",
    retentionPeriod: 30, // 30 days
    retentionType: "delete",
    description: "Authentication sessions older than 30 days should be deleted",
  },
  {
    dataType: "refresh_tokens",
    retentionPeriod: 30, // 30 days
    retentionType: "delete",
    description: "Expired refresh tokens older than 30 days should be deleted",
  },
  {
    dataType: "otp_requests",
    retentionPeriod: 7, // 7 days
    retentionType: "delete",
    description: "OTP requests older than 7 days should be deleted",
  },
  {
    dataType: "failed_logins",
    retentionPeriod: 90, // 90 days
    retentionType: "delete",
    description: "Failed login attempts older than 90 days should be deleted",
  },
  {
    dataType: "device_contacts",
    retentionPeriod: 365, // 1 year
    retentionType: "delete",
    description: "Device contacts older than 1 year should be deleted",
  },
  {
    dataType: "account_merges",
    retentionPeriod: 365, // 1 year
    retentionType: "delete",
    description: "Completed account merges older than 1 year should be deleted",
  },
  {
    dataType: "two_factor_auth",
    retentionPeriod: 365, // 1 year
    retentionType: "delete",
    description: "2FA data for deleted users should be deleted after 1 year",
  },
  {
    dataType: "audit_logs",
    retentionPeriod: 365, // 1 year
    retentionType: "delete",
    description: "Audit logs older than 1 year should be deleted",
  },
  {
    dataType: "users",
    retentionPeriod: 3650, // 10 years
    retentionType: "anonymize",
    description: "Deleted user profiles should be anonymized after 10 years",
  },
];

/**
 * GDPR compliance data retention policies
 * These policies ensure compliance with GDPR requirements for data minimization and retention
 */
export const GDPR_COMPLIANCE_POLICIES: AuthDataRetentionPolicy[] = [
  {
    dataType: "device_contacts",
    retentionPeriod: 365, // 1 year
    retentionType: "delete",
    description:
      "Device contacts should be deleted after 1 year to comply with GDPR data minimization principle",
  },
  {
    dataType: "audit_logs",
    retentionPeriod: 365, // 1 year
    retentionType: "delete",
    description:
      "Audit logs should be deleted after 1 year to comply with GDPR data minimization principle",
  },
  {
    dataType: "users",
    retentionPeriod: 3650, // 10 years
    retentionType: "anonymize",
    description:
      "Deleted user profiles should be anonymized after 10 years to comply with GDPR right to erasure",
  },
];
