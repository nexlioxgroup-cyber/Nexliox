import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';

@Injectable()
export class EncryptionService {
  private readonly algorithm = 'aes-256-gcm';

  /**
   * Encrypt data with AES-256-GCM
   */
  async encrypt(plaintext: string | Buffer, key: Buffer): Promise<string> {
    if (!key || key.length !== 32) {
      throw new Error('Invalid key length. Must be 32 bytes for AES-256');
    }

    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(this.algorithm, key, iv);

    let encrypted = cipher.update(plaintext, typeof plaintext === 'string' ? 'utf8' : undefined);
    encrypted = Buffer.concat([encrypted, cipher.final()]);

    const authTag = cipher.getAuthTag();

    // Combine IV + authTag + ciphertext as base64
    const combined = Buffer.concat([iv, authTag, encrypted]);
    return combined.toString('base64');
  }

  /**
   * Decrypt data with AES-256-GCM
   */
  async decrypt(ciphertext: string, key: Buffer): Promise<string> {
    if (!key || key.length !== 32) {
      throw new Error('Invalid key length. Must be 32 bytes for AES-256');
    }

    const combined = Buffer.from(ciphertext, 'base64');
    const iv = combined.slice(0, 16);
    const authTag = combined.slice(16, 32);
    const encrypted = combined.slice(32);

    const decipher = crypto.createDecipheriv(this.algorithm, key, iv);
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(encrypted);
    decrypted = Buffer.concat([decrypted, decipher.final()]);

    return decrypted.toString('utf8');
  }

  /**
   * Generate cryptographically secure random bytes
   */
  async generateRandomBytes(length: number): Promise<Buffer> {
    return crypto.randomBytes(length);
  }

  /**
   * Hash data using SHA-256
   */
  async hashData(data: string | Buffer): Promise<string> {
    return crypto
      .createHash('sha256')
      .update(data)
      .digest('hex');
  }

  /**
   * Derive key from password using PBKDF2
   */
  async deriveKeyFromPassword(
    password: string,
    salt: Buffer = crypto.randomBytes(32),
    iterations: number = 100000,
  ): Promise<{ key: Buffer; salt: string }> {
    const key = crypto.pbkdf2Sync(password, salt, iterations, 32, 'sha256');
    return {
      key,
      salt: salt.toString('base64'),
    };
  }

  /**
   * Create HMAC signature
   */
  async createHMAC(data: string | Buffer, key: Buffer): Promise<string> {
    return crypto
      .createHmac('sha256', key)
      .update(data)
      .digest('hex');
  }

  /**
   * Verify HMAC signature
   */
  async verifyHMAC(data: string | Buffer, signature: string, key: Buffer): Promise<boolean> {
    const expectedSignature = await this.createHMAC(data, key);
    return crypto.timingSafeEqual(
      Buffer.from(signature, 'hex'),
      Buffer.from(expectedSignature, 'hex'),
    );
  }
}
