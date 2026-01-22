import { AESCryptoService } from '../../src/infrastructure/services/AESCryptoService';

describe('AESCryptoService', () => {
  let cryptoService: AESCryptoService;
  const secretKey = 'test-secret-key-for-encryption';
  const testData = 'This is sensitive data that needs to be encrypted';

  beforeEach(() => {
    cryptoService = new AESCryptoService(secretKey);
  });

  it('should encrypt and decrypt data correctly', async () => {
    // Encrypt the data
    const encryptedData = await cryptoService.encrypt(testData);
    
    // Decrypt the data
    const decryptedData = await cryptoService.decrypt(encryptedData);
    
    // Verify that the decrypted data matches the original
    expect(decryptedData).toBe(testData);
  });

  it('should generate different encrypted output for the same input', async () => {
    // Encrypt the same data twice
    const encryptedData1 = await cryptoService.encrypt(testData);
    const encryptedData2 = await cryptoService.encrypt(testData);
    
    // Verify that the encrypted outputs are different (due to random IV)
    expect(encryptedData1).not.toBe(encryptedData2);
  });

  it('should throw an error when decrypting invalid data', async () => {
    const invalidEncryptedData = 'invalid:encrypted:data';
    
    await expect(cryptoService.decrypt(invalidEncryptedData)).rejects.toThrow('Decryption failed: Invalid initialization vector');
  });

  it('should throw an error when decrypting malformed encrypted data', async () => {
    const malformedEncryptedData = 'invalid:data';
    
    await expect(cryptoService.decrypt(malformedEncryptedData)).rejects.toThrow('Invalid encrypted data format');
  });

  it('should handle empty string encryption and decryption', async () => {
    const emptyData = '';
    const encryptedData = await cryptoService.encrypt(emptyData);
    const decryptedData = await cryptoService.decrypt(encryptedData);
    
    expect(decryptedData).toBe(emptyData);
  });

  it('should handle special characters and unicode', async () => {
    const specialData = 'Test with special chars: !@#$%^&*()_+{}[]|\\:";\'<>?,./`~ 日本語中文';
    const encryptedData = await cryptoService.encrypt(specialData);
    const decryptedData = await cryptoService.decrypt(encryptedData);
    
    expect(decryptedData).toBe(specialData);
  });
});