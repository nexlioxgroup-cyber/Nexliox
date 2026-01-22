import { CryptoService } from "../../application/services/CryptoService";
import * as crypto from "crypto";
import { SecretsResolver } from "../../../config/secrets";

export class AESCryptoService implements CryptoService {
  private readonly algorithm = "aes-256-gcm";
  private readonly masterKey: Buffer;

  constructor(secretKey: string = "default-encryption-key") {
    // Use a hash of the secret key to ensure it's the right length
    this.masterKey = crypto.createHash("sha256").update(secretKey).digest();
  }

  static async create(): Promise<AESCryptoService> {
    // Resolve encryption key from Vault/KMS
    const secretKey = await SecretsResolver.resolveEncryptionKey();
    return new AESCryptoService(secretKey);
  }

  async encrypt(data: string, userId?: string): Promise<string> {
    try {
      // Derive encryption key from master key and optional user ID
      let key: Buffer;
      if (userId) {
        // Use user ID as salt to derive per-user key
        key = crypto.pbkdf2Sync(this.masterKey, userId, 10000, 32, "sha256");
      } else {
        // Use master key directly if no user ID provided
        key = this.masterKey;
      }

      // Generate a random initialization vector
      const iv = crypto.randomBytes(16);

      // Create cipher using createCipheriv
      const cipher = crypto.createCipheriv(this.algorithm, key, iv);

      // Encrypt the data
      let encrypted = cipher.update(data, "utf8", "hex");
      encrypted += cipher.final("hex");

      // Get the authentication tag
      const authTag = cipher.getAuthTag();

      // Combine IV, auth tag, and encrypted data
      return `${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted}`;
    } catch (error: any) {
      throw new Error(`Encryption failed: ${error.message}`);
    }
  }

  async decrypt(encryptedData: string, userId?: string): Promise<string> {
    try {
      // Split the encrypted data into its components
      const parts = encryptedData.split(":");
      if (parts.length !== 3) {
        throw new Error("Invalid encrypted data format");
      }

      const [ivHex, authTagHex, encryptedHex] = parts;

      // Convert hex strings back to buffers
      const iv = Buffer.from(ivHex, "hex");
      const authTag = Buffer.from(authTagHex, "hex");
      const encrypted = Buffer.from(encryptedHex, "hex");

      // Derive decryption key from master key and optional user ID
      let key: Buffer;
      if (userId) {
        // Use user ID as salt to derive per-user key
        key = crypto.pbkdf2Sync(this.masterKey, userId, 10000, 32, "sha256");
      } else {
        // Use master key directly if no user ID provided
        key = this.masterKey;
      }

      // Create decipher using createDecipheriv
      const decipher = crypto.createDecipheriv(this.algorithm, key, iv);

      // Set the authentication tag
      decipher.setAuthTag(authTag);

      // Decrypt the data
      let decrypted = decipher.update(encrypted, undefined, "utf8");
      decrypted += decipher.final("utf8");

      return decrypted;
    } catch (error: any) {
      throw new Error(`Decryption failed: ${error.message}`);
    }
  }
}
