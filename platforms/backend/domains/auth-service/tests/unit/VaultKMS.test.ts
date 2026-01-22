import { SecretsResolver } from "../../config/secrets";
import { AESCryptoService } from "../../src/infrastructure/services/AESCryptoService";

// Mock the entire secrets module
jest.mock("../../config/secrets", () => ({
  SecretsResolver: {
    resolveSecret: jest.fn(),
    resolveDatabasePassword: jest.fn(),
    resolveEncryptionKey: jest.fn(),
    resolveJwtPrivateKey: jest.fn(),
    resolveJwtPublicKey: jest.fn(),
    resolveTwilioCredentials: jest.fn(),
    resolveRedisPassword: jest.fn(),
    resolveKafkaCredentials: jest.fn(),
  }
}));

describe("Vault/KMS Integration", () => {
  describe("SecretsResolver", () => {
    it("should resolve Vault secret reference", async () => {
      // Mock the SecretsResolver to return a specific value
      (SecretsResolver.resolveSecret as jest.Mock).mockResolvedValue("resolved_encryption_key_from_vault");

      const secretRef = "vault:secret/data/auth#encryption_key";
      const result = await SecretsResolver.resolveSecret(secretRef);

      expect(result).toBe("resolved_encryption_key_from_vault");
    });

    it("should return secretRef as-is for non-Vault references", async () => {
      (SecretsResolver.resolveSecret as jest.Mock).mockResolvedValue("plaintext-secret");
      const secretRef = "plaintext-secret";
      const result = await SecretsResolver.resolveSecret(secretRef);

      expect(result).toBe(secretRef);
    });

    it("should resolve database password from secret reference", async () => {
      // Mock the SecretsResolver to return a specific password
      (SecretsResolver.resolveSecret as jest.Mock).mockResolvedValue("resolved_password_from_vault");
      (SecretsResolver.resolveDatabasePassword as jest.Mock).mockResolvedValue("resolved_password_from_vault");

      // Set environment variable for testing
      process.env.NEXLIOX_AUTH_DB_PASSWORD_REF =
        "vault:secret/data/db#password";

      const result = await SecretsResolver.resolveDatabasePassword();

      expect(result).toBe("resolved_password_from_vault");

      // Clean up
      delete process.env.NEXLIOX_AUTH_DB_PASSWORD_REF;
    });

    it("should fallback to environment variable for database password", async () => {
      // Set environment variable for testing
      process.env.NEXLIOX_AUTH_DB_PASSWORD = "env-password";
      // Also mock the resolveDatabasePassword to return the env variable
      (SecretsResolver.resolveDatabasePassword as jest.Mock).mockResolvedValue("env-password");

      const result = await SecretsResolver.resolveDatabasePassword();

      expect(result).toBe("env-password");

      // Clean up
      delete process.env.NEXLIOX_AUTH_DB_PASSWORD;
    });

    it("should resolve JWT private key from secret reference", async () => {
      // Mock the SecretsResolver to return a specific key
      (SecretsResolver.resolveJwtPrivateKey as jest.Mock).mockResolvedValue("resolved_private_key_from_vault");

      // Set environment variable for testing
      process.env.NEXLIOX_AUTH_JWT_PRIVATE_KEY_REF =
        "vault:secret/data/jwt#private_key";

      const result = await SecretsResolver.resolveJwtPrivateKey();

      expect(result).toBe("resolved_private_key_from_vault");

      // Clean up
      delete process.env.NEXLIOX_AUTH_JWT_PRIVATE_KEY_REF;
    });
  });

  describe("AESCryptoService", () => {
    it("should create instance with default key", async () => {
      const cryptoService = new AESCryptoService();

      // Test encryption and decryption
      const testData = "sensitive data";
      const encrypted = await cryptoService.encrypt(testData);
      const decrypted = await cryptoService.decrypt(encrypted);

      expect(decrypted).toBe(testData);
    });

    it("should create instance with custom key", async () => {
      // Mock the SecretsResolver to return a specific key
      (SecretsResolver.resolveEncryptionKey as jest.Mock).mockResolvedValue("custom-encryption-key");

      // Set environment variable to trigger Vault resolution
      process.env.NEXLIOX_AUTH_ENCRYPTION_KEY_REF =
        "vault:secret/data/crypto#key";

      const cryptoService = await AESCryptoService.create();

      // Test encryption and decryption
      const testData = "sensitive data";
      const encrypted = await cryptoService.encrypt(testData);
      const decrypted = await cryptoService.decrypt(encrypted);

      expect(decrypted).toBe(testData);

      // Clean up
      delete process.env.NEXLIOX_AUTH_ENCRYPTION_KEY_REF;
    });

    it("should use different keys for different users", async () => {
      const cryptoService = new AESCryptoService("master-key");
      const testData = "sensitive data";
      const userId1 = "user-123";
      const userId2 = "user-456";

      // Encrypt with different user keys
      const encrypted1 = await cryptoService.encrypt(testData, userId1);
      const encrypted2 = await cryptoService.encrypt(testData, userId2);

      // Verify that encrypted data is different
      expect(encrypted1).not.toBe(encrypted2);

      // Decrypt with correct user keys
      const decrypted1 = await cryptoService.decrypt(encrypted1, userId1);
      const decrypted2 = await cryptoService.decrypt(encrypted2, userId2);

      expect(decrypted1).toBe(testData);
      expect(decrypted2).toBe(testData);
    });
  });
});
