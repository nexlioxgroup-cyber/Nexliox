export interface CryptoService {
  /**
   * Encrypt sensitive data
   * @param data The data to encrypt
   * @param userId Optional user ID for per-user key derivation
   * @returns The encrypted data
   */
  encrypt(data: string, userId?: string): Promise<string>;

  /**
   * Decrypt sensitive data
   * @param encryptedData The encrypted data
   * @param userId Optional user ID for per-user key derivation
   * @returns The decrypted data
   */
  decrypt(encryptedData: string, userId?: string): Promise<string>;
}
