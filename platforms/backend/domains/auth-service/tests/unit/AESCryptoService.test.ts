import { AESCryptoService } from "../../src/infrastructure/services/AESCryptoService";

describe("AESCryptoService", () => {
  let cryptoService: AESCryptoService;

  beforeEach(() => {
    cryptoService = new AESCryptoService();
  });

  describe("encrypt and decrypt", () => {
    it("should encrypt and decrypt data with master key", async () => {
      const testData = "sensitive data to encrypt";

      // Encrypt with master key
      const encrypted = await cryptoService.encrypt(testData);
      expect(encrypted).toBeDefined();
      expect(typeof encrypted).toBe("string");
      expect(encrypted.length).toBeGreaterThan(0);

      // Decrypt with master key
      const decrypted = await cryptoService.decrypt(encrypted);
      expect(decrypted).toBe(testData);
    });

    it("should encrypt and decrypt data with per-user key", async () => {
      const testData = "sensitive data to encrypt";
      const userId = "user-123";

      // Encrypt with per-user key
      const encrypted = await cryptoService.encrypt(testData, userId);
      expect(encrypted).toBeDefined();
      expect(typeof encrypted).toBe("string");
      expect(encrypted.length).toBeGreaterThan(0);

      // Decrypt with per-user key
      const decrypted = await cryptoService.decrypt(encrypted, userId);
      expect(decrypted).toBe(testData);
    });

    it("should use different keys for different users", async () => {
      const testData = "sensitive data to encrypt";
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

      // Verify that decrypting with wrong user key fails
      await expect(cryptoService.decrypt(encrypted1, userId2)).rejects.toThrow(
        "Decryption failed",
      );
    });

    it("should handle empty userId gracefully", async () => {
      const testData = "sensitive data to encrypt";

      // Encrypt without userId (should use master key)
      const encrypted = await cryptoService.encrypt(testData);

      // Decrypt without userId (should use master key)
      const decrypted = await cryptoService.decrypt(encrypted);
      expect(decrypted).toBe(testData);
    });
  });
});
