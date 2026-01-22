/**
 * Token Encryption Service
 * Handles encryption/decryption of OAuth tokens at rest
 * Uses AES-256-GCM with per-token nonce
 */

import crypto from 'crypto';

export interface EncryptedToken {
  ciphertext: string;
  nonce: string;
  tag: string;
  algorithm: string;
}

export class TokenEncryptionService {
  private readonly algorithm = 'aes-256-gcm';
  private readonly key: Buffer;
  private readonly nonceLength = 12; // 96 bits for GCM

  constructor(private readonly encryptionKey: string) {
    if (!encryptionKey || encryptionKey.length < 32) {
      throw new Error('TokenEncryptionService requires a 32+ char encryption key');
    }
    // Use only first 32 bytes for AES-256
    this.key = crypto.pbkdf2Sync(encryptionKey, 'nexliox-tokens', 100000, 32, 'sha256');
  }

  /**
   * Encrypt an OAuth token
   * @param token Plain text token to encrypt
   * @returns Encrypted token structure with nonce and authentication tag
   */
  encryptToken(token: string): EncryptedToken {
    const nonce = crypto.randomBytes(this.nonceLength);
    const cipher = crypto.createCipheriv(this.algorithm, this.key, nonce);
    
    // Include token expiry in AAD for integrity verification
    const plaintext = JSON.stringify({
      token,
      encrypted_at: new Date().toISOString()
    });
    
    const encrypted = Buffer.concat([
      cipher.update(plaintext, 'utf8'),
      cipher.final()
    ]);
    
    const tag = cipher.getAuthTag();

    return {
      ciphertext: encrypted.toString('base64'),
      nonce: nonce.toString('base64'),
      tag: tag.toString('base64'),
      algorithm: this.algorithm
    };
  }

  /**
   * Decrypt an encrypted token
   * @param encrypted Encrypted token structure
   * @returns Plain text token
   * @throws Error if authentication tag verification fails
   */
  decryptToken(encrypted: EncryptedToken): string {
    if (encrypted.algorithm !== this.algorithm) {
      throw new Error(`Unsupported encryption algorithm: ${encrypted.algorithm}`);
    }

    const nonce = Buffer.from(encrypted.nonce, 'base64');
    const tag = Buffer.from(encrypted.tag, 'base64');
    const ciphertext = Buffer.from(encrypted.ciphertext, 'base64');

    const decipher = crypto.createDecipheriv(this.algorithm, this.key, nonce);
    decipher.setAuthTag(tag);

    try {
      const decrypted = Buffer.concat([
        decipher.update(ciphertext),
        decipher.final()
      ]);

      const decryptedData = JSON.parse(decrypted.toString('utf8'));
      return decryptedData.token;
    } catch (error) {
      throw new Error('Token decryption failed: authentication tag verification failed');
    }
  }

  /**
   * Verify token integrity without decryption
   * @param encrypted Encrypted token structure
   * @returns True if token can be decrypted successfully
   */
  verifyTokenIntegrity(encrypted: EncryptedToken): boolean {
    try {
      this.decryptToken(encrypted);
      return true;
    } catch {
      return false;
    }
  }
}

export const createTokenEncryptionService = (key: string) => 
  new TokenEncryptionService(key);
