import { AuthService } from "./AuthService";
import {
  User,
  UserRole,
  KYCStatus,
  AccountStatus,
  UserTier,
} from "../../domain/models/User";
import { AuthSession, DeviceMetadata } from "../../domain/models/AuthSession";
import { RefreshToken } from "../../domain/models/RefreshToken";
import { OTPRequest, OTPStatus } from "../../domain/models/OTPRequest";
import { FailedLogin } from "../../domain/models/FailedLogin";
import { DeviceContact } from "../../domain/models/DeviceContact";
import { AccountMerge, MergeStatus } from "../../domain/models/AccountMerge";
import { Persona } from "../../domain/models/Persona";

import { UserRepository } from "../../domain/repositories/UserRepository";
import { AuthSessionRepository } from "../../domain/repositories/AuthSessionRepository";
import { RefreshTokenRepository } from "../../domain/repositories/RefreshTokenRepository";
import { OTPRequestRepository } from "../../domain/repositories/OTPRequestRepository";
import { FailedLoginRepository } from "../../domain/repositories/FailedLoginRepository";
import { DeviceContactRepository } from "../../domain/repositories/DeviceContactRepository";
import { AccountMergeRepository } from "../../domain/repositories/AccountMergeRepository";
import { TwoFactorAuthRepository } from "../../domain/repositories/TwoFactorAuthRepository";
import { PersonaRepository } from "../../domain/repositories/PersonaRepository";

import { PasswordService } from "./PasswordService";
import { TokenService } from "./TokenService";
import { OTPService } from "./OTPService";
import { SecurityService } from "./SecurityService";
import { RateLimitService } from "./RateLimitService";
import { CryptoService } from "./CryptoService";
import { OAuthProvider } from "./OAuthProvider";

import {
  authLatency,
  authSignupSuccess,
  authSignupFailure,
  otpSent,
  otpDeliveryFailure,
  otpVerificationSuccess,
  otpVerificationFailure,
  loginSuccess,
  loginFailure,
  tokenRefreshSuccess,
  tokenRefreshErrors,
  sessionsActiveCount,
  sessionsCleanupCount,
  suspiciousActivityRate,
  accountLockCount,
  refreshTokenRotationCount,
  userVerifiedCount,
  accountMergeRequestCount,
  accountMergeCompletedCount,
  twoFactorAuthEnabledCount,
  twoFactorAuthVerificationCount,
  userTierUpgradeCount,
  passwordResetRequestCount,
  passwordResetSuccessCount,
  passwordResetFailureCount,
  deviceContactsSavedCount,
  deviceContactsRetrievedCount,
  auditLogEntriesCount,
  rateLimitExceededCount,
} from "../../infrastructure/observability/metrics";

export class AuthServiceImpl implements AuthService {
  private rateLimitService: RateLimitService | null = null;
  private cryptoService: CryptoService | null = null;
  private googleOAuthProvider: OAuthProvider | null = null;
  private facebookOAuthProvider: OAuthProvider | null = null;
  private linkedInOAuthProvider: OAuthProvider | null = null;
  private eventBus: any | null = null;
  private aiGatewayClient: any | null = null;

  constructor(
    private userRepository: UserRepository,
    private authSessionRepository: AuthSessionRepository,
    private refreshTokenRepository: RefreshTokenRepository,
    private otpRequestRepository: OTPRequestRepository,
    private failedLoginRepository: FailedLoginRepository,
    private deviceContactRepository: DeviceContactRepository,
    private accountMergeRepository: AccountMergeRepository,
    private twoFactorAuthRepository: TwoFactorAuthRepository,
    private personaRepository: PersonaRepository,
    private passwordService: PasswordService,
    private tokenService: TokenService,
    private otpService: OTPService,
    private securityService: SecurityService,
    private auditLogRepository: any | null = null,
  ) {}

  setEventBus(eventBus: any): void {
    this.eventBus = eventBus;
  }

  private async publishEvent(
    eventType: string,
    payload: any,
    userId?: string,
  ): Promise<void> {
    if (this.eventBus) {
      try {
        const event = {
          id: require("crypto").randomUUID(),
          type: eventType,
          payload,
          timestamp: new Date(),
          userId,
        };

        // If eventBus has a publish method, use it
        if (typeof this.eventBus.publish === "function") {
          await this.eventBus.publish("auth-events", event);
        } else {
          // Fallback to console logging
          console.log(`Event: ${eventType}`, JSON.stringify(event));
        }
      } catch (error) {
        console.error(`Failed to publish event ${eventType}`, error);
      }
    } else {
      // Fallback to console logging when no event bus is configured
      console.log(
        `Event: ${eventType}`,
        JSON.stringify({ ...payload, userId }),
      );
    }
  }

  setRateLimitService(rateLimitService: RateLimitService): void {
    this.rateLimitService = rateLimitService;
  }

  setCryptoService(cryptoService: CryptoService): void {
    this.cryptoService = cryptoService;
  }

  setAuditLogRepository(auditLogRepository: any): void {
    this.auditLogRepository = auditLogRepository;
  }

  setGoogleOAuthProvider(oauthProvider: OAuthProvider): void {
    this.googleOAuthProvider = oauthProvider;
  }

  setFacebookOAuthProvider(oauthProvider: OAuthProvider): void {
    this.facebookOAuthProvider = oauthProvider;
  }

  setLinkedInOAuthProvider(oauthProvider: OAuthProvider): void {
    this.linkedInOAuthProvider = oauthProvider;
  }

  setAIGatewayClient(aiGatewayClient: any): void {
    this.aiGatewayClient = aiGatewayClient;
  }

  // User management
  async registerUser(
    phone: string,
    password: string,
    email?: string,
    username?: string,
    ip?: string,
  ): Promise<User> {
    const startTime = Date.now();
    let success = false;
    let failureReason = "";

    try {
      // Check rate limit if service is available
      if (this.rateLimitService) {
        const canSignup = await this.rateLimitService.canPerformOperation(
          phone,
          "signup",
        );

        if (!canSignup) {
          failureReason = "rate_limit_exceeded";
          rateLimitExceededCount.inc({
            operation: "signup",
            identifier_type: "phone",
          });
          throw new Error("Signup rate limit exceeded");
        }
      }

      // Validate inputs
      if (!phone || typeof phone !== "string" || phone.trim().length === 0) {
        failureReason = "invalid_phone";
        throw new Error(
          "Phone number is required and must be a non-empty string",
        );
      }

      // Validate phone format (basic validation)
      const phoneRegex = /^\+?[1-9]\d{1,14}$/;
      if (!phoneRegex.test(phone)) {
        failureReason = "invalid_phone_format";
        throw new Error("Phone number must be in valid international format");
      }

      if (
        !password ||
        typeof password !== "string" ||
        password.trim().length === 0
      ) {
        failureReason = "invalid_password";
        throw new Error("Password is required and must be a non-empty string");
      }

      // Validate password strength
      if (!this.passwordService.validatePasswordStrength(password)) {
        failureReason = "weak_password";
        throw new Error("Password does not meet strength requirements");
      }

      if (email !== undefined && email !== null) {
        if (typeof email !== "string" || email.trim().length === 0) {
          failureReason = "invalid_email";
          throw new Error("Email must be a non-empty string");
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
          failureReason = "invalid_email_format";
          throw new Error("Email must be in valid format");
        }
      }

      if (username !== undefined && username !== null) {
        if (typeof username !== "string" || username.trim().length === 0) {
          failureReason = "invalid_username";
          throw new Error("Username must be a non-empty string");
        }

        if (username.length < 3 || username.length > 30) {
          failureReason = "invalid_username_length";
          throw new Error("Username must be between 3 and 30 characters");
        }

        // Validate username format
        const usernameRegex = /^[a-zA-Z0-9._-]+$/;
        if (!usernameRegex.test(username)) {
          failureReason = "invalid_username_format";
          throw new Error(
            "Username can only contain letters, numbers, dots, underscores, and hyphens",
          );
        }
      }

      // Check if user already exists
      const existingUserByPhone = await this.userRepository.findByPhone(phone);
      if (existingUserByPhone) {
        failureReason = "phone_exists";
        throw new Error("Phone number already exists");
      }

      if (email) {
        const existingUserByEmail =
          await this.userRepository.findByEmail(email);
        if (existingUserByEmail) {
          failureReason = "email_exists";
          throw new Error("Email already exists");
        }
      }

      if (username) {
        const existingUserByUsername =
          await this.userRepository.findByUsername(username);
        if (existingUserByUsername) {
          failureReason = "username_exists";
          throw new Error("Username already exists");
        }
      }

      // Check for suspicious registration activity
      if (this.securityService && ip) {
        // Check if this IP has registered too many accounts recently
        const isSuspicious = await this.securityService.isSuspiciousActivity(
          ip,
          "",
        );
        if (isSuspicious) {
          failureReason = "suspicious_activity";
          suspiciousActivityRate.inc();
          // Publish suspicious activity detected event
          await this.publishEvent("auth.suspicious_activity_detected", {
            reason: "suspicious_registration_activity",
            ip,
            timestamp: new Date(),
          });
          throw new Error("Suspicious registration activity detected");
        }
      }

      // Hash password
      const passwordHash = await this.passwordService.hashPassword(password);

      // Create user
      const user = await this.userRepository.create({
        phone,
        email,
        username,
        passwordHash,
        verified: false,
        kycStatus: KYCStatus.NOT_SUBMITTED,
        role: UserRole.USER,
        status: AccountStatus.ACTIVE,
        tier: UserTier.BASIC,
        maxPersonas: 4, // Default as per SRS FR-A2
      });

      // Record the signup for rate limiting
      if (this.rateLimitService) {
        await this.rateLimitService.recordOperation(phone, "signup");
      }

      // Publish user registration event
      await this.publishEvent(
        "user.registered",
        {
          userId: user.id,
          phone: user.phone,
          email: user.email,
          username: user.username,
        },
        user.id,
      );

      success = true;
      authSignupSuccess.inc();
      return user;
    } catch (error) {
      if (!success) {
        authSignupFailure.inc({ reason: failureReason || "unknown" });
      }
      throw error;
    } finally {
      const duration = (Date.now() - startTime) / 1000;
      authLatency.observe(
        { operation: "register_user", status: success ? "success" : "failure" },
        duration,
      );
    }
  }

  async updateUser(userId: string, updates: Partial<User>): Promise<User> {
    return await this.userRepository.update(userId, updates);
  }

  async deleteUser(userId: string): Promise<void> {
    await this.userRepository.delete(userId);
  }

