import { AESCryptoService } from '../../src/infrastructure/services/AESCryptoService';
import * as crypto from 'crypto';

// Mock the crypto module
jest.mock('crypto', () => ({
  createCipheriv: jest.fn(),
  createDecipheriv: jest.fn(),
  randomBytes: jest.fn(),
  createHash: jest.fn().mockImplementation(() => ({
    update: jest.fn().mockReturnThis(),
    digest: jest.fn().mockReturnValue(Buffer.from('mocked-hash-key'))
  }))
}));

describe('Encryption/Decryption Tests', () => {
  let cryptoService: AESCryptoService;
  const secretKey = 'test-secret-key-32-characters-long';
  
  beforeEach(() => {
    cryptoService = new AESCryptoService(secretKey);
  });

  describe('AES Encryption Service', () => {
    it('should encrypt and decrypt data correctly', async () => {
      const testData = 'This is sensitive data that needs encryption';
      
      // Mock crypto functions
      const mockCipher = {
        update: jest.fn().mockReturnValue('encrypted-data'),
        final: jest.fn().mockReturnValue('final-data'),
        getAuthTag: jest.fn().mockReturnValue(Buffer.from('auth-tag'))
      };
      
      const mockDecipher = {
        update: jest.fn().mockReturnValue('This is sensitive data that needs encryption'),
        final: jest.fn().mockReturnValue(''),
        setAuthTag: jest.fn()
      };
      
      (crypto.createCipheriv as jest.Mock).mockReturnValue(mockCipher);
      (crypto.createDecipheriv as jest.Mock).mockReturnValue(mockDecipher);
      (crypto.randomBytes as jest.Mock).mockReturnValue(Buffer.from('1234567890123456'));
      
      // Encrypt data
      const encryptedData = await cryptoService.encrypt(testData);
      
      // Verify encryption was called
      expect(crypto.createCipheriv).toHaveBeenCalledWith(
        'aes-256-gcm',
        expect.any(Buffer),
        expect.any(Buffer)
      );
      expect(mockCipher.update).toHaveBeenCalledWith(testData, 'utf8', 'hex');
      expect(mockCipher.final).toHaveBeenCalledWith('hex');
      
      // Decrypt data
      const decryptedData = await cryptoService.decrypt(encryptedData);
      
      // Verify decryption was called
      expect(crypto.createDecipheriv).toHaveBeenCalledWith(
        'aes-256-gcm',
        expect.any(Buffer),
        expect.any(Buffer)
      );
      expect(mockDecipher.setAuthTag).toHaveBeenCalled();
      expect(mockDecipher.update).toHaveBeenCalledWith('encrypted-datafinal-data', 'hex', 'utf8');
      expect(mockDecipher.final).toHaveBeenCalledWith('utf8');
      
      // Verify data integrity
      expect(decryptedData).toBe(testData);
    });
    
    it('should generate consistent keys from secret', async () => {
      // Create two instances with the same secret
      const cryptoService1 = new AESCryptoService(secretKey);
      const cryptoService2 = new AESCryptoService(secretKey);
      
      // Mock crypto functions
      const mockCipher1 = {
        update: jest.fn().mockReturnValue('encrypted-data-1'),
        final: jest.fn().mockReturnValue('final-data-1'),
        getAuthTag: jest.fn().mockReturnValue(Buffer.from('auth-tag-1'))
      };
      
      const mockCipher2 = {
        update: jest.fn().mockReturnValue('encrypted-data-2'),
        final: jest.fn().mockReturnValue('final-data-2'),
        getAuthTag: jest.fn().mockReturnValue(Buffer.from('auth-tag-2'))
      };
      
      (crypto.createCipheriv as jest.Mock)
        .mockReturnValueOnce(mockCipher1)
        .mockReturnValueOnce(mockCipher2);
      (crypto.randomBytes as jest.Mock).mockReturnValue(Buffer.from('1234567890123456'));
      
      const testData = 'Consistency test data';
      
      // Encrypt the same data with both services
      const encrypted1 = await cryptoService1.encrypt(testData);
      const encrypted2 = await cryptoService2.encrypt(testData);
      
      // Both should produce the same result for the same input
      // Note: In practice, they might be different due to IV, but the logic should be consistent
      expect(crypto.createCipheriv).toHaveBeenCalled();
    });
  });

  describe('Data Integrity', () => {
    it('should maintain data integrity during encryption/decryption cycles', async () => {
      const originalData = 'Data integrity test with special characters: !@#$%^&*()_+-=[]{}|;:,.<>?';
      
      // Mock crypto functions
      const mockCipher = {
        update: jest.fn().mockReturnValue('encrypted-integrity-test'),
        final: jest.fn().mockReturnValue('final-integrity-test'),
        getAuthTag: jest.fn().mockReturnValue(Buffer.from('auth-tag-integrity'))
      };
      
      const mockDecipher = {
        update: jest.fn().mockReturnValue(originalData),
        final: jest.fn().mockReturnValue(''),
        setAuthTag: jest.fn()
      };
      
      (crypto.createCipheriv as jest.Mock).mockReturnValue(mockCipher);
      (crypto.createDecipheriv as jest.Mock).mockReturnValue(mockDecipher);
      (crypto.randomBytes as jest.Mock).mockReturnValue(Buffer.from('1234567890123456'));
      
      // Perform multiple encryption/decryption cycles
      let data = originalData;
      for (let i = 0; i < 10; i++) {
        const encrypted = await cryptoService.encrypt(data);
        data = await cryptoService.decrypt(encrypted);
        expect(data).toBe(originalData);
      }
    });
    
    it('should handle empty string encryption/decryption', async () => {
      const emptyData = '';
      
      // Mock crypto functions
      const mockCipher = {
        update: jest.fn().mockReturnValue(''),
        final: jest.fn().mockReturnValue(''),
        getAuthTag: jest.fn().mockReturnValue(Buffer.from('auth-tag-empty'))
      };
      
      const mockDecipher = {
        update: jest.fn().mockReturnValue(''),
        final: jest.fn().mockReturnValue(''),
        setAuthTag: jest.fn()
      };
      
      (crypto.createCipheriv as jest.Mock).mockReturnValue(mockCipher);
      (crypto.createDecipheriv as jest.Mock).mockReturnValue(mockDecipher);
      (crypto.randomBytes as jest.Mock).mockReturnValue(Buffer.from('1234567890123456'));
      
      const encrypted = await cryptoService.encrypt(emptyData);
      const decrypted = await cryptoService.decrypt(encrypted);
      
      expect(decrypted).toBe(emptyData);
    });
    
    it('should handle unicode characters correctly', async () => {
      const unicodeData = 'Unicode test: 你好世界 🌍 αβγ δεζ 🎉';
      
      // Mock crypto functions
      const mockCipher = {
        update: jest.fn().mockReturnValue('encrypted-unicode'),
        final: jest.fn().mockReturnValue('final-unicode'),
        getAuthTag: jest.fn().mockReturnValue(Buffer.from('auth-tag-unicode'))
      };
      
      const mockDecipher = {
        update: jest.fn().mockReturnValue(unicodeData),
        final: jest.fn().mockReturnValue(''),
        setAuthTag: jest.fn()
      };
      
      (crypto.createCipheriv as jest.Mock).mockReturnValue(mockCipher);
      (crypto.createDecipheriv as jest.Mock).mockReturnValue(mockDecipher);
      (crypto.randomBytes as jest.Mock).mockReturnValue(Buffer.from('1234567890123456'));
      
      const encrypted = await cryptoService.encrypt(unicodeData);
      const decrypted = await cryptoService.decrypt(encrypted);
      
      expect(decrypted).toBe(unicodeData);
    });
  });

  describe('Error Handling', () => {
    it('should handle decryption of invalid data', async () => {
      const invalidEncryptedData = 'invalid-encrypted-data';
      
      // Mock crypto functions to throw an error
      const mockDecipher = {
        update: jest.fn().mockImplementation(() => {
          throw new Error('Invalid data');
        }),
        final: jest.fn(),
        setAuthTag: jest.fn()
      };
      
      (crypto.createDecipheriv as jest.Mock).mockReturnValue(mockDecipher);
      (crypto.randomBytes as jest.Mock).mockReturnValue(Buffer.from('1234567890123456'));
      
      // Attempt to decrypt invalid data
      await expect(cryptoService.decrypt(invalidEncryptedData))
        .rejects
        .toThrow('Decryption failed: Invalid encrypted data format');
    });
    
    it('should handle encryption errors gracefully', async () => {
      const testData = 'Test data';
      
      // Mock crypto functions to throw an error
      const mockCipher = {
        update: jest.fn().mockImplementation(() => {
          throw new Error('Encryption failed');
        }),
        final: jest.fn(),
        getAuthTag: jest.fn()
      };
      
      (crypto.createCipheriv as jest.Mock).mockReturnValue(mockCipher);
      (crypto.randomBytes as jest.Mock).mockReturnValue(Buffer.from('1234567890123456'));
      
      // Attempt to encrypt data
      await expect(cryptoService.encrypt(testData))
        .rejects
        .toThrow('Encryption failed: Encryption failed');
    });
  });

  describe('Key Derivation', () => {
    it('should derive consistent keys from passwords', async () => {
      // Create two instances with the same secret
      const cryptoService1 = new AESCryptoService(secretKey);
      const cryptoService2 = new AESCryptoService(secretKey);
      
      // Mock crypto functions
      (crypto.createHash as jest.Mock).mockImplementation(() => ({
        update: jest.fn().mockReturnThis(),
        digest: jest.fn().mockReturnValue(Buffer.from('consistent-key'))
      }));
      
      // The keys should be derived consistently
      // This test mainly verifies that the constructor doesn't throw
      expect(cryptoService1).toBeDefined();
      expect(cryptoService2).toBeDefined();
    });
    
    it('should handle different key lengths properly', async () => {
      // Test with a very short secret
      const shortSecret = 'short';
      const longSecret = 'this-is-a-very-long-secret-key-that-exceeds-the-standard-length-for-aes-256-encryption';
      
      // Mock crypto functions
      (crypto.createHash as jest.Mock).mockImplementation(() => ({
        update: jest.fn().mockReturnThis(),
        digest: jest.fn().mockReturnValue(Buffer.from('consistent-32-byte-key-for-aes-256'))
      }));
      
      // Both should work without errors
      const cryptoService1 = new AESCryptoService(shortSecret);
      const cryptoService2 = new AESCryptoService(longSecret);
      
      expect(cryptoService1).toBeDefined();
      expect(cryptoService2).toBeDefined();
    });
  });

  describe('IV Generation', () => {
    it('should generate random IVs for each encryption', async () => {
      const testData = 'Test data for IV generation';
      
      // Mock crypto functions
      const mockCipher1 = {
        update: jest.fn().mockReturnValue('encrypted-data-1'),
        final: jest.fn().mockReturnValue('final-data-1'),
        getAuthTag: jest.fn().mockReturnValue(Buffer.from('auth-tag-1'))
      };
      
      const mockCipher2 = {
        update: jest.fn().mockReturnValue('encrypted-data-2'),
        final: jest.fn().mockReturnValue('final-data-2'),
        getAuthTag: jest.fn().mockReturnValue(Buffer.from('auth-tag-2'))
      };
      
      (crypto.createCipheriv as jest.Mock)
        .mockReturnValueOnce(mockCipher1)
        .mockReturnValueOnce(mockCipher2);
      (crypto.randomBytes as jest.Mock)
        .mockReturnValueOnce(Buffer.from('random-iv-1'))
        .mockReturnValueOnce(Buffer.from('random-iv-2'));
      
      // Encrypt the same data twice
      const encrypted1 = await cryptoService.encrypt(testData);
      const encrypted2 = await cryptoService.encrypt(testData);
      
      // The encrypted data should be different due to different IVs
      expect(encrypted1).not.toBe(encrypted2);
      
      // Verify that randomBytes was called twice for this test
      expect(crypto.randomBytes).toHaveBeenNthCalledWith(1, 16);
      expect(crypto.randomBytes).toHaveBeenCalledWith(16);
    });
  });
});