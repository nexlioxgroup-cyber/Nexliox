import { AuthServiceImpl } from "../../src/application/services/AuthServiceImpl";
import { AESCryptoService } from "../../src/infrastructure/services/AESCryptoService";

// Mock repositories that AuthService depends on
const mockUserRepository: any = {
  create: jest.fn(),
  findByPhone: jest.fn(),
  update: jest.fn(),
};

const mockAuthSessionRepository: any = {
  create: jest.fn(),
  delete: jest.fn(),
};

const mockRefreshTokenRepository: any = {
  create: jest.fn(),
  findByTokenHash: jest.fn(),
  update: jest.fn(),
};

const mockOTPRequestRepository: any = {
  create: jest.fn(),
  findByPhone: jest.fn(),
  delete: jest.fn(),
  update: jest.fn(),
};

const mockFailedLoginRepository: any = {
  create: jest.fn(),
  findByIdentifier: jest.fn(),
};

const mockDeviceContactRepository: any = {
  create: jest.fn(),
  findByUserId: jest.fn(),
};

const mockAccountMergeRepository: any = {
  create: jest.fn(),
  findById: jest.fn(),
  update: jest.fn(),
};

const mockTwoFactorAuthRepository: any = {
  createTwoFactorAuth: jest.fn(),
  findByUserId: jest.fn(),
  updateTwoFactorAuth: jest.fn(),
};

const mockPasswordService: any = {
  hashPassword: jest.fn(),
  verifyPassword: jest.fn(),
  validatePasswordStrength: jest.fn().mockReturnValue(true),
};

const mockTokenService: any = {
  generateAccessToken: jest.fn(),
  generateRefreshToken: jest.fn(),
  verifyRefreshToken: jest.fn(),
};

const mockOTPService: any = {
  generateOTP: jest.fn().mockReturnValue("123456"),
};

const mockSecurityService: any = {
  generateDeviceId: jest.fn(),
  hashIP: jest.fn(),
  hashUserAgent: jest.fn(),
};

describe("AuthService - Device Contacts Encryption", () => {
  let authService: AuthServiceImpl;
  let cryptoService: AESCryptoService;

  beforeEach(() => {
    // Create service instances
    cryptoService = new AESCryptoService();
    authService = new AuthServiceImpl(
      mockUserRepository,
      mockAuthSessionRepository,
      mockRefreshTokenRepository,
      mockOTPRequestRepository,
      mockFailedLoginRepository,
      mockDeviceContactRepository,
      mockAccountMergeRepository,
      mockTwoFactorAuthRepository,
      mockPasswordService,
      mockTokenService,
      mockOTPService,
      mockSecurityService,
    );

    // Set the crypto service
    authService.setCryptoService(cryptoService);
  });

  describe("saveDeviceContacts", () => {
    it("should encrypt device contacts payload reference with per-user key", async () => {
      const userId = "user-123";
      const payloadRef = "storage-ref-to-contacts";

      // Mock device contact repository
      mockDeviceContactRepository.create.mockResolvedValue({
        id: "device-contact-id",
        userId,
        encryptedPayloadRef: "encrypted-ref",
        consentGiven: true,
        consentTimestamp: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // Call the service method
      const result = await authService.saveDeviceContacts(userId, payloadRef);

      // Verify that device contact was created with encrypted payload reference
      expect(mockDeviceContactRepository.create).toHaveBeenCalledWith({
        userId,
        encryptedPayloadRef: expect.any(String), // Should be encrypted
        consentGiven: true,
        consentTimestamp: expect.any(Date),
      });

      expect(result).toBeDefined();
      expect(result.userId).toBe(userId);
    });
  });

  describe("getDeviceContacts", () => {
    it("should decrypt device contacts payload reference with per-user key", async () => {
      const userId = "user-123";
      const encryptedPayloadRef = await cryptoService.encrypt(
        "storage-ref-to-contacts",
        userId,
      );

      // Mock device contact repository to return encrypted data
      mockDeviceContactRepository.findByUserId.mockResolvedValue([
        {
          id: "device-contact-id",
          userId,
          encryptedPayloadRef,
          consentGiven: true,
          consentTimestamp: new Date(),
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ]);

      // Call the service method
      const result = await authService.getDeviceContacts(userId);

      // Verify that device contacts were retrieved
      expect(mockDeviceContactRepository.findByUserId).toHaveBeenCalledWith(
        userId,
      );

      // Verify that the result includes decrypted payload reference
      expect(result).toHaveLength(1);
      expect(result[0].userId).toBe(userId);
      expect((result[0] as any).decryptedPayloadRef).toBe(
        "storage-ref-to-contacts",
      );
    });
  });
});
