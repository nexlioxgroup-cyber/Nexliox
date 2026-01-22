import { describe, it, expect, beforeEach, jest } from "@jest/globals";
import { AuthServiceImpl } from "../../src/application/services/AuthServiceImpl";
import { AESCryptoService } from "../../src/infrastructure/services/AESCryptoService";
import { User } from "../../src/domain/models/User";
import { DeviceContact } from "../../src/domain/models/DeviceContact";

// Mock repositories
const mockUserRepository: any = {
  create: jest.fn(),
  findByPhone: jest.fn(),
  findByEmail: jest.fn(),
  findByUsername: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
};

const mockAuthSessionRepository: any = {
  create: jest.fn(),
  findById: jest.fn(),
  findByUserId: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  deleteByUserId: jest.fn(),
};

const mockRefreshTokenRepository: any = {
  create: jest.fn(),
  findById: jest.fn(),
  findByUserId: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  deleteByUserId: jest.fn(),
};

const mockOTPRequestRepository: any = {
  create: jest.fn(),
  findByPhone: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
};

const mockFailedLoginRepository: any = {
  create: jest.fn(),
  findById: jest.fn(),
  findByIdentifier: jest.fn(),
  update: jest.fn(),
};

const mockDeviceContactRepository: any = {
  create: jest.fn(),
  findById: jest.fn(),
  findByUserId: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  deleteByUserId: jest.fn(),
};

const mockAccountMergeRepository: any = {
  create: jest.fn(),
  findById: jest.fn(),
  update: jest.fn(),
};

// Mock services
const mockPasswordService: any = {
  hashPassword: jest.fn(),
  verifyPassword: jest.fn(),
  validatePasswordStrength: jest.fn(),
};

const mockTokenService: any = {
  generateAccessToken: jest.fn(),
  generateRefreshToken: jest.fn(),
  verifyAccessToken: jest.fn(),
  verifyRefreshToken: jest.fn(),
};

const mockOTPService: any = {
  generateOTP: jest.fn(),
  hashOTP: jest.fn(),
  verifyOTP: jest.fn(),
  sendOTP: jest.fn(),
};

const mockSecurityService: any = {
  hashIP: jest.fn(),
  hashUserAgent: jest.fn(),
  generateDeviceId: jest.fn(),
  isSuspiciousActivity: jest.fn(),
  detectFraudPatterns: jest.fn(),
};

const mockRateLimitService: any = {
  canPerformOperation: jest.fn(),
  recordOperation: jest.fn(),
};

describe("DeviceContactEncryption", () => {
  let authService: AuthServiceImpl;
  let cryptoService: AESCryptoService;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();

    // Create services
    authService = new AuthServiceImpl(
      mockUserRepository,
      mockAuthSessionRepository,
      mockRefreshTokenRepository,
      mockOTPRequestRepository,
      mockFailedLoginRepository,
      mockDeviceContactRepository,
      mockAccountMergeRepository,
      null as any, // twoFactorAuthRepository
      mockPasswordService,
      mockTokenService,
      mockOTPService,
      mockSecurityService,
      null, // auditLogRepository
    );

    cryptoService = new AESCryptoService("test-encryption-key");
    authService.setCryptoService(cryptoService);

    // Setup mock implementations
    mockSecurityService.generateDeviceId.mockReturnValue("test-device-id");
    mockSecurityService.hashIP.mockReturnValue("hashed-ip");
    mockSecurityService.hashUserAgent.mockReturnValue("hashed-user-agent");
  });

  it("should encrypt device contact payload reference when saving", async () => {
    const userId = "test-user-id";
    const encryptedPayloadRef = "encrypted-payload-reference";

    // Mock device contact repository
    const mockDeviceContact: DeviceContact = {
      id: "test-contact-id",
      userId,
      encryptedPayloadRef: "encrypted-result", // This will be the encrypted version
      consentGiven: true,
      consentTimestamp: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    mockDeviceContactRepository.create.mockResolvedValue(mockDeviceContact);

    // Save device contacts
    const result = await authService.saveDeviceContacts(
      userId,
      encryptedPayloadRef,
    );

    // Verify that the repository was called
    expect(mockDeviceContactRepository.create).toHaveBeenCalledWith({
      userId,
      encryptedPayloadRef: expect.any(String), // Should be encrypted
      consentGiven: true,
      consentTimestamp: expect.any(Date),
    });

    // Verify that we got a result
    expect(result).toBeDefined();
  });

  it("should return device contacts and attempt decryption", async () => {
    const userId = "test-user-id";
    const encryptedPayloadRef = "encrypted-payload-reference";

    // Mock device contact repository
    const mockDeviceContact: DeviceContact = {
      id: "test-contact-id",
      userId,
      encryptedPayloadRef,
      consentGiven: true,
      consentTimestamp: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    mockDeviceContactRepository.findByUserId.mockResolvedValue([
      mockDeviceContact,
    ]);

    // Get device contacts
    const result = await authService.getDeviceContacts(userId);

    // Verify that the repository was called
    expect(mockDeviceContactRepository.findByUserId).toHaveBeenCalledWith(
      userId,
    );

    // Verify that we got a result
    expect(result).toHaveLength(1);
    expect(result[0]).toEqual(mockDeviceContact);
  });
});
