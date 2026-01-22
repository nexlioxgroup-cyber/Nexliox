import * as client from "prom-client";

// Create a Registry which registers the metrics
const register = new client.Registry();

// Add a default label which is added to all metrics
register.setDefaultLabels({
  app: "auth-service",
});

// Enable the collection of default metrics
client.collectDefaultMetrics({ register });

// Custom metrics
export const authLatency = new client.Histogram({
  name: "auth_latency_seconds",
  help: "Latency of authentication operations",
  labelNames: ["operation", "status"],
  buckets: [0.01, 0.05, 0.1, 0.2, 0.5, 1, 2, 5],
});

export const authSignupSuccess = new client.Counter({
  name: "auth_signup_success_total",
  help: "Total number of successful signups",
});

export const authSignupFailure = new client.Counter({
  name: "auth_signup_failure_total",
  help: "Total number of failed signups",
  labelNames: ["reason"],
});

export const otpSent = new client.Counter({
  name: "otp_sent_total",
  help: "Total number of OTPs sent",
  labelNames: ["delivery_method"],
});

export const otpDeliveryFailure = new client.Counter({
  name: "otp_delivery_failure_total",
  help: "Total number of OTP delivery failures",
  labelNames: ["delivery_method"],
});

export const otpVerificationSuccess = new client.Counter({
  name: "otp_verification_success_total",
  help: "Total number of successful OTP verifications",
});

export const otpVerificationFailure = new client.Counter({
  name: "otp_verification_failure_total",
  help: "Total number of failed OTP verifications",
  labelNames: ["reason"],
});

export const loginSuccess = new client.Counter({
  name: "login_success_total",
  help: "Total number of successful logins",
});

export const loginFailure = new client.Counter({
  name: "login_failure_total",
  help: "Total number of failed logins",
  labelNames: ["reason"],
});

export const tokenRefreshSuccess = new client.Counter({
  name: "token_refresh_success_total",
  help: "Total number of successful token refreshes",
});

export const tokenRefreshErrors = new client.Counter({
  name: "token_refresh_errors_total",
  help: "Total number of token refresh errors",
});

export const sessionsActiveCount = new client.Gauge({
  name: "sessions_active_count",
  help: "Current number of active sessions",
});

export const sessionsCleanupCount = new client.Counter({
  name: "sessions_cleanup_total",
  help: "Total number of sessions cleaned up",
});

export const suspiciousActivityRate = new client.Counter({
  name: "suspicious_activity_total",
  help: "Total number of suspicious activities detected",
});

export const accountLockCount = new client.Counter({
  name: "account_lock_total",
  help: "Total number of accounts locked",
  labelNames: ["reason"],
});

export const refreshTokenRotationCount = new client.Counter({
  name: "refresh_token_rotation_total",
  help: "Total number of refresh token rotations",
});

export const userVerifiedCount = new client.Counter({
  name: "user_verified_total",
  help: "Total number of users verified",
});

export const accountMergeRequestCount = new client.Counter({
  name: "account_merge_request_total",
  help: "Total number of account merge requests",
  labelNames: ["requires_review"],
});

export const accountMergeCompletedCount = new client.Counter({
  name: "account_merge_completed_total",
  help: "Total number of account merges completed",
});

export const twoFactorAuthEnabledCount = new client.Counter({
  name: "two_factor_auth_enabled_total",
  help: "Total number of 2FA enabled users",
  labelNames: ["method"],
});

export const twoFactorAuthVerificationCount = new client.Counter({
  name: "two_factor_auth_verification_total",
  help: "Total number of 2FA verifications",
  labelNames: ["method", "status"],
});

export const userTierUpgradeCount = new client.Counter({
  name: "user_tier_upgrade_total",
  help: "Total number of user tier upgrades",
  labelNames: ["from_tier", "to_tier"],
});

export const passwordResetRequestCount = new client.Counter({
  name: "password_reset_request_total",
  help: "Total number of password reset requests",
});

export const passwordResetSuccessCount = new client.Counter({
  name: "password_reset_success_total",
  help: "Total number of successful password resets",
});

export const passwordResetFailureCount = new client.Counter({
  name: "password_reset_failure_total",
  help: "Total number of failed password resets",
  labelNames: ["reason"],
});

export const deviceContactsSavedCount = new client.Counter({
  name: "device_contacts_saved_total",
  help: "Total number of device contacts saved",
});

export const deviceContactsRetrievedCount = new client.Counter({
  name: "device_contacts_retrieved_total",
  help: "Total number of device contacts retrieved",
});

export const auditLogEntriesCount = new client.Counter({
  name: "audit_log_entries_total",
  help: "Total number of audit log entries",
  labelNames: ["action", "resource_type"],
});

export const rateLimitExceededCount = new client.Counter({
  name: "rate_limit_exceeded_total",
  help: "Total number of rate limit exceeded events",
  labelNames: ["operation", "identifier_type"],
});

// Register the custom metrics
register.registerMetric(authLatency);
register.registerMetric(authSignupSuccess);
register.registerMetric(authSignupFailure);
register.registerMetric(otpSent);
register.registerMetric(otpDeliveryFailure);
register.registerMetric(otpVerificationSuccess);
register.registerMetric(otpVerificationFailure);
register.registerMetric(loginSuccess);
register.registerMetric(loginFailure);
register.registerMetric(tokenRefreshSuccess);
register.registerMetric(tokenRefreshErrors);
register.registerMetric(sessionsActiveCount);
register.registerMetric(sessionsCleanupCount);
register.registerMetric(suspiciousActivityRate);
register.registerMetric(accountLockCount);
register.registerMetric(refreshTokenRotationCount);
register.registerMetric(userVerifiedCount);
register.registerMetric(accountMergeRequestCount);
register.registerMetric(accountMergeCompletedCount);
register.registerMetric(twoFactorAuthEnabledCount);
register.registerMetric(twoFactorAuthVerificationCount);
register.registerMetric(userTierUpgradeCount);
register.registerMetric(passwordResetRequestCount);
register.registerMetric(passwordResetSuccessCount);
register.registerMetric(passwordResetFailureCount);
register.registerMetric(deviceContactsSavedCount);
register.registerMetric(deviceContactsRetrievedCount);
register.registerMetric(auditLogEntriesCount);
register.registerMetric(rateLimitExceededCount);

export const metricsRegister = register;
