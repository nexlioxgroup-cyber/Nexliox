#!/usr/bin/env ts-node

/**
 * Auth Service Expiry Job Runner
 *
 * This script runs background jobs for cleaning up expired tokens,
 * sessions, and other time-sensitive data.
 */

import { loadAppConfig } from "../config/app-config";
import { validateEnv } from "../config/env-schema";
import { Pool } from "pg";
import { SecretsResolver } from "../config/secrets";
import { AuthSessionRepositoryImpl } from "../src/infrastructure/repositories/AuthSessionRepositoryImpl";
import { RefreshTokenRepositoryImpl } from "../src/infrastructure/repositories/RefreshTokenRepositoryImpl";
import { OTPRequestRepositoryImpl } from "../src/infrastructure/repositories/OTPRequestRepositoryImpl";
import { AuditLogRepositoryImpl } from "../src/infrastructure/repositories/AuditLogRepositoryImpl";

async function runExpiryJob() {
  try {
    // Validate environment variables
    validateEnv(process.env);

    // Load application configuration
    const config = loadAppConfig();

    console.log("Starting auth expiry job...");
    console.log(
      `Connecting to database: ${config.dbHost}:${config.dbPort}/${config.dbName}`,
    );
    console.log(`Connecting to Redis: ${config.redisUrl}`);

    // Resolve database password from Vault/KMS
    const dbPassword = await SecretsResolver.resolveSecret(
      config.dbPasswordRef,
    );

    // Create database connection pool
    const dbPool = new Pool({
      host: config.dbHost,
      port: config.dbPort,
      database: config.dbName,
      user: config.dbUser,
      password: dbPassword,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    });

    // Initialize repositories
    const authSessionRepository = new AuthSessionRepositoryImpl(dbPool);
    const refreshTokenRepository = new RefreshTokenRepositoryImpl(dbPool);
    const otpRequestRepository = new OTPRequestRepositoryImpl(dbPool);
    const auditLogRepository = new AuditLogRepositoryImpl(dbPool);

    // Calculate cutoff dates for different retention periods
    const now = new Date();

    // For sessions and tokens: 30 days retention
    const sessionCutoff = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    // For OTP requests: 1 day retention (24 hours)
    const otpCutoff = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    // For audit logs: 90 days retention
    const auditLogCutoff = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);

    console.log("Cleaning up expired JWT tokens...");
    const expiredTokens =
      await refreshTokenRepository.deleteExpiredBefore(sessionCutoff);
    console.log(`Removed ${expiredTokens} expired refresh tokens`);

    console.log("Removing expired sessions...");
    const expiredSessions =
      await authSessionRepository.deleteExpiredBefore(sessionCutoff);
    console.log(`Removed ${expiredSessions} expired sessions`);

    console.log("Purging old OTP requests...");
    const oldOtpRequests =
      await otpRequestRepository.deleteExpiredBefore(otpCutoff);
    console.log(`Removed ${oldOtpRequests} old OTP requests`);

    console.log("Purging old audit logs...");
    const oldAuditLogs =
      await auditLogRepository.deleteOlderThan(auditLogCutoff);
    console.log(`Removed ${oldAuditLogs} old audit logs`);

    console.log("Auth expiry job completed successfully.");
    process.exit(0);
  } catch (error) {
    console.error("Auth expiry job failed:", error);
    process.exit(1);
  }
}

// Run the job if this file is executed directly
if (require.main === module) {
  runExpiryJob();
}

export { runExpiryJob };