  // Authentication
  async authenticateUser(
    phone: string,
    password: string,
    ip?: string,
  ): Promise<{ user: User; session: AuthSession }> {
    let success = false;
    const startTime = Date.now();

    try {
      // Check rate limit if service is available
      if (this.rateLimitService) {
        const canLogin = await this.rateLimitService.canPerformOperation(
          phone,
          "login",
        );

        if (!canLogin) {
          loginFailure.inc({ reason: "rate_limit_exceeded" });
          throw new Error("Login rate limit exceeded");
        }
      }

      // Validate inputs
      if (!phone || typeof phone !== "string" || phone.trim().length === 0) {
        loginFailure.inc({ reason: "invalid_phone" });
        throw new Error(
          "Phone number is required and must be a non-empty string",
        );
      }

      // Validate phone format (basic validation)
      const phoneRegex = /^\+?[1-9]\d{1,14}$/;
      if (!phoneRegex.test(phone)) {
        loginFailure.inc({ reason: "invalid_phone_format" });
        throw new Error("Phone number must be in valid international format");
      }

      if (
        !password ||
        typeof password !== "string" ||
        password.trim().length === 0
      ) {
        loginFailure.inc({ reason: "invalid_password" });
        throw new Error("Password is required and must be a non-empty string");
      }

      // Find user by phone
      const user = await this.userRepository.findByPhone(phone);
      if (!user) {
        loginFailure.inc({ reason: "invalid_credentials" });
        throw new Error("Invalid credentials");
      }

      // Check if account is active
      if (user.status !== AccountStatus.ACTIVE) {
        loginFailure.inc({ reason: "account_inactive" });
        throw new Error("Account is not active");
      }

      // Verify password
      const isPasswordValid = await this.passwordService.verifyPassword(
        password,
        user.passwordHash,
      );
      if (!isPasswordValid) {
        loginFailure.inc({ reason: "invalid_credentials" });
        throw new Error("Invalid credentials");
      }

      // Check for fraud patterns
      if (this.securityService) {
        const isFraudulent = await this.securityService.detectFraudPatterns(
          user.id,
        );
        if (isFraudulent) {
          loginFailure.inc({ reason: "fraud_detected" });
          // Publish suspicious activity detected event
          await this.publishEvent(
            "auth.suspicious_activity_detected",
            {
              userId: user.id,
              reason: "fraud_patterns_detected",
              timestamp: new Date(),
            },
            user.id,
          );
          throw new Error("Suspicious activity detected");
        }

        // Check for suspicious activity based on IP
        if (ip) {
          const isSuspicious = await this.securityService.isSuspiciousActivity(
            ip,
            user.id,
          );
          if (isSuspicious) {
            console.warn(
              `Suspicious activity detected for user ${user.id} from IP ${ip}`,
            );
            suspiciousActivityRate.inc();
            // Publish suspicious activity detected event
            await this.publishEvent(
              "auth.suspicious_activity_detected",
              {
                userId: user.id,
                reason: "suspicious_ip_activity",
                ip,
                timestamp: new Date(),
              },
              user.id,
            );
          }
        }
      }

      // Generate device information
      const deviceId = this.securityService.generateDeviceId();
      const ipHash = this.securityService.hashIP(ip || "ip-not-available"); // In a real implementation, this would come from the request
      const userAgentHash = this.securityService.hashUserAgent(
        "user-agent-not-available",
      ); // In a real implementation, this would come from the request

      const deviceMetadata: DeviceMetadata = {
        userAgent: "user-agent-not-available",
        platform: "unknown",
        browser: "unknown",
        os: "unknown",
        deviceType: "unknown",
      };

      // Create session
      const session = await this.authSessionRepository.create({
        userId: user.id,
        deviceId,
        deviceMetadata,
        ipHash,
        userAgentHash,
        refreshTokenHash: "", // This will be updated when refresh token is created
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      });

      success = true;
      loginSuccess.inc();

      // Publish session created event
      await this.publishEvent(
        "auth.session.created",
        {
          sessionId: session.id,
          userId: user.id,
          deviceId,
          ipHash,
        },
        user.id,
      );

      return { user, session };
    } finally {
      const duration = (Date.now() - startTime) / 1000;
      authLatency.observe(
        {
          operation: "authenticate_user",
          status: success ? "success" : "failure",
        },
        duration,
      );
    }
  }

  async refreshToken(
    oldToken: string,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const startTime = Date.now();
    let success = false;

    try {
      // Validate token format
      if (
        !oldToken ||
        typeof oldToken !== "string" ||
        oldToken.trim().length === 0
      ) {
        throw new Error(
          "Refresh token is required and must be a non-empty string",
        );
      }

      // Check rate limits for refresh token operations
      if (this.rateLimitService) {
        const canRefresh = await this.rateLimitService.canPerformOperation(
          oldToken,
          "refresh",
        );
        if (!canRefresh) {
          rateLimitExceededCount.inc({
            operation: "refresh",
            identifier_type: "token",
          });
          throw new Error("Refresh token rate limit exceeded");
        }
      }

      // Verify the old refresh token
      const decodedOldToken = await this.tokenService.verifyRefreshToken(oldToken);
      if (!decodedOldToken) {
        throw new Error("Invalid or expired refresh token");
      }

      // Hash the token for secure storage and comparison
      const tokenHash = await this.passwordService.hashPassword(oldToken);

      // Find refresh token by hash
      const refreshToken =
        await this.refreshTokenRepository.findByTokenHash(tokenHash);

      if (!refreshToken) {
        throw new Error("Invalid or expired refresh token");
      }

      // Check if token is expired
      if (refreshToken.expiresAt < new Date()) {
        throw new Error("Invalid or expired refresh token");
      }

      // Check if token is revoked
      if (refreshToken.revokedAt) {
        throw new Error("Invalid or expired refresh token");
      }

      // Find user
      const user = await this.userRepository.findById(refreshToken.userId);
      if (!user) {
        throw new Error("User not found");
      }

      // Revoke old token
      await this.refreshTokenRepository.update(refreshToken.id, {
        revokedAt: new Date(),
      });

      // Create new refresh token
      const newRefreshTokenString =
        await this.tokenService.generateRefreshToken(refreshToken.userId);
      const newRefreshTokenHash = await this.passwordService.hashPassword(
        newRefreshTokenString,
      );

      // Get current key version from environment or default to 'v1'
      const currentKeyVersion = process.env.JWT_KEY_VERSION || "v1";

      const newRefreshTokenObj = await this.refreshTokenRepository.create({
        userId: refreshToken.userId,
        tokenHash: newRefreshTokenHash,
        rotatedFrom: refreshToken.id,
        keyVersion: currentKeyVersion,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      });

      // Generate new access token
      const accessToken = await this.tokenService.generateAccessToken(
        refreshToken.userId,
        user.role,
      );

      success = true;
      tokenRefreshSuccess.inc();
      refreshTokenRotationCount.inc();

      // Record the refresh operation for rate limiting
      if (this.rateLimitService) {
        await this.rateLimitService.recordOperation(oldToken, "refresh");
      }

      // Publish token rotated event
      await this.publishEvent(
        "auth.token.rotated",
        {
          userId: refreshToken.userId,
          oldTokenId: refreshToken.id,
          newTokenId: newRefreshTokenObj.id,
        },
        refreshToken.userId,
      );

      return { accessToken, refreshToken: newRefreshTokenString };
    } catch (error) {
      if (!success) {
        tokenRefreshErrors.inc();
      }
      throw error;
    } finally {
      const duration = (Date.now() - startTime) / 1000;
      authLatency.observe(
        { operation: "refresh_token", status: success ? "success" : "failure" },
        duration,
      );
    }
  }

  async logoutUser(sessionId: string): Promise<void> {
    // Validate session ID
    if (
      !sessionId ||
      typeof sessionId !== "string" ||
      sessionId.trim().length === 0
    ) {
      throw new Error("Session ID is required and must be a non-empty string");
    }

    // Get session before deleting for event publishing
    const session = await this.authSessionRepository.findById(sessionId);

    // Delete session
    await this.authSessionRepository.delete(sessionId);

    // Publish session revoked event
    if (session) {
      await this.publishEvent(
        "auth.session.revoked",
        {
          sessionId: session.id,
          userId: session.userId,
        },
        session.userId,
      );
    }
  }

  async logoutAllSessions(userId: string): Promise<void> {
    // Validate user ID
    if (!userId || typeof userId !== "string" || userId.trim().length === 0) {
      throw new Error("User ID is required and must be a non-empty string");
    }

    // Delete all sessions for user
    await this.authSessionRepository.deleteByUserId(userId);
  }

  // OTP management
  async requestOTP(phone: string, ip?: string): Promise<OTPRequest> {
    const startTime = Date.now();
    let success = false;

    try {
      // Validate phone
      if (!phone || typeof phone !== "string" || phone.trim().length === 0) {
        throw new Error(
          "Phone number is required and must be a non-empty string",
        );
      }

      // Validate phone format
      const phoneRegex = /^\+?[1-9]\d{1,14}$/;
      if (!phoneRegex.test(phone)) {
        throw new Error("Phone number must be in valid international format");
      }

      // Check OTP rate limits if service is available
      if (this.rateLimitService && ip) {
        const otpRateCheck = await this.rateLimitService.canRequestOTP(
          phone,
          ip,
        );
        if (!otpRateCheck.canRequest) {
          rateLimitExceededCount.inc({
            operation: "otp",
            identifier_type: "phone",
          });
          throw new Error(
            otpRateCheck.reason || "OTP request rate limit exceeded",
          );
        }
      }

      // Generate OTP
      const code = this.otpService.generateOTP();

      // Get OTP expiry from environment or default to 5 minutes
      const otpExpiryMinutes = parseInt(
        process.env.OTP_EXPIRY_MINUTES || "5",
        10,
      );
      const expiryMs = otpExpiryMinutes * 60 * 1000;

      // Create OTP request
      const otpRequest = await this.otpRequestRepository.create({
        phone,
        codeHash: await this.passwordService.hashPassword(code), // Hash the code for storage
        attempts: 0,
        status: OTPStatus.PENDING,
        expiresAt: new Date(Date.now() + expiryMs),
      });

      // Record OTP request for rate limiting
      if (this.rateLimitService && ip) {
        await this.rateLimitService.recordOTPRequest(phone, ip);
      }

      // Send OTP (in a real implementation, this would send an SMS)
      console.log(`Sending OTP ${code} to ${phone}`);
      otpSent.inc({ delivery_method: "sms" });

      // Publish OTP requested event
      await this.publishEvent("auth.otp.requested", {
        otpId: otpRequest.id,
        phone,
        attempts: otpRequest.attempts,
        expiresAt: otpRequest.expiresAt,
      });

      success = true;
      return otpRequest;
    } catch (error) {
      if (!success) {
        otpDeliveryFailure.inc({ delivery_method: "sms" });
      }
      throw error;
    } finally {
      const duration = (Date.now() - startTime) / 1000;
      authLatency.observe(
        { operation: "request_otp", status: success ? "success" : "failure" },
        duration,
      );
    }
  }

  async verifyOTP(phone: string, code: string): Promise<boolean> {
    // Validate inputs
    if (!phone || typeof phone !== "string" || phone.trim().length === 0) {
      throw new Error(
        "Phone number is required and must be a non-empty string",
      );
    }

    if (!code || typeof code !== "string" || code.trim().length === 0) {
      throw new Error("OTP code is required and must be a non-empty string");
    }

    // Find OTP request
    const otpRequests = await this.otpRequestRepository.findByPhone(phone);
    const otpRequest = otpRequests[0]; // Get the most recent OTP request

    if (!otpRequest) {
      otpVerificationFailure.inc({ reason: "not_found" });
      throw new Error("OTP request not found");
    }

    // Check if OTP is expired
    if (otpRequest.expiresAt < new Date()) {
      otpVerificationFailure.inc({ reason: "expired" });
      throw new Error("OTP has expired");
    }

    // Check attempts
    if (otpRequest.attempts >= 5) {
      otpVerificationFailure.inc({ reason: "too_many_attempts" });
      throw new Error("Too many failed attempts");
    }

    // Verify code
    const isValid = await this.passwordService.verifyPassword(
      code,
      otpRequest.codeHash,
    );

    if (isValid) {
      // Delete OTP request on successful verification
      await this.otpRequestRepository.delete(otpRequest.id);

      // Increment success counter
      otpVerificationSuccess.inc();

      // Publish OTP verified event
      await this.publishEvent("auth.otp.verified", {
        otpId: otpRequest.id,
        phone,
        attempts: otpRequest.attempts,
      });
    } else {
      // Increment attempts on failed verification
      await this.otpRequestRepository.update(otpRequest.id, {
        attempts: otpRequest.attempts + 1,
      });

      // Increment failure counter
      otpVerificationFailure.inc({ reason: "invalid_code" });

      // Publish OTP failed event
      await this.publishEvent("auth.otp.failed", {
        otpId: otpRequest.id,
        phone,
        attempts: otpRequest.attempts + 1,
      });
    }

    return isValid;
  }

  async sweepExpiredOTPs(): Promise<number> {
    try {
      // Delete expired OTP requests
      const deletedCount = await this.otpRequestRepository.deleteExpired();
      console.log(`Swept ${deletedCount} expired OTP requests`);

      // Publish OTP cleanup completed event
      await this.publishEvent("auth.otp.cleanup.completed", {
        deletedCount,
      });

      return deletedCount;
    } catch (error) {
      console.error("Error sweeping expired OTPs", error);

      // Publish OTP cleanup failed event
      await this.publishEvent("auth.otp.cleanup.failed", {
        error: (error as Error).message,
      });

      throw error;
    }
  }

