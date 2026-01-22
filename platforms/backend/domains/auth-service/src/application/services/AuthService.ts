import {
  User,
  UserRole,
  KYCStatus,
  AccountStatus,
  UserTier,
} from "../../domain/models/User";
import { AuthSession } from "../../domain/models/AuthSession";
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
import { PersonaRepository } from "../../domain/repositories/PersonaRepository";
import { CryptoService } from "./CryptoService";
import { OAuthProvider } from "./OAuthProvider";

export interface AuthService {
  // User management
  registerUser(
    phone: string,
    password: string,
    email?: string,
    username?: string,
    ip?: string,
  ): Promise<User>;
  verifyUser(userId: string): Promise<User>;
  updateUser(userId: string, updates: Partial<User>): Promise<User>;
  deleteUser(userId: string): Promise<void>;

  // Authentication
  authenticateUser(
    phone: string,
    password: string,
    ip?: string,
  ): Promise<{ user: User; session: AuthSession }>;
  refreshToken(
    oldToken: string,
  ): Promise<{ accessToken: string; refreshToken: string }>;
  logoutUser(sessionId: string): Promise<void>;
  logoutAllSessions(userId: string): Promise<void>;

  // OTP management
  requestOTP(phone: string): Promise<OTPRequest>;
  verifyOTP(phone: string, code: string): Promise<boolean>;
  sweepExpiredOTPs(): Promise<number>;

  // Session management
  createSession(
    userId: string,
    deviceId: string,
    deviceMetadata: any,
    ip: string,
  ): Promise<AuthSession>;
  getSession(sessionId: string): Promise<AuthSession | null>;
  getUserSessions(userId: string): Promise<AuthSession[]>;
  cleanupExpiredSessions(): Promise<number>;
  cleanupExpiredRefreshTokens(): Promise<number>;

  // Failed login management
  recordFailedLogin(
    identifier: string,
    ip: string,
    userAgent: string,
  ): Promise<FailedLogin>;
  isLoginBlocked(identifier: string): Promise<boolean>;
  getFailedLoginAttempts(
    startDate: Date,
    endDate: Date,
  ): Promise<FailedLogin[]>;

  // Device contacts
  saveDeviceContacts(
    userId: string,
    encryptedPayloadRef: string,
  ): Promise<DeviceContact>;
  getDeviceContacts(userId: string): Promise<DeviceContact[]>;
  findDuplicateDeviceContacts(): Promise<DeviceContact[]>;
  removeDuplicateDeviceContacts(contactIds: string[]): Promise<number>;

  // Account merge
  initiateAccountMerge(
    sourceUserId: string,
    targetUserId: string,
  ): Promise<AccountMerge>;
  approveAccountMerge(mergeId: string): Promise<AccountMerge>;

  // OAuth
  processOAuthCallback(
    provider: string,
    code: string,
    redirectUri: string,
    state?: string,
  ): Promise<{
    user: User;
    session: AuthSession;
    accessToken: string;
    refreshToken: string;
  }>;
  setGoogleOAuthProvider(oauthProvider: OAuthProvider): void;
  setFacebookOAuthProvider(oauthProvider: OAuthProvider): void;
  setLinkedInOAuthProvider(oauthProvider: OAuthProvider): void;

  // Password reset
  requestPasswordReset(email: string): Promise<void>;
  resetPassword(token: string, newPassword: string): Promise<void>;

  // Token generation
  generateTokens(
    user: User,
    session: AuthSession,
  ): Promise<{ accessToken: string; refreshToken: string }>;

  // Token verification
  verifyAccessToken(token: string): { userId: string; role: string } | null;

  // Key rotation
  rotateSigningKeys(): Promise<void>;
  reSignTokens(oldKeyVersion: string, newKeyVersion: string): Promise<number>;

  // User tier management
  upgradeUserTier(userId: string, newTier: UserTier): Promise<User>;
  checkUserTierAccess(userId: string, requiredTier: UserTier): Promise<boolean>;

  // KYC verification
  submitKYCVerification(userId: string, kycData: any): Promise<User>;
  verifyKYCStatus(userId: string): Promise<KYCStatus>;

  // Backup codes
  getRemainingBackupCodesCount(userId: string): Promise<number>;

  // Biometric authentication
  enableBiometricAuth(userId: string, biometricData: string): Promise<{ biometricId: string }>;
  verifyBiometricAuth(userId: string, biometricData: string): Promise<boolean>;
  storeBiometricTemplate(userId: string, biometricTemplate: string, deviceInfo: string): Promise<void>;
  validateBiometricTemplate(userId: string, biometricTemplate: string, deviceInfo: string): Promise<boolean>;

  // FIDO2 authentication
  generateFIDO2RegistrationOptions(userId: string, username: string, displayName: string): Promise<any>;
  verifyFIDO2RegistrationResponse(userId: string, response: any, expectedChallenge: string): Promise<any>;
  generateFIDO2AuthenticationOptions(userId: string, allowCredentials?: string[]): Promise<any>;
  verifyFIDO2AuthenticationResponse(userId: string, response: any, expectedChallenge: string): Promise<any>;
  getRegisteredFIDO2Authenticators(userId: string): Promise<any[]>;
  removeFIDO2Authenticator(userId: string, authenticatorId: string): Promise<void>;

  // Audit logging
  logAuditAction(
    action: string,
    resourceType: string,
    userId?: string,
    resourceId?: string,
    details?: any,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<void>;
  getAuditLogsByUserId(userId: string): Promise<any[]>;
  cleanupAuditLogs(retentionDays: number): Promise<number>;

  // Encryption
  setCryptoService(cryptoService: CryptoService): void;

  // Persona management
  createPersona(userId: string, personaData: Omit<Persona, 'id' | 'userId' | 'createdAt' | 'updatedAt' | 'isActive'>): Promise<Persona>;
  getPersonasByUserId(userId: string): Promise<Persona[]>;
  getPersonaById(personaId: string): Promise<Persona | null>;
  updatePersona(personaId: string, updates: Partial<Persona>): Promise<Persona>;
  deletePersona(personaId: string): Promise<void>;
  setActivePersona(userId: string, personaId: string): Promise<void>;
  getActivePersona(userId: string): Promise<Persona | null>;
  switchPersona(userId: string, personaId: string): Promise<Persona>;
  getPersonaCount(userId: string): Promise<number>;
  validatePersonaLimit(userId: string): Promise<boolean>;
}
