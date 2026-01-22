import { describe, it, expect, beforeEach } from "@jest/globals";
import { AESCryptoService } from "../../src/infrastructure/services/AESCryptoService";

describe("AESCryptoService", () => {
  let cryptoService: AESCryptoService;
  const secretKey = "test-secret-key-for-encryption";
  const testData = "This is sensitive data that needs to be encrypted";

  beforeEach(() => {
    cryptoService = new AESCryptoService(secretKey);
  });

  it("should encrypt and decrypt data correctly", async () => {
    // Encrypt the data
    const encryptedData = await cryptoService.encrypt(testData);

    // Decrypt the data
    const decryptedData = await cryptoService.decrypt(encryptedData);

    // Verify that the decrypted data matches the original
    expect(decryptedData).toBe(testData);
  });

  it("should generate different encrypted output for the same input", async () => {
    // Encrypt the same data twice
    const encryptedData1 = await cryptoService.encrypt(testData);
    const encryptedData2 = await cryptoService.encrypt(testData);

    // Verify that the encrypted outputs are different (due to random IV)
    expect(encryptedData1).not.toBe(encryptedData2);
  });

  it("should throw an error when decrypting invalid data", async () => {
    const invalidEncryptedData = "invalid:data";

    await expect(cryptoService.decrypt(invalidEncryptedData)).rejects.toThrow(
      "Decryption failed: Invalid encrypted data format",
    );
  });

  it("should throw an error when decrypting with wrong key", async () => {
    // Encrypt with one key
    const encryptedData = await cryptoService.encrypt(testData);

    // Try to decrypt with a different key
    const wrongCryptoService = new AESCryptoService("wrong-secret-key");

    await expect(wrongCryptoService.decrypt(encryptedData)).rejects.toThrow(
      "Decryption failed",
    );
  });
});