  // Session management
  async createSession(
    userId: string,
    deviceId: string,
    deviceMetadata: any,
    ip: string,
  ): Promise<AuthSession> {
    // Validate inputs
    if (!userId || typeof userId !== "string" || userId.trim().length === 0) {
      throw new Error("User ID is required and must be a non-empty string");
    }

    if (
      !deviceId ||
      typeof deviceId !== "string" ||
      deviceId.trim().length === 0
    ) {
      throw new Error("Device ID is required and must be a non-empty string");
    }

    if (!ip || typeof ip !== "string" || ip.trim().length === 0) {
      throw new Error("IP address is required and must be a non-empty string");
    }

    // Hash IP and user agent
    const ipHash = this.securityService.hashIP(ip);
    const userAgentHash = this.securityService.hashUserAgent(
      deviceMetadata.userAgent || "",
    );

    // Create session
    const session = await this.authSessionRepository.create({
      userId,
      deviceId,
      deviceMetadata: {
        userAgent: deviceMetadata.userAgent || "",
        platform: deviceMetadata.platform || "unknown",
        browser: deviceMetadata.browser || "unknown",
        os: deviceMetadata.os || "unknown",
        deviceType: deviceMetadata.deviceType || "unknown",
      },
      ipHash,
      userAgentHash,
      refreshTokenHash: "", // This will be updated when refresh token is created
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
    });

    return session;
  }

  async getSession(sessionId: string): Promise<AuthSession | null> {
    // Validate session ID
    if (
      !sessionId ||
      typeof sessionId !== "string" ||
      sessionId.trim().length === 0
    ) {
      throw new Error("Session ID is required and must be a non-empty string");
    }

    return await this.authSessionRepository.findById(sessionId);
  }

  async getUserSessions(userId: string): Promise<AuthSession[]> {
    // Validate user ID
    if (!userId || typeof userId !== "string" || userId.trim().length === 0) {
      throw new Error("User ID is required and must be a non-empty string");
    }

    return await this.authSessionRepository.findByUserId(userId);
  }

  async cleanupExpiredSessions(): Promise<number> {
    try {
      const deletedCount = await this.authSessionRepository.deleteExpired();
      console.log(`Cleaned up ${deletedCount} expired sessions`);
      sessionsCleanupCount.inc(deletedCount);

      // Publish session cleanup completed event
      await this.publishEvent("auth.session.cleanup.completed", {
        deletedCount,
      });

      return deletedCount;
    } catch (error) {
      console.error("Error cleaning up expired sessions", error);

      // Publish session cleanup failed event
      await this.publishEvent("auth.session.cleanup.failed", {
        error: (error as Error).message,
      });

      throw error;
    }
  }

  async cleanupExpiredRefreshTokens(): Promise<number> {
    try {
      const deletedCount = await this.refreshTokenRepository.deleteExpired();
      console.log(`Cleaned up ${deletedCount} expired refresh tokens`);

      // Publish refresh token cleanup completed event
      await this.publishEvent("auth.refresh_token.cleanup.completed", {
        deletedCount,
      });

      return deletedCount;
    } catch (error) {
      console.error("Error cleaning up expired refresh tokens", error);

      // Publish refresh token cleanup failed event
      await this.publishEvent("auth.refresh_token.cleanup.failed", {
        error: (error as Error).message,
      });

      throw error;
    }
  }

  // Failed login management
  async recordFailedLogin(
    identifier: string,
    ip: string,
    userAgent: string,
  ): Promise<FailedLogin> {
    // Validate inputs
    if (
      !identifier ||
      typeof identifier !== "string" ||
      identifier.trim().length === 0
    ) {
      loginFailure.inc({ reason: "invalid_identifier" });
      throw new Error("Identifier is required and must be a non-empty string");
    }

    if (!ip || typeof ip !== "string" || ip.trim().length === 0) {
      loginFailure.inc({ reason: "invalid_ip" });
      throw new Error("IP address is required and must be a non-empty string");
    }

    // Hash IP and user agent
    const ipHash = this.securityService.hashIP(ip);
    const userAgentHash = this.securityService.hashUserAgent(userAgent);

    // Find existing failed login record
    const existingRecord =
      await this.failedLoginRepository.findByIdentifier(identifier);

    if (existingRecord) {
      // Update existing record
      const updatedRecord = await this.failedLoginRepository.update(
        existingRecord.id,
        {
          count: existingRecord.count + 1,
          lastAttemptAt: new Date(),
        },
      );

      // Check if account should be locked (7 failed attempts)
      let finalRecord = updatedRecord;
      if (updatedRecord.count >= 7) {
        // Lock account for 30 minutes
        const blockedUntil = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes from now
        finalRecord = await this.failedLoginRepository.update(
          existingRecord.id,
          {
            blockedUntil,
          },
        );

        // Publish account locked event
        await this.publishEvent("auth.account.locked", {
          identifier,
          ipHash,
          userAgentHash,
          count: finalRecord.count,
          blockedUntil,
        });

        // Increment account lock counter
        accountLockCount.inc();
      }

      // Publish failed login event if count is significant
      if (updatedRecord.count >= 3) {
        await this.publishEvent("user.login.failed", {
          identifier,
          ipHash,
          userAgentHash,
          count: updatedRecord.count,
        });
      }

      // Increment failed login counter
      loginFailure.inc({ reason: "attempt" });

      return finalRecord;
    } else {
      // Create new record
      const failedLogin = await this.failedLoginRepository.create({
        identifier,
        ipHash,
        userAgentHash,
        count: 1,
        lastAttemptAt: new Date(),
      });

      // Publish first failed login event
      await this.publishEvent("user.login.failed", {
        identifier,
        ipHash,
        userAgentHash,
        count: 1,
      });

      // Increment failed login counter
      loginFailure.inc({ reason: "attempt" });

      return failedLogin;
    }
  }

  async isLoginBlocked(identifier: string): Promise<boolean> {
    // Validate identifier
    if (
      !identifier ||
      typeof identifier !== "string" ||
      identifier.trim().length === 0
    ) {
      throw new Error("Identifier is required and must be a non-empty string");
    }

    // Get recent failed login attempts
    const recentAttempt =
      await this.failedLoginRepository.findByIdentifier(identifier);

    // Block if more than 7 failed attempts
    if (recentAttempt) {
      return recentAttempt.count >= 7;
    }

    return false;
  }

  async getFailedLoginAttempts(
    startDate: Date,
    endDate: Date,
  ): Promise<FailedLogin[]> {
    // Validate dates
    if (!(startDate instanceof Date) || !(endDate instanceof Date)) {
      throw new Error("Start date and end date must be Date objects");
    }

    if (startDate >= endDate) {
      throw new Error("Start date must be before end date");
    }

    // Get failed login attempts within the date range
    const failedLogins = await this.failedLoginRepository.findByDateRange(
      startDate,
      endDate,
    );

    return failedLogins;
  }

  // Device contacts
  async saveDeviceContacts(
    userId: string,
    encryptedPayloadRef: string,
  ): Promise<DeviceContact> {
    // Validate inputs
    if (!userId || typeof userId !== "string" || userId.trim().length === 0) {
      throw new Error("User ID is required and must be a non-empty string");
    }

    if (
      !encryptedPayloadRef ||
      typeof encryptedPayloadRef !== "string" ||
      encryptedPayloadRef.trim().length === 0
    ) {
      throw new Error(
        "Encrypted payload reference is required and must be a non-empty string",
      );
    }

    // If crypto service is available, encrypt the payload reference with per-user key
    let finalEncryptedPayloadRef = encryptedPayloadRef;
    if (this.cryptoService) {
      try {
        finalEncryptedPayloadRef = await this.cryptoService.encrypt(
          encryptedPayloadRef,
          userId,
        );
      } catch (error) {
        console.error(
          "Failed to encrypt device contacts payload reference:",
          error,
        );
        // Continue with original payload reference if encryption fails
      }
    }

    // Save device contacts
    const deviceContact = await this.deviceContactRepository.create({
      userId,
      encryptedPayloadRef: finalEncryptedPayloadRef,
      consentGiven: true,
      consentTimestamp: new Date(),
    });

    // Log audit action
    await this.logAuditAction(
      "device_contacts_saved",
      "device_contact",
      userId,
      deviceContact.id,
      {
        userId,
        consentGiven: true,
      },
    );

    // Increment metrics
    deviceContactsSavedCount.inc();

    // Publish device contacts saved event
    await this.publishEvent(
      "auth.device_contacts.saved",
      {
        userId,
        deviceContactId: deviceContact.id,
      },
      userId,
    );

    return deviceContact;
  }

  async getDeviceContacts(userId: string): Promise<DeviceContact[]> {
    // Validate user ID
    if (!userId || typeof userId !== "string" || userId.trim().length === 0) {
      throw new Error("User ID is required and must be a non-empty string");
    }

    // Get device contacts
    const deviceContacts =
      await this.deviceContactRepository.findByUserId(userId);

    // If crypto service is available, attempt to decrypt payload references
    if (this.cryptoService && deviceContacts.length > 0) {
      for (const contact of deviceContacts) {
        try {
          // Attempt to decrypt the payload reference
          // In a real implementation, we would need to determine if the payload reference is encrypted
          // For now, we'll try to decrypt and catch any errors
          const decryptedPayloadRef = await this.cryptoService.decrypt(
            contact.encryptedPayloadRef,
            userId,
          );
          // Update the contact with the decrypted payload reference
          (contact as any).decryptedPayloadRef = decryptedPayloadRef;
        } catch (error) {
          // If decryption fails, it might not be encrypted or the key is wrong
          // We'll leave the original encrypted payload reference
          console.debug(
            "Failed to decrypt device contacts payload reference:",
            error,
          );
        }
      }
    }

    // Log audit action
    await this.logAuditAction(
      "device_contacts_retrieved",
      "device_contact",
      userId,
      undefined,
      {
        userId,
        count: deviceContacts.length,
      },
    );

    // Increment metrics
    deviceContactsRetrievedCount.inc();

    // Publish device contacts retrieved event
    await this.publishEvent(
      "auth.device_contacts.retrieved",
      {
        userId,
        count: deviceContacts.length,
      },
      userId,
    );

    return deviceContacts;
  }

  async findDuplicateDeviceContacts(): Promise<DeviceContact[]> {
    // Find duplicate device contacts
    const duplicateContacts =
      await this.deviceContactRepository.findDuplicates();

    return duplicateContacts;
  }

  async removeDuplicateDeviceContacts(contactIds: string[]): Promise<number> {
    // Validate input
    if (!Array.isArray(contactIds)) {
      throw new Error("Contact IDs must be an array");
    }

    // Remove duplicate device contacts
    const removedCount =
      await this.deviceContactRepository.removeDuplicates(contactIds);

    // Log audit action
    await this.logAuditAction(
      "device_contacts_duplicates_removed",
      "device_contact",
      undefined,
      undefined,
      {
        count: removedCount,
      },
    );

    return removedCount;
  }

