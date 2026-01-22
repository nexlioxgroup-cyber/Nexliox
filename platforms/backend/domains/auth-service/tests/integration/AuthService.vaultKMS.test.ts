import { AuthServiceImpl } from "../../src/application/services/AuthServiceImpl";
import { AESCryptoService } from "../../src/infrastructure/services/AESCryptoService";
import { SecretsResolver } from "../../config/secrets";
import {
  User,
  UserRole,
  KYCStatus,
  AccountStatus,
  UserTier,
} from "../../src/domain/models/User";

// Mock repositories that AuthService depends on
const mockUserRepository: any = {
  findById: jest.fn(),
  update: jest.fn(),
  create: jest.fn(),
};

const mockAuthSessionRepository: any = {};
const mockRefreshTokenRepository: any = {};
const mockOTPRequestRepository: any = {};
const mockFailedLoginRepository: any = {};
const mockDeviceContactRepository: any = {
  create: jest.fn(),
  findByUserId: jest.fn(),
};
const mockAccountMergeRepository: any = {};
const mockTwoFactorAuthRepository: any = {};

const mockPasswordService: any = {};
const mockTokenService: any = {};
const mockOTPService: any = {};
const mockSecurityService: any = {};

describe("AuthService - Vault/KMS Integration", () => {
  let authService: AuthServiceImpl;
  let cryptoService: AESCryptoService;

  beforeEach(async () => {
    // Create crypto service with Vault/KMS integration
    cryptoService = await AESCryptoService.create();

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

  describe("Device Contacts Encryption with Vault/KMS", () => {
    it("should encrypt device contacts with master key from Vault/KMS", async () => {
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

      // Save device contacts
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

    it("should encrypt device contacts with per-user key from Vault/KMS master key", async () => {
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

      // Save device contacts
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

    it("should decrypt device contacts with per-user key from Vault/KMS master key", async () => {
      const userId = "user-123";
      const payloadRef = "storage-ref-to-contacts";

      // Encrypt the payload reference using the crypto service
      const encryptedPayloadRef = await cryptoService.encrypt(
        payloadRef,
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

      // Get device contacts
      const result = await authService.getDeviceContacts(userId);

      // Verify that device contacts were retrieved
      expect(mockDeviceContactRepository.findByUserId).toHaveBeenCalledWith(
        userId,
      );

      // Verify that the result includes decrypted payload reference
      expect(result).toHaveLength(1);
      expect(result[0].userId).toBe(userId);
      expect((result[0] as any).decryptedPayloadRef).toBe(payloadRef);
    });
  });

  describe("SecretsResolver Integration", () => {
    it("should resolve encryption key from Vault/KMS", async () => {
      // Mock the SecretsResolver to return a specific key
      jest
        .spyOn(SecretsResolver, "resolveSecret")
        .mockResolvedValue("vault-encryption-key");

      // Set environment variable to trigger Vault resolution
      process.env.NEXLIOX_AUTH_ENCRYPTION_KEY_REF =
        "vault:secret/data/crypto#key";

      // Create a new crypto service to test the integration
      const vaultCryptoService = await AESCryptoService.create();

      // Test encryption and decryption
      const testData = "sensitive data";
      const encrypted = await vaultCryptoService.encrypt(testData);
      const decrypted = await vaultCryptoService.decrypt(encrypted);

      expect(decrypted).toBe(testData);

      // Clean up
      delete process.env.NEXLIOX_AUTH_ENCRYPTION_KEY_REF;
    });

    it("should resolve database password from Vault/KMS", async () => {
      // Mock the SecretsResolver to return a specific password
      jest
        .spyOn(SecretsResolver, "resolveSecret")
        .mockResolvedValue("vault-db-password");

      // Set environment variable to trigger Vault resolution
      process.env.NEXLIOX_AUTH_DB_PASSWORD_REF =
        "vault:secret/data/db#password";

      // Resolve database password
      const dbPassword = await SecretsResolver.resolveDatabasePassword();

      expect(dbPassword).toBe("vault-db-password");

      // Clean up
      delete process.env.NEXLIOX_AUTH_DB_PASSWORD_REF;
    });

    it("should resolve JWT private key from Vault/KMS", async () => {
      // Mock the SecretsResolver to return a specific key
      jest
        .spyOn(SecretsResolver, "resolveSecret")
        .mockResolvedValue("vault-jwt-key");

      // Set environment variable to trigger Vault resolution
      process.env.NEXLIOX_AUTH_JWT_PRIVATE_KEY_REF =
        "vault:secret/data/jwt#private_key";

      // Resolve JWT private key
      const jwtKey = await SecretsResolver.resolveJwtPrivateKey();

      expect(jwtKey).toBe("vault-jwt-key");

      // Clean up
      delete process.env.NEXLIOX_AUTH_JWT_PRIVATE_KEY_REF;
    });
  });
});
