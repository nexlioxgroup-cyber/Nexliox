import { AuthServiceImpl } from "../../src/application/services/AuthServiceImpl";
import {
  User,
  UserRole,
  KYCStatus,
  AccountStatus,
  UserTier,
} from "../../src/domain/models/User";
import { AuthSession } from "../../src/domain/models/AuthSession";
import { RefreshToken } from "../../src/domain/models/RefreshToken";
import { OTPRequest, OTPStatus } from "../../src/domain/models/OTPRequest";
import { FailedLogin } from "../../src/domain/models/FailedLogin";
import { DeviceContact } from "../../src/domain/models/DeviceContact";
import {
  AccountMerge,
  MergeStatus,
} from "../../src/domain/models/AccountMerge";
import { UserRepository } from "../../src/domain/repositories/UserRepository";
import { AuthSessionRepository } from "../../src/domain/repositories/AuthSessionRepository";
import { RefreshTokenRepository } from "../../src/domain/repositories/RefreshTokenRepository";
import { OTPRequestRepository } from "../../src/domain/repositories/OTPRequestRepository";
import { FailedLoginRepository } from "../../src/domain/repositories/FailedLoginRepository";
import { DeviceContactRepository } from "../../src/domain/repositories/DeviceContactRepository";
import { AccountMergeRepository } from "../../src/domain/repositories/AccountMergeRepository";
import { PasswordService } from "../../src/application/services/PasswordService";
import { TokenService } from "../../src/application/services/TokenService";
import { OTPService } from "../../src/application/services/OTPService";
import { SecurityService } from "../../src/application/services/SecurityService";

// Mock repository implementations for e2e test
class MockUserRepository implements UserRepository {
  private users: Map<string, User> = new Map();