  // Account merge
  async initiateAccountMerge(
    sourceUserId: string,
    targetUserId: string,
  ): Promise<AccountMerge> {
    // Validate inputs
    if (
      !sourceUserId ||
      typeof sourceUserId !== "string" ||
      sourceUserId.trim().length === 0
    ) {
      throw new Error(
        "Source user ID is required and must be a non-empty string",
      );
    }

    if (
      !targetUserId ||
      typeof targetUserId !== "string" ||
      targetUserId.trim().length === 0
    ) {
      throw new Error(
        "Target user ID is required and must be a non-empty string",
      );
    }

    // Get risk score from AI Gateway if available
    let riskScore = 0.1; // Default low risk score
    let requiresManualReview = false;

    if (this.aiGatewayClient) {
      try {
        // Collect data for risk assessment
        const sourceUser = await this.userRepository.findById(sourceUserId);
        const targetUser = await this.userRepository.findById(targetUserId);

        const mergeData = {
          sourceUser: {
            id: sourceUserId,
            // Add more user data as needed
          },
          targetUser: {
            id: targetUserId,
            // Add more user data as needed
          },
        };

        const riskResult = await this.aiGatewayClient.scoreAccountMergeRisk(
          sourceUserId,
          targetUserId,
          mergeData,
        );
        riskScore = riskResult.riskScore;
        requiresManualReview = riskResult.requiresManualReview;
      } catch (error) {
        console.error(
          "Error scoring account merge risk with AI Gateway",
          error,
        );
        // Fall back to default risk score
      }
    }

    // Get risk score threshold from environment or default to 0.8
    const riskScoreThreshold = parseFloat(
      process.env.ACCOUNT_MERGE_RISK_THRESHOLD || "0.8",
    );

    // If risk score is above threshold or AI Gateway requires manual review, require manual review
    if (riskScore > riskScoreThreshold || requiresManualReview) {
      // Create account merge request with pending status for manual review
      const accountMerge = await this.accountMergeRepository.create({
        sourceUserId,
        targetUserId,
        riskScore,
        status: MergeStatus.PENDING,
      });

      // Log that manual review is needed
      console.log(
        `Account merge request ${accountMerge.id} requires manual review due to high risk score (${riskScore})`,
      );

      // Increment counter
      accountMergeRequestCount.inc({ requires_review: "true" });

      // Publish merge requested event
      await this.publishEvent(
        "user.merge.requested",
        {
          mergeId: accountMerge.id,
          sourceUserId,
          targetUserId,
          riskScore,
          requiresReview: true,
        },
        sourceUserId,
      );

      return accountMerge;
    }

    // If risk score is below threshold, automatically approve the merge
    const accountMerge = await this.accountMergeRepository.create({
      sourceUserId,
      targetUserId,
      riskScore,
      status: MergeStatus.APPROVED,
    });

    // Increment counter
    accountMergeRequestCount.inc({ requires_review: "false" });

    // Publish merge requested event
    await this.publishEvent(
      "user.merge.requested",
      {
        mergeId: accountMerge.id,
        sourceUserId,
        targetUserId,
        riskScore,
        requiresReview: false,
      },
      sourceUserId,
    );

    return accountMerge;
  }

  async approveAccountMerge(mergeId: string): Promise<AccountMerge> {
    // Validate merge ID
    if (
      !mergeId ||
      typeof mergeId !== "string" ||
      mergeId.trim().length === 0
    ) {
      throw new Error("Merge ID is required and must be a non-empty string");
    }

    // Find account merge request
    const accountMerge = await this.accountMergeRepository.findById(mergeId);

    if (!accountMerge) {
      throw new Error("Account merge request not found");
    }

    // Update status to approved
    const updatedAccountMerge = await this.accountMergeRepository.update(
      mergeId,
      {
        status: MergeStatus.APPROVED,
      },
    );

    // Publish merge approved event
    await this.publishEvent(
      "user.merge.approved",
      {
        mergeId: updatedAccountMerge.id,
        sourceUserId: updatedAccountMerge.sourceUserId,
        targetUserId: updatedAccountMerge.targetUserId,
      },
      updatedAccountMerge.sourceUserId,
    );

    return updatedAccountMerge;
  }

  async rejectAccountMerge(mergeId: string): Promise<AccountMerge> {
    // Validate merge ID
    if (
      !mergeId ||
      typeof mergeId !== "string" ||
      mergeId.trim().length === 0
    ) {
      throw new Error("Merge ID is required and must be a non-empty string");
    }

    // Find account merge request
    const accountMerge = await this.accountMergeRepository.findById(mergeId);

    if (!accountMerge) {
      throw new Error("Account merge request not found");
    }

    // Update status to rejected
    const updatedAccountMerge = await this.accountMergeRepository.update(
      mergeId,
      {
        status: MergeStatus.REJECTED,
      },
    );

    // Publish merge rejected event
    await this.publishEvent(
      "user.merge.rejected",
      {
        mergeId: updatedAccountMerge.id,
        sourceUserId: updatedAccountMerge.sourceUserId,
        targetUserId: updatedAccountMerge.targetUserId,
      },
      updatedAccountMerge.sourceUserId,
    );

    return updatedAccountMerge;
  }

  async processAccountMerge(mergeId: string): Promise<AccountMerge> {
    // Validate merge ID
    if (
      !mergeId ||
      typeof mergeId !== "string" ||
      mergeId.trim().length === 0
    ) {
      throw new Error("Merge ID is required and must be a non-empty string");
    }

    // Find account merge request
    const accountMerge = await this.accountMergeRepository.findById(mergeId);

    if (!accountMerge) {
      throw new Error("Account merge request not found");
    }

    // Check if merge is approved
    if (accountMerge.status !== MergeStatus.APPROVED) {
      throw new Error("Account merge request is not approved");
    }

    // Find source and target users
    const sourceUser = await this.userRepository.findById(
      accountMerge.sourceUserId,
    );
    const targetUser = await this.userRepository.findById(
      accountMerge.targetUserId,
    );

    if (!sourceUser) {
      throw new Error("Source user not found");
    }

    if (!targetUser) {
      throw new Error("Target user not found");
    }

    // Perform the actual merge logic
    // 1. Transfer data from source user to target user
    // For this example, we'll transfer device contacts
    const sourceDeviceContacts =
      await this.deviceContactRepository.findByUserId(
        accountMerge.sourceUserId,
      );
    for (const deviceContact of sourceDeviceContacts) {
      // Update the user ID to the target user
      await this.deviceContactRepository.update(deviceContact.id, {
        userId: accountMerge.targetUserId,
      });
    }

    // 2. Transfer sessions from source user to target user
    const sourceSessions = await this.authSessionRepository.findByUserId(
      accountMerge.sourceUserId,
    );
    for (const session of sourceSessions) {
      // Update the user ID to the target user
      await this.authSessionRepository.update(session.id, {
        userId: accountMerge.targetUserId,
      });
    }

    // 3. Transfer refresh tokens from source user to target user
    // Note: In a real implementation, we might want to revoke all tokens for security
    const sourceRefreshTokens = await this.refreshTokenRepository.findByUserId(
      accountMerge.sourceUserId,
    );
    for (const refreshToken of sourceRefreshTokens) {
      // Update the user ID to the target user
      await this.refreshTokenRepository.update(refreshToken.id, {
        userId: accountMerge.targetUserId,
      });
    }

    // 4. Transfer OTP requests from source user to target user
    const sourceOtpRequests = await this.otpRequestRepository.findByUserId(
      accountMerge.sourceUserId,
    );
    for (const otpRequest of sourceOtpRequests) {
      // Update the user ID to the target user
      await this.otpRequestRepository.update(otpRequest.id, {
        userId: accountMerge.targetUserId,
      });
    }

    // 5. Transfer failed login records from source user to target user
    // Note: This might not be necessary as failed login records are typically identified by phone/email

    // 6. Transfer 2FA settings from source user to target user
    const sourceTwoFactorAuth = await this.twoFactorAuthRepository.findByUserId(
      accountMerge.sourceUserId,
    );
    if (sourceTwoFactorAuth) {
      // Check if target user already has 2FA enabled
      const targetTwoFactorAuth =
        await this.twoFactorAuthRepository.findByUserId(
          accountMerge.targetUserId,
        );
      if (targetTwoFactorAuth) {
        // If target user has 2FA, we might want to merge the settings or keep the target's settings
        // For this example, we'll keep the target's settings and delete the source's
        await this.twoFactorAuthRepository.deleteTwoFactorAuth(
          sourceTwoFactorAuth.id,
        );
      } else {
        // If target user doesn't have 2FA, transfer the source's 2FA settings
        await this.twoFactorAuthRepository.updateTwoFactorAuth(
          sourceTwoFactorAuth.id,
          { userId: accountMerge.targetUserId },
        );
      }
    }

    // 7. Deactivate the source user account
    await this.userRepository.update(accountMerge.sourceUserId, {
      status: AccountStatus.INACTIVE,
      deletedAt: new Date(),
    });

    // 8. Update user tier if source user has a higher tier
    if (
      this.getUserTierValue(sourceUser.tier) >
      this.getUserTierValue(targetUser.tier)
    ) {
      await this.userRepository.update(accountMerge.targetUserId, {
        tier: sourceUser.tier,
      });
    }

    // 9. Update user KYC status if source user has a higher KYC status
    if (
      this.getKYCStatusValue(sourceUser.kycStatus) >
      this.getKYCStatusValue(targetUser.kycStatus)
    ) {
      await this.userRepository.update(accountMerge.targetUserId, {
        kycStatus: sourceUser.kycStatus,
      });
    }

    // Update the merge request status to completed
    const updatedAccountMerge = await this.accountMergeRepository.update(
      mergeId,
      {
        status: MergeStatus.COMPLETED,
      },
    );

    // Increment counter
    accountMergeCompletedCount.inc();

    // Publish merge completed event
    await this.publishEvent(
      "user.merge.completed",
      {
        mergeId: updatedAccountMerge.id,
        sourceUserId: updatedAccountMerge.sourceUserId,
        targetUserId: updatedAccountMerge.targetUserId,
      },
      updatedAccountMerge.sourceUserId,
    );

    return updatedAccountMerge;
  }

  // OAuth
  async processOAuthCallback(
    provider: string,
    code: string,
    redirectUri: string,
    state?: string,
  ): Promise<{
    user: User;
    session: AuthSession;
    accessToken: string;
    refreshToken: string;
  }> {
    // Validate inputs
    if (
      !provider ||
      typeof provider !== "string" ||
      provider.trim().length === 0
    ) {
      throw new Error("Provider is required and must be a non-empty string");
    }

    if (!code || typeof code !== "string" || code.trim().length === 0) {
      throw new Error(
        "Authorization code is required and must be a non-empty string",
      );
    }

    if (
      !redirectUri ||
      typeof redirectUri !== "string" ||
      redirectUri.trim().length === 0
    ) {
      throw new Error(
        "Redirect URI is required and must be a non-empty string",
      );
    }

    // Validate provider
    if (!["google", "facebook", "linkedin"].includes(provider)) {
      throw new Error("Invalid OAuth provider");
    }

    // Get the appropriate OAuth provider
    let oauthProvider: OAuthProvider | null = null;
    if (provider === "google" && this.googleOAuthProvider) {
      oauthProvider = this.googleOAuthProvider;
    } else if (provider === "facebook" && this.facebookOAuthProvider) {
      oauthProvider = this.facebookOAuthProvider;
    } else if (provider === "linkedin" && this.linkedInOAuthProvider) {
      oauthProvider = this.linkedInOAuthProvider;
    }

    if (!oauthProvider) {
      throw new Error(`${provider} OAuth provider not configured`);
    }

    try {
      // 1. Exchange the authorization code for an access token with the provider
      const tokenResponse = await oauthProvider.exchangeCodeForToken(
        code,
        redirectUri,
      );

      // 2. Use the access token to fetch user information
      const providerUserInfo = await oauthProvider.getUserInfo(
        tokenResponse.accessToken,
      );

      // 3. Find or create a user in our system
      let user = await this.userRepository.findByEmail(providerUserInfo.email);

      if (!user) {
        // Create new user
        user = await this.userRepository.create({
          phone: `+1${Math.floor(Math.random() * 1000000000)}`, // Generate a random phone number
          email: providerUserInfo.email,
          username: providerUserInfo.name.replace(/\s+/g, "").toLowerCase(),
          passwordHash: "", // OAuth users don't have passwords
          verified: true, // OAuth users are automatically verified
          kycStatus: KYCStatus.NOT_SUBMITTED,
          role: UserRole.USER,
          status: AccountStatus.ACTIVE,
          tier: UserTier.BASIC,
          maxPersonas: 4, // Default as per SRS FR-A2
        });
      }

      // 4. Create a session and tokens
      // Generate device information
      const deviceId = this.securityService.generateDeviceId();
      const ipHash = this.securityService.hashIP("ip-not-available"); // In a real implementation, this would come from the request
      const userAgentHash = this.securityService.hashUserAgent(
        "user-agent-not-available",
      ); // In a real implementation, this would come from the request

      const deviceMetadata: DeviceMetadata = {
        userAgent: "user-agent-not-available",
        platform: "unknown",
        browser: "unknown",
        os: "unknown",
        deviceType: "unknown",
      };

      // Create session
      const session = await this.authSessionRepository.create({
        userId: user.id,
        deviceId,
        deviceMetadata,
        ipHash,
        userAgentHash,
        refreshTokenHash: "", // This will be updated when refresh token is created
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      });

      // Generate tokens
      const accessToken = await this.tokenService.generateAccessToken(
        user.id,
        user.role,
      );
      const refreshToken = await this.tokenService.generateRefreshToken(
        user.id,
      );

      // Publish OAuth login completed event
      await this.publishEvent(
        "auth.oauth.login.completed",
        {
          userId: user.id,
          provider,
          sessionId: session.id,
        },
        user.id,
      );

      return { user, session, accessToken, refreshToken };
    } catch (error: any) {
      console.error(`Error processing ${provider} OAuth callback:`, error);
      throw new Error(
        `Failed to process ${provider} OAuth callback: ${error.message}`,
      );
    }
  }

