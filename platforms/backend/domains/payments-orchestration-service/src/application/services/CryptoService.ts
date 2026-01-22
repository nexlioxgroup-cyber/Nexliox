export interface CryptoService {
  /**
   * Encrypt sensitive data
   * @param data The data to encrypt
   * @returns The encrypted data
   */
  encrypt(data: string): Promise<string>;
  
  /**
   * Decrypt sensitive data
   * @param encryptedData The encrypted data
   * @returns The decrypted data
   */
  decrypt(encryptedData: string): Promise<string>;
}export interface CryptoService {
  /**
   * Encrypt sensitive data
   * @param data The data to encrypt
   * @returns The encrypted data
   */
  encrypt(data: string): Promise<string>;
  
  /**
   * Decrypt sensitive data
   * @param encryptedData The encrypted data
   * @returns The decrypted data
   */
  decrypt(encryptedData: string): Promise<string>;
}