  async create(
    userData: Omit<User, "id" | "createdAt" | "updatedAt">,
  ): Promise<User> {
    const user: User = {
      id: `user-${Date.now()}`,
      ...userData,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(user.id, user);
    return user;
  }

  async findById(id: string): Promise<User | null> {
    return this.users.get(id) || null;
  }

  async findByPhone(phone: string): Promise<User | null> {
    for (const user of this.users.values()) {
      if (user.phone === phone) {
        return user;
      }
    }
    return null;
  }

  async findByEmail(email: string): Promise<User | null> {
    if (!email) return null;
    for (const user of this.users.values()) {
      if (user.email === email) {
        return user;
      }
    }
    return null;
  }

  async findByUsername(username: string): Promise<User | null> {
    if (!username) return null;
    for (const user of this.users.values()) {
      if (user.username === username) {
        return user;
      }
    }
    return null;
  }

  async update(id: string, updates: Partial<User>): Promise<User> {
    const user = this.users.get(id);
    if (!user) {
      throw new Error("User not found");
    }
    const updatedUser = { ...user, ...updates, updatedAt: new Date() };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async delete(id: string): Promise<void> {
    this.users.delete(id);
  }

  async anonymizeDeletedProfilesOlderThan(cutoffDate: Date): Promise<number> {
    // Mock implementation
    return 0;
  }
}

class MockAuthSessionRepository implements AuthSessionRepository {
  private sessions: Map<string, AuthSession> = new Map();

  async create(
    sessionData: Omit<AuthSession, "id" | "createdAt" | "updatedAt">,
  ): Promise<AuthSession> {
    const session: AuthSession = {
      id: `session-${Date.now()}`,
      ...sessionData,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.sessions.set(session.id, session);
    return session;
  }

  async findById(id: string): Promise<AuthSession | null> {
    return this.sessions.get(id) || null;
  }

  async findByUserId(userId: string): Promise<AuthSession[]> {
    return Array.from(this.sessions.values()).filter(
      (s) => s.userId === userId,
    );
  }

  async findByDeviceId(deviceId: string): Promise<AuthSession[]> {
    return Array.from(this.sessions.values()).filter(
      (s) => s.deviceId === deviceId,
    );
  }

  async update(
    id: string,
    updates: Partial<AuthSession>,
  ): Promise<AuthSession> {
    const session = this.sessions.get(id);
    if (!session) {
      throw new Error("Session not found");
    }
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
    let count = 0;
    const now = new Date();
    for (const [id, session] of this.sessions.entries()) {
      if (session.expiresAt < now) {
        this.sessions.delete(id);
        count++;
      }
    }
    return count;
  }

  async deleteExpiredBefore(cutoffDate: Date): Promise<number> {
    // Mock implementation
    return 0;
  }

  async anonymizeOlderThan(cutoffDate: Date): Promise<number> {
    // Mock implementation
    return 0;
  }
}

class MockRefreshTokenRepository implements RefreshTokenRepository {
  private tokens: Map<string, RefreshToken> = new Map();

  async create(
    tokenData: Omit<RefreshToken, "id" | "createdAt">,
  ): Promise<RefreshToken> {
    const token: RefreshToken = {
      id: `token-${Date.now()}`,
      ...tokenData,
      createdAt: new Date(),
    };
    this.tokens.set(token.id, token);
    return token;
  }

  async findById(id: string): Promise<RefreshToken | null> {
    return this.tokens.get(id) || null;
  }

  async findByTokenHash(tokenHash: string): Promise<RefreshToken | null> {
    for (const token of this.tokens.values()) {
      if (token.tokenHash === tokenHash) {
        return token;
      }
    }
    return null;
  }

  async findByUserId(userId: string): Promise<RefreshToken[]> {
    return Array.from(this.tokens.values()).filter((t) => t.userId === userId);
  }

  async update(
    id: string,
    updates: Partial<RefreshToken>,
  ): Promise<RefreshToken> {
    const token = this.tokens.get(id);
    if (!token) {
      throw new Error("Token not found");
    }
    const updatedToken = { ...token, ...updates };
    this.tokens.set(id, updatedToken);
    return updatedToken;
  }

  async delete(id: string): Promise<void> {
    this.tokens.delete(id);
  }

  async deleteByUserId(userId: string): Promise<number> {
    let count = 0;
    for (const [id, token] of this.tokens.entries()) {
      if (token.userId === userId) {
        this.tokens.delete(id);
        count++;
      }
    }
    return count;
  }

  async deleteExpired(): Promise<number> {
    let count = 0;
    const now = new Date();
    for (const [id, token] of this.tokens.entries()) {
      if (token.expiresAt < now) {
        this.tokens.delete(id);
        count++;
      }
    }
    return count;
  }

  async deleteExpiredBefore(cutoffDate: Date): Promise<number> {
    // Mock implementation
    return 0;
  }

  async anonymizeOlderThan(cutoffDate: Date): Promise<number> {
    // Mock implementation
    return 0;
  }

  async findByKeyVersion(keyVersion: string): Promise<RefreshToken[]> {
    // Mock implementation
    return [];
  }

  async updateKeyVersion(
    oldVersion: string,
    newVersion: string,
  ): Promise<number> {
    // Mock implementation
    return 0;
  }
}

class MockOTPRequestRepository implements OTPRequestRepository {
  private requests: Map<string, OTPRequest> = new Map();

  async create(
    requestData: Omit<OTPRequest, "id" | "createdAt">,
  ): Promise<OTPRequest> {
    const request: OTPRequest = {
      id: `otp-${Date.now()}`,
      ...requestData,
      createdAt: new Date(),
    };
    this.requests.set(request.id, request);
    return request;
  }

  async findById(id: string): Promise<OTPRequest | null> {
    return this.requests.get(id) || null;
  }

  async findByPhone(phone: string): Promise<OTPRequest[]> {
    return Array.from(this.requests.values()).filter((r) => r.phone === phone);
  }

  async findByUserId(userId: string): Promise<OTPRequest[]> {
    return Array.from(this.requests.values()).filter(
      (r) => r.userId === userId,
    );
  }

  async update(id: string, updates: Partial<OTPRequest>): Promise<OTPRequest> {
    const request = this.requests.get(id);
    if (!request) {
      throw new Error("OTP request not found");
    }
    const updatedRequest = {
      ...request,
      ...updates,
      status: updates.status || request.status,
    };
    this.requests.set(id, updatedRequest);
    return updatedRequest;
  }

  async delete(id: string): Promise<void> {
    this.requests.delete(id);
  }

  async deleteByUserId(userId: string): Promise<number> {
    let count = 0;
    for (const [id, request] of this.requests.entries()) {
      if (request.userId === userId) {
        this.requests.delete(id);
        count++;
      }
    }
    return count;
  }

  async deleteExpired(): Promise<number> {
    let count = 0;
    const now = new Date();
    for (const [id, request] of this.requests.entries()) {
      if (request.expiresAt < now) {
        this.requests.delete(id);
        count++;
      }
    }
    return count;
  }

  async deleteExpiredBefore(cutoffDate: Date): Promise<number> {
    // Mock implementation
    return 0;
  }

  async anonymizeOlderThan(cutoffDate: Date): Promise<number> {
    // Mock implementation
    return 0;
  }
}

class MockFailedLoginRepository implements FailedLoginRepository {
  private failedLogins: Map<string, FailedLogin> = new Map();

  async create(
    failedLoginData: Omit<FailedLogin, "id" | "createdAt">,
  ): Promise<FailedLogin> {
    const failedLogin: FailedLogin = {
      id: `failed-${Date.now()}`,
      ...failedLoginData,
      createdAt: new Date(),
    };
    this.failedLogins.set(failedLogin.id, failedLogin);
    return failedLogin;
  }

  async findById(id: string): Promise<FailedLogin | null> {
    return this.failedLogins.get(id) || null;
  }

  async findByIdentifier(identifier: string): Promise<FailedLogin | null> {
    for (const failedLogin of this.failedLogins.values()) {
      if (failedLogin.identifier === identifier) {
        return failedLogin;
      }
    }
    return null;
  }

  async findByUserId(userId: string): Promise<FailedLogin[]> {
    // Since FailedLogin doesn't have userId, return empty array
    return [];
  }

  async update(
    id: string,
    updates: Partial<FailedLogin>,
  ): Promise<FailedLogin> {
    const failedLogin = this.failedLogins.get(id);
    if (!failedLogin) {
      throw new Error("Failed login not found");
    }
    const updatedFailedLogin = { ...failedLogin, ...updates };
    this.failedLogins.set(id, updatedFailedLogin);
    return updatedFailedLogin;
  }

  async delete(id: string): Promise<void> {
    this.failedLogins.delete(id);
  }

  async deleteByUserId(userId: string): Promise<number> {
    // Since FailedLogin doesn't have userId, return 0
    return 0;
  }

  async deleteOlderThan(cutoffDate: Date): Promise<number> {
    // Mock implementation
    return 0;
  }

  async anonymizeOlderThan(cutoffDate: Date): Promise<number> {
    // Mock implementation
    return 0;
  }

  async findByDateRange(
    startDate: Date,
    endDate: Date,
  ): Promise<FailedLogin[]> {
    // Mock implementation
    return [];
  }
}

class MockDeviceContactRepository implements DeviceContactRepository {
  private contacts: Map<string, DeviceContact> = new Map();

  async create(
    contactData: Omit<DeviceContact, "id" | "createdAt" | "updatedAt">,
  ): Promise<DeviceContact> {
    const contact: DeviceContact = {
      id: `contact-${Date.now()}`,
      ...contactData,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.contacts.set(contact.id, contact);
    return contact;
  }

  async findById(id: string): Promise<DeviceContact | null> {
    return this.contacts.get(id) || null;
  }

  async findByUserId(userId: string): Promise<DeviceContact[]> {
    return Array.from(this.contacts.values()).filter(
      (c) => c.userId === userId,
    );
  }

  async update(
    id: string,
    updates: Partial<DeviceContact>,
  ): Promise<DeviceContact> {
    const contact = this.contacts.get(id);
    if (!contact) {
      throw new Error("Device contact not found");
    }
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
    // Mock implementation
    return 0;
  }

  async anonymizeOlderThan(cutoffDate: Date): Promise<number> {
    // Mock implementation
    return 0;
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

class MockAccountMergeRepository implements AccountMergeRepository {
  private merges: Map<string, AccountMerge> = new Map();

  async create(
    accountMergeData: Omit<AccountMerge, "id" | "createdAt" | "updatedAt">,
  ): Promise<AccountMerge> {
    const accountMerge: AccountMerge = {
      id: `merge-${Date.now()}`,
      ...accountMergeData,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.merges.set(accountMerge.id, accountMerge);
    return accountMerge;
  }

  async findById(id: string): Promise<AccountMerge | null> {
    return this.merges.get(id) || null;
  }

  async findByUserId(userId: string): Promise<AccountMerge[]> {
    return Array.from(this.merges.values()).filter(
      (m) => m.sourceUserId === userId || m.targetUserId === userId,
    );
  }

  async update(
    id: string,
    updates: Partial<AccountMerge>,
  ): Promise<AccountMerge> {
    const accountMerge = this.merges.get(id);
    if (!accountMerge) {
      throw new Error("Account merge not found");
    }
    const updatedAccountMerge = {
      ...accountMerge,
      ...updates,
      updatedAt: new Date(),
    };
    this.merges.set(id, updatedAccountMerge);
    return updatedAccountMerge;
  }

  async delete(id: string): Promise<void> {
    this.merges.delete(id);
  }

  async deleteByUserId(userId: string): Promise<number> {
    let count = 0;
    for (const [id, accountMerge] of this.merges.entries()) {
      if (
        accountMerge.sourceUserId === userId ||
        accountMerge.targetUserId === userId
      ) {
        this.merges.delete(id);
        count++;
      }
    }
    return count;
  }

  async deleteCompletedOlderThan(cutoffDate: Date): Promise<number> {
    // Mock implementation
    return 0;
  }

  async anonymizeOlderThan(cutoffDate: Date): Promise<number> {
    // Mock implementation
    return 0;
  }
}

class MockPasswordService implements PasswordService {
  async hashPassword(password: string): Promise<string> {
    // Simple mock implementation - in real implementation this would use argon2
    return `hashed-${password}`;
  }

  async verifyPassword(password: string, hash: string): Promise<boolean> {
    // Simple mock implementation - in real implementation this would use argon2
    return hash === `hashed-${password}`;
  }

  validatePasswordStrength(password: string): boolean {
    // Simple mock implementation - in real implementation this would check complexity
    return (
      password.length >= 8 &&
      /[A-Z]/.test(password) &&
      /[a-z]/.test(password) &&
      /[0-9]/.test(password)
    );
  }
}

class MockTokenService implements TokenService {
  async setJwtKeys(privateKey: string, publicKey: string): Promise<void> {
    // Mock implementation
  }

  async generateAccessToken(userId: string, role: string): Promise<string> {
    return `access-token-${userId}-${role}`;
  }

  async generateRefreshToken(userId: string): Promise<string> {
    return `refresh-token-${userId}`;
  }

  async verifyAccessToken(token: string): Promise<{ userId: string; role: string; iat: number; exp: number } | null> {
    if (token.startsWith("access-token-")) {
      const prefixLength = "access-token-".length;
      const lastDashIndex = token.lastIndexOf("-");
      const userId = token.substring(prefixLength, lastDashIndex);
      const role = token.substring(lastDashIndex + 1) || "user";
      return { userId, role, iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 3600 };
    }
    return null;
  }

  async verifyRefreshToken(token: string): Promise<{ userId: string; tokenId: string; iat: number; exp: number } | null> {
    if (token.startsWith("refresh-token-")) {
      const prefixLength = "refresh-token-".length;
      const userId = token.substring(prefixLength);
      return { userId, tokenId: `token-id-${userId}`, iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 3600 };
    }
    return null;
  }
}

class MockOTPService implements OTPService {
  generateOTP(): string {
    // Generate a 6-digit OTP
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  async hashOTP(otp: string): Promise<string> {
    // Simple mock implementation - in real implementation this would use argon2
    return `hashed-${otp}`;
  }

  async verifyOTP(otp: string, hash: string): Promise<boolean> {
    // Simple mock implementation - in real implementation this would use argon2
    return hash === `hashed-${otp}`;
  }

  async sendOTP(phone: string, otp: string): Promise<void> {
    // Mock implementation - in real implementation this would send via SMS
    console.log(`Sending OTP ${otp} to ${phone}`);
  }
}

class MockSecurityService implements SecurityService {
  generateDeviceId(): string {
    return "device-id-" + Math.random().toString(36).substr(2, 9);
  }

  hashIP(ip: string): string {
    // Simple mock implementation - in real implementation this would use a proper hash
    return `hashed-ip-${ip}`;
  }

  hashUserAgent(userAgent: string): string {
    // Simple mock implementation - in real implementation this would use a proper hash
    return `hashed-ua-${userAgent}`;
  }

  async isSuspiciousActivity(ip: string, userId: string): Promise<boolean> {
    // Simple mock implementation - in real implementation this would check for suspicious patterns
    return false;
  }

  async detectFraudPatterns(userId: string): Promise<boolean> {
    // Simple mock implementation - in real implementation this would check for fraud patterns
    return false;
  }
}

describe("Auth Service End-to-End Flow", () => {
  let authService: AuthServiceImpl;
  let mockUserRepository: MockUserRepository;
  let mockAuthSessionRepository: MockAuthSessionRepository;
  let mockRefreshTokenRepository: MockRefreshTokenRepository;
  let mockOTPRequestRepository: MockOTPRequestRepository;
  let mockFailedLoginRepository: MockFailedLoginRepository;
  let mockDeviceContactRepository: MockDeviceContactRepository;
  let mockAccountMergeRepository: MockAccountMergeRepository;
  let mockPasswordService: MockPasswordService;
  let mockTokenService: MockTokenService;
  let mockOTPService: MockOTPService;
  let mockSecurityService: MockSecurityService;

  beforeEach(() => {
    mockUserRepository = new MockUserRepository();
    mockAuthSessionRepository = new MockAuthSessionRepository();
    mockRefreshTokenRepository = new MockRefreshTokenRepository();
    mockOTPRequestRepository = new MockOTPRequestRepository();
    mockFailedLoginRepository = new MockFailedLoginRepository();
    mockDeviceContactRepository = new MockDeviceContactRepository();
    mockAccountMergeRepository = new MockAccountMergeRepository();
    mockPasswordService = new MockPasswordService();
    mockTokenService = new MockTokenService();
    mockOTPService = new MockOTPService();
    mockSecurityService = new MockSecurityService();

    // Create mock TwoFactorAuthRepository
    const mockTwoFactorAuthRepository = {
      createTwoFactorAuth: jest.fn(),
      findById: jest.fn(),
      findByUserId: jest.fn(),
      findByMethod: jest.fn(),
      updateTwoFactorAuth: jest.fn(),
      deleteTwoFactorAuth: jest.fn(),
      createAuthenticatedDevice: jest.fn(),
      findDeviceByUserIdAndDeviceId: jest.fn(),
      findDevicesByUserId: jest.fn(),
      updateAuthenticatedDevice: jest.fn(),
      deleteAuthenticatedDevice: jest.fn(),
      deleteDevicesByUserId: jest.fn(),
      deleteForDeletedUsers: jest.fn(),
      anonymizeOlderThan: jest.fn(),
    };

    authService = new AuthServiceImpl(
      mockUserRepository,
      mockAuthSessionRepository,
      mockRefreshTokenRepository,
      mockOTPRequestRepository,
      mockFailedLoginRepository,
      mockDeviceContactRepository,
      mockAccountMergeRepository,
      mockTwoFactorAuthRepository as any,
      mockPasswordService,
      mockTokenService,
      mockOTPService,
      mockSecurityService,
      null,
    );
  });

  describe("Authentication Flow", () => {
    it("should complete the full authentication flow", async () => {
      const phone = "+1234567890";
      const password = "SecurePass123!";
      const email = "test@example.com";
      const username = "testuser";

      // Step 1: Register a new user
      const user = await authService.registerUser(
        phone,
        password,
        email,
        username,
      );
      expect(user).toBeDefined();
      expect(user.phone).toBe(phone);
      expect(user.email).toBe(email);
      expect(user.username).toBe(username);
      expect(user.verified).toBe(false);
      expect(user.status).toBe(AccountStatus.ACTIVE);

      // Verify password was hashed
      expect(user.passwordHash).toBe(`hashed-${password}`);

      // Step 2: Authenticate the user
      const authResult = await authService.authenticateUser(phone, password);
      expect(authResult).toBeDefined();
      expect(authResult.user.id).toBe(user.id);
      expect(authResult.session.userId).toBe(user.id);
      expect(authResult.session.deviceId).toBeDefined();

      // Step 3: Request OTP
      const otpRequest = await authService.requestOTP(phone);
      expect(otpRequest).toBeDefined();
      expect(otpRequest.phone).toBe(phone);
      expect(otpRequest.status).toBe(OTPStatus.PENDING);
      expect(otpRequest.codeHash).toBeDefined();

      // Step 4: Verify OTP (using a mock OTP since we don't know the actual generated OTP)
      // In a real test, we would capture the OTP from the sendOTP method
      const mockOTP = "123456";
      const mockOTPHash = await mockOTPService.hashOTP(mockOTP);

      // Update the OTP request with our mock hash for testing
      const updatedOTPRequest = await mockOTPRequestRepository.update(
        otpRequest.id,
        {
          codeHash: mockOTPHash,
        },
      );

      const isVerified = await authService.verifyOTP(phone, mockOTP);
      expect(isVerified).toBe(true);

      // Verify OTP request was deleted after successful verification
      const finalOTPRequest = await mockOTPRequestRepository.findById(
        otpRequest.id,
      );
      expect(finalOTPRequest).toBeNull();

      // Step 5: Refresh token
      // Generate a refresh token for testing
      const testRefreshToken = await mockTokenService.generateRefreshToken(user.id);
      
      // Store the refresh token in the mock repository so it can be found during refresh
      const testRefreshTokenHash = await mockPasswordService.hashPassword(testRefreshToken);
      await mockRefreshTokenRepository.create({
        userId: user.id,
        tokenHash: testRefreshTokenHash,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      });
      
      const tokenResult = await authService.refreshToken(testRefreshToken);
      expect(tokenResult).toBeDefined();
      expect(tokenResult.accessToken).toBeDefined();
      expect(tokenResult.refreshToken).toBeDefined();

      // Verify tokens are valid
      const accessTokenPayload = await mockTokenService.verifyAccessToken(
        tokenResult.accessToken,
      );
      expect(accessTokenPayload).toBeDefined();
      expect(accessTokenPayload?.userId).toBe(user.id);

      const refreshTokenPayload = await mockTokenService.verifyRefreshToken(
        tokenResult.refreshToken,
      );
      expect(refreshTokenPayload).toBeDefined();
      expect(refreshTokenPayload?.userId).toBe(user.id);

      // Step 6: Get user sessions
      const sessions = await authService.getUserSessions(user.id);
      expect(sessions).toBeDefined();
      expect(Array.isArray(sessions)).toBe(true);
      expect(sessions.length).toBe(1);
      expect(sessions[0].userId).toBe(user.id);

      // Step 7: Logout user
      await authService.logoutUser(authResult.session.id);

      // Verify session was deleted
      const deletedSession = await mockAuthSessionRepository.findById(
        authResult.session.id,
      );
      expect(deletedSession).toBeNull();

      // Step 8: Logout all sessions
      await authService.logoutAllSessions(user.id);

      // Verify all sessions were deleted
      const allSessions = await authService.getUserSessions(user.id);
      expect(allSessions.length).toBe(0);
    });

    it("should prevent duplicate user registration", async () => {
      const phone = "+1234567890";
      const password = "SecurePass123!";
      const email = "test@example.com";
      const username = "testuser";

      // Register first user
      await authService.registerUser(phone, password, email, username);

      // Try to register the same phone number - should throw an error
      await expect(
        authService.registerUser(
          phone,
          password,
          "different@example.com",
          "differentuser",
        ),
      ).rejects.toThrow("Phone number already exists");
    });

    it("should handle invalid credentials", async () => {
      const phone = "+1234567890";
      const password = "SecurePass123!";
      const wrongPassword = "WrongPassword123!";

      // Register a user
      await authService.registerUser(
        phone,
        password,
        "test@example.com",
        "testuser",
      );

      // Try to authenticate with wrong password - should throw an error
      await expect(
        authService.authenticateUser(phone, wrongPassword),
      ).rejects.toThrow("Invalid credentials");
    });

    it("should handle invalid OTP", async () => {
      const phone = "+1234567890";
      const password = "SecurePass123!";

      // Register and request OTP
      await authService.registerUser(
        phone,
        password,
        "test@example.com",
        "testuser",
      );
      const otpRequest = await authService.requestOTP(phone);

      // Try to verify with wrong OTP - should return false
      const isVerified = await authService.verifyOTP(phone, "000000");
      expect(isVerified).toBe(false);

      // Verify OTP request attempts were incremented
      const updatedOTPRequest = await mockOTPRequestRepository.findById(
        otpRequest.id,
      );
      expect(updatedOTPRequest).toBeDefined();
      expect(updatedOTPRequest?.attempts).toBe(1);
    });

    it("should handle invalid refresh token", async () => {
      const invalidToken = "invalid-refresh-token";

      // Try to refresh with invalid token - should throw an error
      await expect(authService.refreshToken(invalidToken)).rejects.toThrow(
        "Invalid or expired refresh token",
      );
    });

    it("should handle device contacts", async () => {
      const phone = "+1234567890";
      const password = "SecurePass123!";
      const userId = "user-123";

      // Register a user
      const user = await authService.registerUser(
        phone,
        password,
        "test@example.com",
        "testuser",
      );

      // Save device contacts
      const deviceContact = await authService.saveDeviceContacts(
        userId,
        "vault://device/contacts123",
      );
      expect(deviceContact).toBeDefined();
      expect(deviceContact.userId).toBe(userId);
      expect(deviceContact.encryptedPayloadRef).toBe(
        "vault://device/contacts123",
      );
      expect(deviceContact.consentGiven).toBe(true);

      // Verify device contact was saved
      const savedDeviceContact = await mockDeviceContactRepository.findById(
        deviceContact.id,
      );
      expect(savedDeviceContact).toBeDefined();
      expect(savedDeviceContact?.id).toBe(deviceContact.id);
    });

    it("should handle account merge", async () => {
      const phone = "+1234567890";
      const password = "SecurePass123!";
      const sourceUserId = "source-user-123";
      const targetUserId = "target-user-456";
      const riskScore = 0.1; // Default risk score when no AI Gateway is configured

      // Register a user
      await authService.registerUser(
        phone,
        password,
        "test@example.com",
        "testuser",
      );

      // Initiate account merge
      const accountMerge = await authService.initiateAccountMerge(
        sourceUserId,
        targetUserId,
      );
      expect(accountMerge).toBeDefined();
      expect(accountMerge.sourceUserId).toBe(sourceUserId);
      expect(accountMerge.targetUserId).toBe(targetUserId);
      expect(accountMerge.riskScore).toBe(riskScore);
      expect(accountMerge.status).toBe(MergeStatus.APPROVED);
    });
  });
});
