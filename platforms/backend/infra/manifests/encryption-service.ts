import * as crypto from "crypto";
import vault = require("node-vault");

/**
 * Encryption service that uses Vault for key management
 */
export class VaultEncryptionService {
  private vaultClient: vault.client;
  private readonly encryptionKeyName: string;

  constructor(vaultUrl: string, vaultToken: string, encryptionKeyName: string) {
    this.vaultClient = vault({
      apiVersion: "v1",
      endpoint: vaultUrl,
      token: vaultToken,
    });
    this.encryptionKeyName = encryptionKeyName;
  }

  /**
   * Encrypt data using Vault's transit backend
   * @param plaintext The data to encrypt
   * @returns The encrypted data
   */
  async encrypt(plaintext: string): Promise<string> {
    try {
      const response = await this.vaultClient.write(
        `transit/encrypt/${this.encryptionKeyName}`,
        {
          plaintext: Buffer.from(plaintext).toString("base64"),
        },
      );

      return response.data.ciphertext;
    } catch (error) {
      console.error("Error encrypting data with Vault:", error);
      throw error;
    }
  }

  /**
   * Decrypt data using Vault's transit backend
   * @param ciphertext The data to decrypt
   * @returns The decrypted data
   */
  async decrypt(ciphertext: string): Promise<string> {
    try {
      const response = await this.vaultClient.write(
        `transit/decrypt/${this.encryptionKeyName}`,
        {
          ciphertext: ciphertext,
        },
      );

      return Buffer.from(response.data.plaintext, "base64").toString("utf8");
    } catch (error) {
      console.error("Error decrypting data with Vault:", error);
      throw error;
    }
  }

  /**
   * Generate a data key for encryption
   * @returns A data key for encryption
   */
  async generateDataKey(): Promise<{ plaintext: string; ciphertext: string }> {
    try {
      const response = await this.vaultClient.write(
        `transit/datakey/plaintext/${this.encryptionKeyName}`,
        {
          plaintext_bytes: 32, // 256 bits
        },
      );

      return {
        plaintext: response.data.plaintext,
        ciphertext: response.data.ciphertext,
      };
    } catch (error) {
      console.error("Error generating data key with Vault:", error);
      throw error;
    }
  }

  /**
   * Sign data using Vault's transit backend
   * @param data The data to sign
   * @returns The signature
   */
  async sign(data: string): Promise<string> {
    try {
      const response = await this.vaultClient.write(
        `transit/sign/${this.encryptionKeyName}`,
        {
          input: Buffer.from(data).toString("base64"),
        },
      );

      return response.data.signature;
    } catch (error) {
      console.error("Error signing data with Vault:", error);
      throw error;
    }
  }

  /**
   * Verify a signature using Vault's transit backend
   * @param data The data that was signed
   * @param signature The signature to verify
   * @returns Whether the signature is valid
   */
  async verify(data: string, signature: string): Promise<boolean> {
    try {
      const response = await this.vaultClient.write(
        `transit/verify/${this.encryptionKeyName}`,
        {
          input: Buffer.from(data).toString("base64"),
          signature: signature,
        },
      );

      return response.data.valid;
    } catch (error) {
      console.error("Error verifying signature with Vault:", error);
      throw error;
    }
  }
}