  // Password reset
  async requestPasswordReset(email: string): Promise<void> {
    // Validate email
    if (!email || typeof email !== "string" || email.trim().length === 0) {
      passwordResetFailureCount.inc({ reason: "invalid_email" });
      throw new Error("Email is required and must be a non-empty string");
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      passwordResetFailureCount.inc({ reason: "invalid_email_format" });
      throw new Error("Invalid email format");
    }

    // Find user by email
    const user = await this.userRepository.findByEmail(email);

    if (!user) {
      passwordResetFailureCount.inc({ reason: "user_not_found" });
      throw new Error("User not found");
    }

    // In a real implementation, we would:
    // 1. Generate a reset token
    // 2. Store the reset token with expiration
    // 3. Send an email with the reset link

    console.log(`Password reset requested for user ${user.id}`);
    passwordResetRequestCount.inc();

    // Publish password reset requested event
    await this.publishEvent(
      "auth.password.reset.requested",
      {
        userId: user.id,
        email: user.email,
      },
      user.id,
    );
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    // Validate inputs
    if (!token || typeof token !== "string" || token.trim().length === 0) {
      passwordResetFailureCount.inc({ reason: "invalid_token" });
      throw new Error("Reset token is required and must be a non-empty string");
    }

    if (
      !newPassword ||
      typeof newPassword !== "string" ||
      newPassword.trim().length === 0
    ) {
      passwordResetFailureCount.inc({ reason: "invalid_password" });
      throw new Error(
        "New password is required and must be a non-empty string",
      );
    }

    // Validate password strength
    if (!this.passwordService.validatePasswordStrength(newPassword)) {
      passwordResetFailureCount.inc({ reason: "weak_password" });
      throw new Error("Password does not meet strength requirements");
    }

    // In a real implementation, we would:
    // 1. Verify the reset token
    // 2. Find the user associated with the token
    // 3. Hash the new password
    // 4. Update the user's password
    // 5. Invalidate the reset token

    console.log(`Resetting password with token: ${token}`);

    // In a real implementation, we would:
    // 1. Verify the reset token
    // 2. Find the user associated with the token
    // 3. Hash the new password
    // 4. Update the user's password
    // 5. Invalidate the reset token

    // For this example, we'll just simulate the process
    // In a real implementation, you would verify the token here
    // const decodedToken = jwt.verify(token, RESET_TOKEN_SECRET);
    // const userId = decodedToken.userId;

    // For now, we'll use a placeholder
    const userId = "user-id-placeholder"; // This would be extracted from the verified token

    // Hash new password
    const passwordHash = await this.passwordService.hashPassword(newPassword);

    // Update user password
    await this.userRepository.update(userId, { passwordHash });

    // Increment success counter
    passwordResetSuccessCount.inc();

    // Publish password reset completed event
    await this.publishEvent(
      "auth.password.reset.completed",
      {
        userId,
      },
      userId,
    );
  }

  async generateTokens(
    user: User,
    session: AuthSession,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    // Generate tokens using the token service
    const accessToken = await this.tokenService.generateAccessToken(
      user.id,
      user.role,
    );
    const refreshToken = await this.tokenService.generateRefreshToken(user.id);

    // Update session with refresh token hash
    const refreshTokenHash =
      await this.passwordService.hashPassword(refreshToken);
    await this.authSessionRepository.update(session.id, { refreshTokenHash });

    return { accessToken, refreshToken };
  }

  async rotateSigningKeys(): Promise<void> {
    // In a real implementation, this would:
    // 1. Generate new JWT keys
    // 2. Store them in Vault/KMS
    // 3. Update the key version in configuration
    // 4. Trigger re-signing of tokens

    console.log("Key rotation initiated");

    // For this implementation, we'll just log that rotation was requested
    // A real implementation would integrate with Vault/KMS to generate and store new keys
  }

  async reSignTokens(
    oldKeyVersion: string,
    newKeyVersion: string,
  ): Promise<number> {
    // Find all tokens signed with the old key version
    const oldTokens =
      await this.refreshTokenRepository.findByKeyVersion(oldKeyVersion);

    console.log(
      `Found ${oldTokens.length} tokens signed with key version ${oldKeyVersion}`,
    );

    if (oldTokens.length === 0) {
      return 0;
    }

    // Update key version for all old tokens
    const updatedCount = await this.refreshTokenRepository.updateKeyVersion(
      oldKeyVersion,
      newKeyVersion,
    );

    console.log(
      `Updated ${updatedCount} tokens from key version ${oldKeyVersion} to ${newKeyVersion}`,
    );

    // In a real implementation, you might want to:
    // 1. Re-sign the actual JWT tokens with the new keys
    // 2. Update the database with new token hashes if needed
    // 3. Handle any errors during the process

    return updatedCount;
  }

  verifyAccessToken(token: string): { userId: string; role: string } | null {
    // Since the token service method is async, we need to handle it differently
    // For now, we'll return null and log that this needs to be implemented properly
    console.warn(
      "verifyAccessToken is not properly implemented due to async/await mismatch",
    );
    return null;
  }

  async logAuditAction(
    action: string,
    resourceType: string,
    userId?: string,
    resourceId?: string,
    details?: any,
    ipAddress?: string,
    userAgent?: string,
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
            ipAddress,
            userAgent,
          ),
      );
      await this.auditLogRepository.save(auditLog);

      // Increment audit log entries counter
      auditLogEntriesCount.inc({ action, resource_type: resourceType });
    } catch (error) {
      console.error("Failed to log audit action", error);
    }
  }

  async getAuditLogsByUserId(userId: string): Promise<any[]> {
    if (!this.auditLogRepository) {
      console.warn("Audit logging repository not configured");
      return [];
    }

    try {
      return await this.auditLogRepository.findByUserId(userId);
    } catch (error) {
      console.error("Failed to retrieve audit logs", error);
      return [];
    }
  }

  async cleanupAuditLogs(retentionDays: number): Promise<number> {
    if (!this.auditLogRepository) {
      console.warn("Audit logging repository not configured");
      return 0;
    }

    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - retentionDays);
      const deletedCount =
        await this.auditLogRepository.deleteOlderThan(cutoffDate);

      // Publish audit log cleanup completed event
      await this.publishEvent("auth.audit_log.cleanup.completed", {
        deletedCount,
        retentionDays,
      });

      return deletedCount;
    } catch (error) {
      console.error("Failed to cleanup audit logs", error);

      // Publish audit log cleanup failed event
      await this.publishEvent("auth.audit_log.cleanup.failed", {
        error: (error as Error).message,
      });

      return 0;
    }
  }

  async upgradeUserTier(userId: string, newTier: UserTier): Promise<User> {
    // Validate user ID
    if (!userId || typeof userId !== "string" || userId.trim().length === 0) {
      throw new Error("User ID is required and must be a non-empty string");
    }

    // Validate new tier
    if (!Object.values(UserTier).includes(newTier)) {
      throw new Error("Invalid user tier");
    }

    // Find user
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error("User not found");
    }

    // Check if user is trying to downgrade (not allowed)
    const tierOrder = [UserTier.BASIC, UserTier.SILVER, UserTier.GOLD];
    const currentTierIndex = tierOrder.indexOf(user.tier);
    const newTierIndex = tierOrder.indexOf(newTier);

    if (newTierIndex < currentTierIndex) {
      throw new Error("Cannot downgrade user tier");
    }

    // For Silver tier, user must have verified their account
    if (newTier === UserTier.SILVER && !user.verified) {
      throw new Error(
        "User must verify their account before upgrading to Silver tier",
      );
    }

    // For Gold tier, user must have completed KYC verification
    if (newTier === UserTier.GOLD && user.kycStatus !== KYCStatus.VERIFIED) {
      throw new Error(
        "User must complete KYC verification before upgrading to Gold tier",
      );
    }

    // Update user tier
    const updatedUser = await this.userRepository.update(userId, {
      tier: newTier,
    });

    // Increment counter
    userTierUpgradeCount.inc({ from_tier: user.tier, to_tier: newTier });

    // Publish user tier upgraded event
    await this.publishEvent(
      "user.tier.upgraded",
      {
        userId,
        oldTier: user.tier,
        newTier,
      },
      userId,
    );

    return updatedUser;
  }

  async checkUserTierAccess(
    userId: string,
    requiredTier: UserTier,
  ): Promise<boolean> {
    // Validate user ID
    if (!userId || typeof userId !== "string" || userId.trim().length === 0) {
      throw new Error("User ID is required and must be a non-empty string");
    }

    // Validate required tier
    if (!Object.values(UserTier).includes(requiredTier)) {
      throw new Error("Invalid user tier");
    }

    // Find user
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error("User not found");
    }

    // Check tier access
    const tierOrder = [UserTier.BASIC, UserTier.SILVER, UserTier.GOLD];
    const userTierIndex = tierOrder.indexOf(user.tier);
    const requiredTierIndex = tierOrder.indexOf(requiredTier);

    return userTierIndex >= requiredTierIndex;
  }

  async submitKYCVerification(userId: string, kycData: any): Promise<User> {
    // Validate user ID
    if (!userId || typeof userId !== "string" || userId.trim().length === 0) {
      throw new Error("User ID is required and must be a non-empty string");
    }

    // Validate KYC data
    if (!kycData || typeof kycData !== "object") {
      throw new Error("KYC data is required and must be an object");
    }

    // Find user
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error("User not found");
    }

    // Update user's KYC status to pending
    const updatedUser = await this.userRepository.update(userId, {
      kycStatus: KYCStatus.PENDING,
    });

    // Publish KYC verification submitted event
    await this.publishEvent(
      "auth.kyc.verification.submitted",
      {
        userId,
        kycStatus: KYCStatus.PENDING,
      },
      userId,
    );

    // In a real implementation, we would:
    // 1. Store KYC documents securely
    // 2. Send verification request to KYC service
    // 3. Update user's KYC status based on verification result

    // For now, we'll simulate the process by immediately verifying the user
    // In a production environment, this would be an asynchronous process
    const verifiedUser = await this.userRepository.update(userId, {
      kycStatus: KYCStatus.VERIFIED,
    });

    // Increment counter
    userVerifiedCount.inc();

    // Publish KYC verification completed event
    await this.publishEvent(
      "auth.kyc.verification.completed",
      {
        userId,
        kycStatus: KYCStatus.VERIFIED,
      },
      userId,
    );

    // Publish user verified event
    await this.publishEvent(
      "user.verified",
      {
        userId,
        kycStatus: KYCStatus.VERIFIED,
      },
      userId,
    );

    return verifiedUser;
  }

  async verifyUser(userId: string): Promise<User> {
    const user = await this.userRepository.update(userId, { verified: true });

    // Publish user verified event
    await this.publishEvent(
      "user.verified",
      {
        userId,
        verified: true,
      },
      userId,
    );

    return user;
  }

  async verifyKYCStatus(userId: string): Promise<KYCStatus> {
    // Validate user ID
    if (!userId || typeof userId !== "string" || userId.trim().length === 0) {
      throw new Error("User ID is required and must be a non-empty string");
    }

    // Find user
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error("User not found");
    }

    return user.kycStatus;
  }

  async enableTwoFactorAuth(
    userId: string,
    method: "totp" | "sms" | "email" | "authenticator",
  ): Promise<{ secret: string; qrCode?: string }> {
    // Validate user ID
    if (!userId || typeof userId !== "string" || userId.trim().length === 0) {
      throw new Error("User ID is required and must be a non-empty string");
    }

    // Validate method
    if (!["totp", "sms", "email", "authenticator"].includes(method)) {
      throw new Error("Invalid two-factor authentication method");
    }

    // Find user
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error("User not found");
    }

    // Generate secret for TOTP/authenticator methods
    let secret = "";
    let qrCode: string | undefined;

    if (method === "totp" || method === "authenticator") {
      // Generate a random secret
      secret = this.generateTOTPSecret(32);

      // In a real implementation, we would generate a QR code here
      // For now, we'll just return the secret
      qrCode = `otpauth://totp/Nexliox:${user.email || user.phone}?secret=${secret}&issuer=Nexliox`;
    } else if (method === "sms") {
      // For SMS, we would use the user's phone number
      if (!user.phone) {
        throw new Error("User must have a phone number to enable SMS 2FA");
      }
      secret = user.phone;

      // Send SMS code
      await this.sendSMSCode(user.phone);
    } else if (method === "email") {
      // For email, we would use the user's email
      if (!user.email) {
        throw new Error("User must have an email to enable email 2FA");
      }
      secret = user.email;

      // Send email code
      await this.sendEmailCode(user.email);
    }

    // Create or update two-factor auth record
    const existingTwoFactorAuth =
      await this.twoFactorAuthRepository.findByUserId(userId);

    if (existingTwoFactorAuth) {
      // Update existing record
      await this.twoFactorAuthRepository.updateTwoFactorAuth(
        existingTwoFactorAuth.id,
        {
          method,
          secret,
          isEnabled: true,
          updatedAt: new Date(),
        },
      );

      // Increment counter
      twoFactorAuthEnabledCount.inc({ method });

      // Publish 2FA enabled event
      await this.publishEvent(
        "auth.2fa.enabled",
        {
          userId,
          method,
          twoFactorAuthId: existingTwoFactorAuth.id,
        },
        userId,
      );
    } else {
      // Create new record
      const twoFactorAuth =
        await this.twoFactorAuthRepository.createTwoFactorAuth({
          userId,
          method,
          secret,
          backupCodes: [],
          isEnabled: true,
        });

      // Increment counter
      twoFactorAuthEnabledCount.inc({ method });

      // Publish 2FA enabled event
      await this.publishEvent(
        "auth.2fa.enabled",
        {
          userId,
          method,
          twoFactorAuthId: twoFactorAuth.id,
        },
        userId,
      );
    }

    return { secret, qrCode };
  }

  async disableTwoFactorAuth(userId: string): Promise<void> {
    // Validate user ID
    if (!userId || typeof userId !== "string" || userId.trim().length === 0) {
      throw new Error("User ID is required and must be a non-empty string");
    }

    // Find two-factor auth record
    const twoFactorAuth =
      await this.twoFactorAuthRepository.findByUserId(userId);

    if (!twoFactorAuth) {
      throw new Error("Two-factor authentication not enabled for user");
    }

    // Disable two-factor auth
    await this.twoFactorAuthRepository.updateTwoFactorAuth(twoFactorAuth.id, {
      isEnabled: false,
      updatedAt: new Date(),
    });

    // Publish 2FA disabled event
    await this.publishEvent(
      "auth.2fa.disabled",
      {
        userId,
        twoFactorAuthId: twoFactorAuth.id,
      },
      userId,
    );
  }

  async verifyTwoFactorCode(userId: string, code: string): Promise<boolean> {
    // Validate user ID
    if (!userId || typeof userId !== "string" || userId.trim().length === 0) {
      twoFactorAuthVerificationCount.inc({
        method: "unknown",
        status: "failure",
      });
      throw new Error("User ID is required and must be a non-empty string");
    }

    // Validate code
    if (!code || typeof code !== "string" || code.trim().length === 0) {
      twoFactorAuthVerificationCount.inc({
        method: "unknown",
        status: "failure",
      });
      throw new Error("Code is required and must be a non-empty string");
    }

    // Find two-factor auth record
    const twoFactorAuth =
      await this.twoFactorAuthRepository.findByUserId(userId);

    if (!twoFactorAuth) {
      twoFactorAuthVerificationCount.inc({
        method: "unknown",
        status: "failure",
      });
      throw new Error("Two-factor authentication not enabled for user");
    }

    if (!twoFactorAuth.isEnabled) {
      twoFactorAuthVerificationCount.inc({
        method: twoFactorAuth.method,
        status: "failure",
      });
      throw new Error("Two-factor authentication is not enabled");
    }

    // Verify code based on method
    let isValid = false;

    switch (twoFactorAuth.method) {
      case "totp":
      case "authenticator":
        // For TOTP/authenticator, verify using time-based algorithm
        // In a production implementation, we would use a proper TOTP library
        // For now, we'll implement a basic time-based verification
        isValid = this.verifyTOTPCode(twoFactorAuth.secret, code);
        break;

      case "sms":
        // For SMS, verify against a recently sent code
        isValid = await this.verifySMSCode(userId, code);
        break;

      case "email":
        // For email, verify against a recently sent code
        isValid = await this.verifyEmailCode(userId, code);
        break;

      default:
        twoFactorAuthVerificationCount.inc({
          method: twoFactorAuth.method,
          status: "failure",
        });
        throw new Error("Unsupported two-factor authentication method");
    }

    if (isValid) {
      // Update last used timestamp
      await this.twoFactorAuthRepository.updateTwoFactorAuth(twoFactorAuth.id, {
        lastUsedAt: new Date(),
        updatedAt: new Date(),
      });

      // Increment success counter
      twoFactorAuthVerificationCount.inc({
        method: twoFactorAuth.method,
        status: "success",
      });

      // Publish 2FA verified event
      await this.publishEvent(
        "auth.2fa.verified",
        {
          userId,
          twoFactorAuthId: twoFactorAuth.id,
          method: twoFactorAuth.method,
        },
        userId,
      );
    } else {
      // Increment failure counter
      twoFactorAuthVerificationCount.inc({
        method: twoFactorAuth.method,
        status: "failure",
      });
    }

    return isValid;
  }

  async generateBackupCodes(
    userId: string,
    count: number = 10,
  ): Promise<string[]> {
    // Validate user ID
    if (!userId || typeof userId !== "string" || userId.trim().length === 0) {
      throw new Error("User ID is required and must be a non-empty string");
    }

    // Validate count
    if (count <= 0 || count > 100) {
      throw new Error("Backup code count must be between 1 and 100");
    }

    // Find two-factor auth record
    const twoFactorAuth =
      await this.twoFactorAuthRepository.findByUserId(userId);

    if (!twoFactorAuth) {
      throw new Error("Two-factor authentication not enabled for user");
    }

    // Generate backup codes
    const backupCodes: string[] = [];
    const hashedBackupCodes: string[] = [];

    for (let i = 0; i < count; i++) {
      // Generate a random 8-character backup code
      const code = this.generateTOTPSecret(8).toUpperCase();
      backupCodes.push(code);

      // Hash the backup code for secure storage
      const hashedCode = await this.passwordService.hashPassword(code);
      hashedBackupCodes.push(hashedCode);
    }

    // Update two-factor auth record with hashed backup codes
    await this.twoFactorAuthRepository.updateTwoFactorAuth(twoFactorAuth.id, {
      backupCodes: hashedBackupCodes,
      updatedAt: new Date(),
    });

    // Publish backup codes generated event
    await this.publishEvent(
      "auth.2fa.backup_codes.generated",
      {
        userId,
        twoFactorAuthId: twoFactorAuth.id,
        count: backupCodes.length,
      },
      userId,
    );

    return backupCodes;
  }

  async verifyBackupCode(userId: string, code: string): Promise<boolean> {
    // Validate user ID
    if (!userId || typeof userId !== "string" || userId.trim().length === 0) {
      throw new Error("User ID is required and must be a non-empty string");
    }

    // Validate code
    if (!code || typeof code !== "string" || code.trim().length === 0) {
      throw new Error("Code is required and must be a non-empty string");
    }

    // Find two-factor auth record
    const twoFactorAuth =
      await this.twoFactorAuthRepository.findByUserId(userId);

    if (!twoFactorAuth) {
      throw new Error("Two-factor authentication not enabled for user");
    }

    if (!twoFactorAuth.isEnabled) {
      throw new Error("Two-factor authentication is not enabled");
    }

    // Check if code matches any hashed backup codes
    let matchedIndex = -1;
    for (let i = 0; i < twoFactorAuth.backupCodes.length; i++) {
      const isMatch = await this.passwordService.verifyPassword(
        code.toUpperCase(),
        twoFactorAuth.backupCodes[i],
      );
      if (isMatch) {
        matchedIndex = i;
        break;
      }
    }

    if (matchedIndex === -1) {
      return false;
    }

    // Remove the used backup code
    const updatedBackupCodes = [...twoFactorAuth.backupCodes];
    updatedBackupCodes.splice(matchedIndex, 1);

    // Update two-factor auth record
    await this.twoFactorAuthRepository.updateTwoFactorAuth(twoFactorAuth.id, {
      backupCodes: updatedBackupCodes,
      lastUsedAt: new Date(),
      updatedAt: new Date(),
    });

    // Publish backup code used event
    await this.publishEvent(
      "auth.2fa.backup_code.used",
      {
        userId,
        twoFactorAuthId: twoFactorAuth.id,
      },
      userId,
    );

    return true;
  }

  async getRemainingBackupCodesCount(userId: string): Promise<number> {
    // Validate user ID
    if (!userId || typeof userId !== "string" || userId.trim().length === 0) {
      throw new Error("User ID is required and must be a non-empty string");
    }

    // Find two-factor auth record
    const twoFactorAuth =
      await this.twoFactorAuthRepository.findByUserId(userId);

    if (!twoFactorAuth) {
      throw new Error("Two-factor authentication not enabled for user");
    }

    return twoFactorAuth.backupCodes.length;
  }

  /**
   * Generate a random secret for TOTP
   * @param length The length of the secret (default: 32)
   * @returns The generated secret
   */
  private generateTOTPSecret(length: number = 32): string {
    // Use proper base32 characters for TOTP secrets
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
    let result = "";
    const crypto = require("crypto");

    // Generate cryptographically secure random bytes
    const bytes = crypto.randomBytes(length);

    // Convert to base32 characters
    for (let i = 0; i < length; i++) {
      result += chars.charAt(bytes[i] % chars.length);
    }

    return result;
  }

  /**
   * Generate a TOTP token for the current time
   * @param secret The TOTP secret
   * @returns The generated token
   */
  private generateTOTPToken(secret: string): string {
    // Get current time window (30-second intervals)
    const timeWindow = Math.floor(Date.now() / 1000 / 30);
    return this.generateSecureTOTP(secret, timeWindow);
  }

  /**
   * Get numeric value for user tier for comparison
   * @param tier The user tier
   * @returns Numeric value representing the tier
   */
  private getUserTierValue(tier: UserTier): number {
    const tierOrder = [UserTier.BASIC, UserTier.SILVER, UserTier.GOLD];
    return tierOrder.indexOf(tier);
  }

  /**
   * Get numeric value for KYC status for comparison
   * @param status The KYC status
   * @returns Numeric value representing the status
   */
  private getKYCStatusValue(status: KYCStatus): number {
    const statusOrder = [
      KYCStatus.NOT_SUBMITTED,
      KYCStatus.PENDING,
      KYCStatus.VERIFIED,
      KYCStatus.REJECTED,
    ];
    return statusOrder.indexOf(status);
  }

  /**
   * Verify TOTP code using time-based algorithm
   * @param secret The TOTP secret
   * @param token The token to verify
   * @returns boolean indicating if the token is valid
   */
  private verifyTOTPCode(secret: string, token: string): boolean {
    // Validate inputs
    if (!secret || !token) {
      return false;
    }

    // Get current time window (30-second intervals)
    const timeWindow = Math.floor(Date.now() / 1000 / 30);

    // Generate tokens for current and previous time windows
    // This allows for some clock drift (±1 window)
    const currentToken = this.generateSecureTOTP(secret, timeWindow);
    const previousToken = this.generateSecureTOTP(secret, timeWindow - 1);
    const nextToken = this.generateSecureTOTP(secret, timeWindow + 1);

    // Check if the provided token matches any of the valid tokens
    return (
      token === currentToken || token === previousToken || token === nextToken
    );
  }

  /**
   * Generate a secure TOTP token using HMAC-SHA256 algorithm
   * @param secret The secret key
   * @param timeWindow The time window
   * @returns Generated 6-digit token
   */
  private generateSecureTOTP(secret: string, timeWindow: number): string {
    // Convert secret from base32 to buffer (simplified)
    // In a real implementation, we would use a proper base32 decoder
    const secretBuffer = Buffer.from(secret, "ascii");

    // Convert time window to 8-byte buffer (big-endian)
    const timeBuffer = Buffer.alloc(8);
    timeBuffer.writeBigInt64BE(BigInt(timeWindow), 0);

    // Calculate HMAC-SHA256
    const crypto = require("crypto");
    const hmac = crypto.createHmac("sha256", secretBuffer);
    hmac.update(timeBuffer);
    const hash = hmac.digest();

    // Dynamic truncation
    const offset = hash[hash.length - 1] & 0xf;
    const binary =
      ((hash[offset] & 0x7f) << 24) |
      ((hash[offset + 1] & 0xff) << 16) |
      ((hash[offset + 2] & 0xff) << 8) |
      (hash[offset + 3] & 0xff);

    // Generate 6-digit code
    const code = binary % 1000000;

    // Pad with leading zeros if necessary
    return code.toString().padStart(6, "0");
  }

  /**
   * Verify SMS code
   * @param userId The user ID
   * @param code The code to verify
   * @returns boolean indicating if the code is valid
   */
  private async verifySMSCode(userId: string, code: string): Promise<boolean> {
    // In a real implementation, we would check against a recently sent code
    // stored in a secure way (e.g., in Redis with expiration)

    // For demonstration, we'll just check if it's a 6-digit number
    // This is NOT secure and should NOT be used in production
    return /^\d{6}$/.test(code);
  }

  /**
   * Verify email code
   * @param userId The user ID
   * @param code The code to verify
   * @returns boolean indicating if the code is valid
   */
  private async verifyEmailCode(
    userId: string,
    code: string,
  ): Promise<boolean> {
    // In a real implementation, we would check against a recently sent code
    // stored in a secure way (e.g., in Redis with expiration)

    // For demonstration, we'll just check if it's a 6-digit number
    // This is NOT secure and should NOT be used in production
    return /^\d{6}$/.test(code);
  }

  /**
   * Send SMS code to user's phone number
   * @param phoneNumber The user's phone number
   */
  private async sendSMSCode(phoneNumber: string): Promise<void> {
    // In a real implementation, we would use Twilio or another SMS service
    // For demonstration, we'll just log that we would send an SMS

    // Generate a 6-digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    console.log(`[SMS] Sending 2FA code ${code} to ${phoneNumber}`);

    // In a real implementation, we would store this code securely with expiration
    // For example, in Redis with a 5-minute expiration
    // await this.redisClient.setex(`2fa_sms:${phoneNumber}`, 300, code);
  }

  /**
   * Send email code to user's email address
   * @param email The user's email address
   */
  private async sendEmailCode(email: string): Promise<void> {
    // In a real implementation, we would use an email service
    // For demonstration, we'll just log that we would send an email

    // Generate a 6-digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    console.log(`[EMAIL] Sending 2FA code ${code} to ${email}`);

    // In a real implementation, we would store this code securely with expiration
    // For example, in Redis with a 5-minute expiration
    // await this.redisClient.setex(`2fa_email:${email}`, 300, code);
  }

  async authenticateUserWithMFA(
    phone: string,
    password: string,
    mfaCode: string,
    ip?: string,
  ): Promise<{
    user: User;
    session: AuthSession;
    accessToken: string;
    refreshToken: string;
  }> {
    // Publish MFA authentication started event
    await this.publishEvent("auth.mfa.authentication.started", {
      phone,
      ip,
    });

    // First, authenticate user with password
    const { user, session } = await this.authenticateUser(phone, password, ip);

    // Check if user has 2FA enabled
    const twoFactorAuth = await this.twoFactorAuthRepository.findByUserId(
      user.id,
    );

    if (twoFactorAuth && twoFactorAuth.isEnabled) {
      // Publish MFA code verification started event
      await this.publishEvent(
        "auth.mfa.code_verification.started",
        {
          userId: user.id,
          method: twoFactorAuth.method,
        },
        user.id,
      );

      // Verify MFA code
      const isMfaValid = await this.verifyTwoFactorCode(user.id, mfaCode);

      if (!isMfaValid) {
        // Publish MFA code verification failed event
        await this.publishEvent(
          "auth.mfa.code_verification.failed",
          {
            userId: user.id,
            method: twoFactorAuth.method,
            reason: "invalid_code",
          },
          user.id,
        );

        throw new Error("Invalid MFA code");
      }

      // Publish MFA code verification completed event
      await this.publishEvent(
        "auth.mfa.code_verification.completed",
        {
          userId: user.id,
          method: twoFactorAuth.method,
        },
        user.id,
      );
    }

    // Generate tokens
    const { accessToken, refreshToken } = await this.generateTokens(
      user,
      session,
    );

    // Publish MFA authentication completed event
    await this.publishEvent(
      "auth.mfa.authentication.completed",
      {
        userId: user.id,
        sessionId: session.id,
      },
      user.id,
    );

    return { user, session, accessToken, refreshToken };
  }

  async stepUpAuthentication(
    userId: string,
    requiredLevel: "basic" | "mfa",
  ): Promise<boolean> {
    // Validate user ID
    if (!userId || typeof userId !== "string" || userId.trim().length === 0) {
      throw new Error("User ID is required and must be a non-empty string");
    }

    // Find user
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error("User not found");
    }

    // For basic level, just check if user exists (which we already did)
    if (requiredLevel === "basic") {
      // Publish step-up authentication started event
      await this.publishEvent(
        "auth.step_up.authentication.started",
        {
          userId,
          level: "basic",
        },
        userId,
      );

      // Publish step-up authentication completed event
      await this.publishEvent(
        "auth.step_up.authentication.completed",
        {
          userId,
          level: "basic",
        },
        userId,
      );

      return true;
    }

    // For MFA level, check if user has 2FA enabled
    if (requiredLevel === "mfa") {
      // Publish step-up authentication started event
      await this.publishEvent(
        "auth.step_up.authentication.started",
        {
          userId,
          level: "mfa",
        },
        userId,
      );

      const twoFactorAuth =
        await this.twoFactorAuthRepository.findByUserId(userId);
      const isEnabled = twoFactorAuth !== null && twoFactorAuth.isEnabled;

      // Publish step-up authentication completed event
      await this.publishEvent(
        "auth.step_up.authentication.completed",
        {
          userId,
          level: "mfa",
          mfaEnabled: isEnabled,
        },
        userId,
      );

      return isEnabled;
    }

    throw new Error("Invalid authentication level");
  }

  // Persona management methods
  async createPersona(userId: string, personaData: Omit<Persona, 'id' | 'accountId' | 'createdAt' | 'updatedAt' | 'isActive'>): Promise<Persona> {
    // Check if user has reached persona limit
    const personaCount = await this.personaRepository.getPersonaCount(userId);
    const user = await this.userRepository.findById(userId);
    
    if (!user) {
      throw new Error('User not found');
    }
    
    if (personaCount >= user.maxPersonas) {
      throw new Error(`Maximum number of personas (${user.maxPersonas}) reached for user ${userId}`);
    }
    
    // Create persona
    const persona = await this.personaRepository.create({
      ...personaData,
      accountId: userId,
      isActive: false, // Will be set active if it's the first persona
    });
    
    // If this is the first persona, make it active
    if (personaCount === 0) {
      await this.setActivePersona(userId, persona.id);
    }
    
    return persona;
  }

  async getPersonasByUserId(userId: string): Promise<Persona[]> {
    return await this.personaRepository.findByUserId(userId);
  }

  async getPersonaById(personaId: string): Promise<Persona | null> {
    return await this.personaRepository.findById(personaId);
  }

  async updatePersona(personaId: string, updates: Partial<Persona>): Promise<Persona> {
    return await this.personaRepository.update(personaId, updates);
  }

  async deletePersona(personaId: string): Promise<void> {
    await this.personaRepository.delete(personaId);
  }

  async setActivePersona(userId: string, personaId: string): Promise<void> {
    // Verify that the persona belongs to the user
    const persona = await this.personaRepository.findById(personaId);
    if (!persona || persona.accountId !== userId) {
      throw new Error('Persona does not belong to user');
    }
    
    await this.personaRepository.setActivePersona(userId, personaId);
  }

  async getActivePersona(userId: string): Promise<Persona | null> {
    return await this.personaRepository.getActivePersona(userId);
  }

  async switchPersona(userId: string, personaId: string): Promise<Persona> {
    // Verify that the persona belongs to the user
    const persona = await this.personaRepository.findById(personaId);
    if (!persona || persona.accountId !== userId) {
      throw new Error('Persona does not belong to user');
    }
    
    await this.personaRepository.setActivePersona(userId, personaId);
    
    return persona;
  }

  async getPersonaCount(userId: string): Promise<number> {
    return await this.personaRepository.getPersonaCount(userId);
  }

  async validatePersonaLimit(userId: string): Promise<boolean> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }
    
    const personaCount = await this.personaRepository.getPersonaCount(userId);
    return personaCount < user.maxPersonas;
  }

  // Biometric authentication methods
  async enableBiometricAuth(userId: string, biometricData: string): Promise<{ biometricId: string }> {
    // Validate user ID
    if (!userId || typeof userId !== "string" || userId.trim().length === 0) {
      throw new Error("User ID is required and must be a non-empty string");
    }

    // Validate biometric data
    if (!biometricData || typeof biometricData !== "string" || biometricData.trim().length === 0) {
      throw new Error("Biometric data is required and must be a non-empty string");
    }

    // Find user
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error("User not found");
    }

    // Create or update two-factor auth record with biometric method
    const existingTwoFactorAuth =
      await this.twoFactorAuthRepository.findByUserId(userId);

    if (existingTwoFactorAuth) {
      // Update existing record to include biometric method
      await this.twoFactorAuthRepository.updateTwoFactorAuth(
        existingTwoFactorAuth.id,
        {
          method: "biometric",
          secret: biometricData, // In a real implementation, this would be processed differently
          isEnabled: true,
          updatedAt: new Date(),
        },
      );

      // Publish biometric auth enabled event
      await this.publishEvent(
        "auth.biometric.enabled",
        {
          userId,
          biometricId: existingTwoFactorAuth.id,
        },
        userId,
      );

      return { biometricId: existingTwoFactorAuth.id };
    } else {
      // Create new biometric auth record
      const twoFactorAuth =
        await this.twoFactorAuthRepository.createTwoFactorAuth({
          userId,
          method: "biometric",
          secret: biometricData, // In a real implementation, this would be processed differently
          backupCodes: [], // Biometric auth typically doesn't use backup codes
          isEnabled: true,
        });

      // Publish biometric auth enabled event
      await this.publishEvent(
        "auth.biometric.enabled",
        {
          userId,
          biometricId: twoFactorAuth.id,
        },
        userId,
      );

      return { biometricId: twoFactorAuth.id };
    }
  }

  // FIDO2 authentication methods
  async generateFIDO2RegistrationOptions(userId: string, username: string, displayName: string): Promise<any> {
    // Validate inputs
    if (!userId || typeof userId !== "string" || userId.trim().length === 0) {
      throw new Error("User ID is required and must be a non-empty string");
    }

    if (!username || typeof username !== "string" || username.trim().length === 0) {
      throw new Error("Username is required and must be a non-empty string");
    }

    if (!displayName || typeof displayName !== "string" || displayName.trim().length === 0) {
      throw new Error("Display name is required and must be a non-empty string");
    }

    // Find user
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error("User not found");
    }

    // In a real implementation, you'd call the FIDO2Service here
    // For now, we'll return a mock response
    const mockOptions = {
      rp: {
        name: 'Nexliox',
        id: process.env.RP_ID || 'localhost',
      },
      user: {
        id: userId,
        name: username,
        displayName: displayName,
      },
      challenge: 'mock-challenge-string',
      pubKeyCredParams: [
        { alg: -7, type: 'public-key' }, // ES256
        { alg: -257, type: 'public-key' }, // RS256
      ],
      timeout: 60000,
      attestation: 'none',
      authenticatorSelection: {
        residentKey: 'preferred',
        userVerification: 'preferred',
      },
    };

    // Store challenge in session or temporary storage
    // In a real implementation, you'd use a secure temporary store
    console.log(`Generated FIDO2 registration options for user ${userId}`);

    return mockOptions;
  }

  async verifyFIDO2RegistrationResponse(userId: string, response: any, expectedChallenge: string): Promise<any> {
    // Validate inputs
    if (!userId || typeof userId !== "string" || userId.trim().length === 0) {
      throw new Error("User ID is required and must be a non-empty string");
    }

    if (!response) {
      throw new Error("Response is required");
    }

    if (!expectedChallenge || typeof expectedChallenge !== "string" || expectedChallenge.trim().length === 0) {
      throw new Error("Expected challenge is required and must be a non-empty string");
    }

    // Find user
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error("User not found");
    }

    // In a real implementation, you'd call the FIDO2Service here
    // For now, we'll mock the verification
    const mockVerification = {
      verified: true,
      authenticator: {
        id: 'mock-authenticator-id',
        credentialID: response.id,
        createdAt: new Date(),
        lastUsedAt: new Date(),
      },
    };

    // Store the authenticator in the two-factor auth repository
    const existingTwoFactorAuth = await this.twoFactorAuthRepository.findByUserId(userId);
    
    if (existingTwoFactorAuth) {
      // Update existing record to include FIDO2 method
      await this.twoFactorAuthRepository.updateTwoFactorAuth(existingTwoFactorAuth.id, {
        method: 'fido2',
        secret: response.id, // In a real implementation, this would be the public key
        isEnabled: true,
        updatedAt: new Date(),
      });
    } else {
      // Create new FIDO2 auth record
      await this.twoFactorAuthRepository.createTwoFactorAuth({
        userId,
        method: 'fido2',
        secret: response.id, // In a real implementation, this would be the public key
        backupCodes: [],
        isEnabled: true,
      });
    }

    // Publish FIDO2 registration event
    await this.publishEvent(
      "auth.fido2.registered",
      {
        userId,
        authenticatorId: 'mock-authenticator-id',
      },
      userId,
    );

    return mockVerification;
  }

  async generateFIDO2AuthenticationOptions(userId: string, allowCredentials?: string[]): Promise<any> {
    // Validate inputs
    if (!userId || typeof userId !== "string" || userId.trim().length === 0) {
      throw new Error("User ID is required and must be a non-empty string");
    }

    // Find user
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error("User not found");
    }

    // In a real implementation, you'd call the FIDO2Service here
    // For now, we'll return a mock response
    const mockOptions = {
      challenge: 'mock-auth-challenge-string',
      timeout: 60000,
      rpId: process.env.RP_ID || 'localhost',
      allowCredentials: allowCredentials || [],
      userVerification: 'preferred',
    };

    // Store challenge in session or temporary storage
    // In a real implementation, you'd use a secure temporary store
    console.log(`Generated FIDO2 authentication options for user ${userId}`);

    return mockOptions;
  }

  async verifyFIDO2AuthenticationResponse(userId: string, response: any, expectedChallenge: string): Promise<any> {
    // Validate inputs
    if (!userId || typeof userId !== "string" || userId.trim().length === 0) {
      throw new Error("User ID is required and must be a non-empty string");
    }

    if (!response) {
      throw new Error("Response is required");
    }

    if (!expectedChallenge || typeof expectedChallenge !== "string" || expectedChallenge.trim().length === 0) {
      throw new Error("Expected challenge is required and must be a non-empty string");
    }

    // Find user
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error("User not found");
    }

    // In a real implementation, you'd call the FIDO2Service here
    // For now, we'll mock the verification
    const mockVerification = {
      verified: true,
      updatedCounter: 1,
    };

    // Update last used timestamp in the two-factor auth record
    const existingTwoFactorAuth = await this.twoFactorAuthRepository.findByUserId(userId);
    if (existingTwoFactorAuth) {
      await this.twoFactorAuthRepository.updateTwoFactorAuth(existingTwoFactorAuth.id, {
        lastUsedAt: new Date(),
        updatedAt: new Date(),
      });
    }

    // Publish FIDO2 authentication event
    await this.publishEvent(
      "auth.fido2.authenticated",
      {
        userId,
        authenticatorId: response.id,
      },
      userId,
    );

    return mockVerification;
  }

  async getRegisteredFIDO2Authenticators(userId: string): Promise<any[]> {
    // Validate input
    if (!userId || typeof userId !== "string" || userId.trim().length === 0) {
      throw new Error("User ID is required and must be a non-empty string");
    }

    // Find user
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error("User not found");
    }

    // Get two-factor auth record
    const twoFactorAuth = await this.twoFactorAuthRepository.findByUserId(userId);
    if (!twoFactorAuth) {
      return [];
    }

    // Return authenticator info if it's a FIDO2 method
    if (twoFactorAuth.method === 'fido2') {
      return [{
        id: twoFactorAuth.id,
        method: twoFactorAuth.method,
        enabled: twoFactorAuth.isEnabled,
        createdAt: twoFactorAuth.createdAt,
        lastUsedAt: twoFactorAuth.lastUsedAt,
      }];
    }

    return [];
  }

  async removeFIDO2Authenticator(userId: string, authenticatorId: string): Promise<void> {
    // Validate inputs
    if (!userId || typeof userId !== "string" || userId.trim().length === 0) {
      throw new Error("User ID is required and must be a non-empty string");
    }

    if (!authenticatorId || typeof authenticatorId !== "string" || authenticatorId.trim().length === 0) {
      throw new Error("Authenticator ID is required and must be a non-empty string");
    }

    // Find user
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error("User not found");
    }

    // Find the two-factor auth record
    const twoFactorAuth = await this.twoFactorAuthRepository.findById(authenticatorId);
    if (!twoFactorAuth || twoFactorAuth.userId !== userId) {
      throw new Error("Authenticator not found or does not belong to user");
    }

    // Update the record to disable FIDO2 authentication
    await this.twoFactorAuthRepository.updateTwoFactorAuth(authenticatorId, {
      isEnabled: false,
      updatedAt: new Date(),
    });

    // Publish FIDO2 authenticator removed event
    await this.publishEvent(
      "auth.fido2.authenticator.removed",
      {
        userId,
        authenticatorId,
      },
      userId,
    );
  }

  async verifyBiometricAuth(userId: string, biometricData: string): Promise<boolean> {
    // Validate user ID
    if (!userId || typeof userId !== "string" || userId.trim().length === 0) {
      throw new Error("User ID is required and must be a non-empty string");
    }

    // Validate biometric data
    if (!biometricData || typeof biometricData !== "string" || biometricData.trim().length === 0) {
      throw new Error("Biometric data is required and must be a non-empty string");
    }

    // Find biometric auth record
    const biometricAuth =
      await this.twoFactorAuthRepository.findByUserId(userId);

    if (!biometricAuth) {
      throw new Error("Biometric authentication not enabled for user");
    }

    if (!biometricAuth.isEnabled) {
      throw new Error("Biometric authentication is not enabled");
    }

    if (biometricAuth.method !== "biometric") {
      throw new Error("User does not have biometric authentication enabled");
    }

    // In a real implementation, this would involve comparing the biometric data
    // with the stored biometric template using specialized biometric matching algorithms
    // For now, we'll implement a simple comparison
    const isValid = biometricAuth.secret === biometricData;

    if (isValid) {
      // Update last used timestamp
      await this.twoFactorAuthRepository.updateTwoFactorAuth(biometricAuth.id, {
        lastUsedAt: new Date(),
        updatedAt: new Date(),
      });

      // Publish biometric auth verified event
      await this.publishEvent(
        "auth.biometric.verified",
        {
          userId,
          biometricId: biometricAuth.id,
        },
        userId,
      );
    }

    return isValid;
  }

  async storeBiometricTemplate(userId: string, biometricTemplate: string, deviceInfo: string): Promise<void> {
    // Validate inputs
    if (!userId || typeof userId !== "string" || userId.trim().length === 0) {
      throw new Error("User ID is required and must be a non-empty string");
    }

    if (!biometricTemplate || typeof biometricTemplate !== "string" || biometricTemplate.trim().length === 0) {
      throw new Error("Biometric template is required and must be a non-empty string");
    }

    if (!deviceInfo || typeof deviceInfo !== "string" || deviceInfo.trim().length === 0) {
      throw new Error("Device info is required and must be a non-empty string");
    }

    // In a real implementation, this would securely store the biometric template
    // associated with the user, potentially using a specialized biometric service
    // For now, we'll store it as part of the two-factor auth record
    
    const existingTwoFactorAuth =
      await this.twoFactorAuthRepository.findByUserId(userId);

    if (existingTwoFactorAuth) {
      // Update existing record with biometric template
      await this.twoFactorAuthRepository.updateTwoFactorAuth(
        existingTwoFactorAuth.id,
        {
          method: "biometric",
          secret: biometricTemplate, // In a real implementation, this would be stored more securely
          isEnabled: true,
          updatedAt: new Date(),
        },
      );
    } else {
      // Create new record
      await this.twoFactorAuthRepository.createTwoFactorAuth({
        userId,
        method: "biometric",
        secret: biometricTemplate, // In a real implementation, this would be stored more securely
        backupCodes: [],
        isEnabled: true,
      });
    }

    // Publish biometric template stored event
    await this.publishEvent(
      "auth.biometric.template.stored",
      {
        userId,
        deviceInfo,
      },
      userId,
    );
  }

  async validateBiometricTemplate(userId: string, biometricTemplate: string, deviceInfo: string): Promise<boolean> {
    // Validate inputs
    if (!userId || typeof userId !== "string" || userId.trim().length === 0) {
      throw new Error("User ID is required and must be a non-empty string");
    }

    if (!biometricTemplate || typeof biometricTemplate !== "string" || biometricTemplate.trim().length === 0) {
      throw new Error("Biometric template is required and must be a non-empty string");
    }

    if (!deviceInfo || typeof deviceInfo !== "string" || deviceInfo.trim().length === 0) {
      throw new Error("Device info is required and must be a non-empty string");
    }

    // Find stored biometric template
    const biometricAuth =
      await this.twoFactorAuthRepository.findByUserId(userId);

    if (!biometricAuth) {
      throw new Error("No biometric template found for user");
    }

    if (!biometricAuth.isEnabled) {
      throw new Error("Biometric authentication is not enabled");
    }

    if (biometricAuth.method !== "biometric") {
      throw new Error("User does not have biometric authentication enabled");
    }

    // In a real implementation, this would involve comparing the provided biometric template
    // with the stored template using specialized biometric matching algorithms
    // For now, we'll implement a simple comparison
    const isValid = biometricAuth.secret === biometricTemplate;

    if (isValid) {
      // Update last used timestamp
      await this.twoFactorAuthRepository.updateTwoFactorAuth(biometricAuth.id, {
        lastUsedAt: new Date(),
        updatedAt: new Date(),
      });

      // Publish biometric template validated event
      await this.publishEvent(
        "auth.biometric.template.validated",
        {
          userId,
          deviceInfo,
        },
        userId,
      );
    }

    return isValid;
  }
}
