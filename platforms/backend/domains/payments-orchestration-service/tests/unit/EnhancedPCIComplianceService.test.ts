import { EnhancedPCIComplianceService, EnhancedPCIComplianceConfig } from '../../src/application/services/EnhancedPCIComplianceService';
import { LedgerService } from '../../src/application/services/LedgerService';

// Mock LedgerService
const mockLedgerService = {
  createLedgerEntry: jest.fn(),
  getBalance: jest.fn(),
  getLedgerEntries: jest.fn(),
  reconcile: jest.fn()
};

// Mock AuditLogRepository
const mockAuditLogRepository = {
  save: jest.fn(),
  findById: jest.fn(),
  findByUserId: jest.fn(),
  findByAction: jest.fn(),
  findByResourceType: jest.fn(),
  deleteById: jest.fn(),
  deleteOlderThan: jest.fn()
};

// Mock CryptoService
const mockCryptoService = {
  encrypt: jest.fn(),
  decrypt: jest.fn()
};

describe('EnhancedPCIComplianceService', () => {
  let pciComplianceService: EnhancedPCIComplianceService;
  let config: EnhancedPCIComplianceConfig;

  beforeEach(() => {
    config = {
      encryptionKey: 'test-encryption-key',
      tokenizationEnabled: true,
      auditLoggingEnabled: true,
      accessLoggingEnabled: true,
      maxRetries: 3,
      dataRetentionDays: 90,
      encryptionAtRestEnabled: true
    };

    pciComplianceService = new EnhancedPCIComplianceService(
      config,
      mockLedgerService as unknown as LedgerService,
      mockAuditLogRepository,
      mockCryptoService
    );

    // Clear all mocks
    jest.clearAllMocks();
    
    // Mock console methods
    jest.spyOn(console, 'log').mockImplementation(() => {});
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  describe('sanitizePaymentData', () => {
    it('should mask sensitive payment data', () => {
      const paymentData = {
        methodToken: 'pm_1234567890abcdef',
        cardNumber: '4111111111111111',
        cvv: '123',
        accountNumber: '1234567890123456',
        amount: 1000,
        currency: 'usd'
      };

      const sanitizedData = pciComplianceService.sanitizePaymentData(paymentData);

      expect(sanitizedData.methodToken).toBe('pm_1***********cdef');
      expect(sanitizedData.cardNumber).toBe('************1111');
      expect(sanitizedData.cvv).toBe('***');
      expect(sanitizedData.accountNumber).toBe('************3456');
      expect(sanitizedData.amount).toBe(1000);
      expect(sanitizedData.currency).toBe('usd');
    });

    it('should handle data without sensitive fields', () => {
      const paymentData = {
        amount: 1000,
        currency: 'usd',
        description: 'Test payment'
      };

      const sanitizedData = pciComplianceService.sanitizePaymentData(paymentData);

      expect(sanitizedData).toEqual(paymentData);
    });
  });

  describe('validatePaymentData', () => {
    it('should validate correct payment data', () => {
      const paymentData = {
        amount: 1000,
        currency: 'usd',
        methodToken: 'pm_1234567890abcdef'
      };

      expect(() => pciComplianceService.validatePaymentData(paymentData)).not.toThrow();
    });

    it('should throw error for invalid amount', () => {
      const paymentData = {
        amount: -100,
        currency: 'usd'
      };

      expect(() => pciComplianceService.validatePaymentData(paymentData)).toThrow('Amount must be a positive number');
    });

    it('should throw error for invalid currency', () => {
      const paymentData = {
        amount: 1000,
        currency: 'invalid'
      };

      expect(() => pciComplianceService.validatePaymentData(paymentData)).toThrow('Currency must be a 3-letter ISO code');
    });

    it('should throw error for invalid method token', () => {
      const paymentData = {
        amount: 1000,
        currency: 'usd',
        methodToken: 123
      };

      expect(() => pciComplianceService.validatePaymentData(paymentData)).toThrow('Method token must be a string');
    });
  });

  describe('createAuditLog', () => {
    it('should create audit log entry', async () => {
      const action = 'CREATE_PAYMENT';
      const userId = 'user-123';
      const data = { amount: 1000, currency: 'usd' };
      const ipAddress = '192.168.1.1';
      const userAgent = 'Mozilla/5.0';
      const sessionId = 'session-123';

      await pciComplianceService.createAuditLog(action, userId, data, ipAddress, userAgent, sessionId);

      // Verify console log was called
      expect(console.log).toHaveBeenCalledWith('PCI Audit Log:', expect.objectContaining({
        action,
        userId,
        ipAddress,
        userAgent,
        sessionId
      }));
    });

    it('should not create audit log when disabled', async () => {
      const disabledService = new EnhancedPCIComplianceService(
        { ...config, auditLoggingEnabled: false },
        mockLedgerService as unknown as LedgerService,
        mockAuditLogRepository,
        mockCryptoService
      );

      await disabledService.createAuditLog('CREATE_PAYMENT', 'user-123', { amount: 1000 });

      // Verify no log was created
      expect(console.log).not.toHaveBeenCalledWith('PCI Audit Log:', expect.anything());
    });
  });

  describe('logAccess', () => {
    it('should log access to cardholder data', async () => {
      const userId = 'user-123';
      const action = 'READ_PAYMENT_DATA';
      const resource = 'payment_intents';
      const ipAddress = '192.168.1.1';
      const userAgent = 'Mozilla/5.0';
      const sessionId = 'session-123';

      await pciComplianceService.logAccess(userId, action, resource, ipAddress, userAgent, sessionId);

      // Verify access was logged
      const accessLogs = pciComplianceService.getAccessLogsForUser(userId);
      expect(accessLogs).toHaveLength(1);
      expect(accessLogs[0]).toEqual(expect.objectContaining({
        userId,
        action,
        resource,
        ipAddress,
        userAgent,
        sessionId
      }));
    });

    it('should not log access when disabled', async () => {
      const disabledService = new EnhancedPCIComplianceService(
        { ...config, accessLoggingEnabled: false },
        mockLedgerService as unknown as LedgerService,
        mockAuditLogRepository,
        mockCryptoService
      );

      await disabledService.logAccess('user-123', 'READ_PAYMENT_DATA', 'payment_intents');

      // Verify no access was logged
      const accessLogs = disabledService.getAccessLogsForUser('user-123');
      expect(accessLogs).toHaveLength(0);
    });
  });

  describe('tokenizePaymentData', () => {
    it('should tokenize payment data when enabled', () => {
      const paymentData = {
        methodToken: 'pm_1234567890abcdef',
        cardNumber: '4111111111111111',
        amount: 1000,
        currency: 'usd'
      };

      const tokenizedData = pciComplianceService.tokenizePaymentData(paymentData);

      expect(tokenizedData.methodToken).toMatch(/^tok_[a-f0-9]{32}$/);
      expect(tokenizedData.cardNumberToken).toMatch(/^tok_[a-f0-9]{32}$/);
      expect(tokenizedData.cardNumber).toBeUndefined();
      expect(tokenizedData.amount).toBe(1000);
      expect(tokenizedData.currency).toBe('usd');
    });

    it('should not tokenize when disabled', () => {
      const disabledService = new EnhancedPCIComplianceService(
        { ...config, tokenizationEnabled: false },
        mockLedgerService as unknown as LedgerService,
        mockAuditLogRepository,
        mockCryptoService
      );

      const paymentData = {
        methodToken: 'pm_1234567890abcdef',
        cardNumber: '4111111111111111',
        amount: 1000,
        currency: 'usd'
      };

      const tokenizedData = disabledService.tokenizePaymentData(paymentData);

      expect(tokenizedData.methodToken).toBe('pm_1234567890abcdef');
      expect(tokenizedData.cardNumber).toBe('4111111111111111');
      expect(tokenizedData.amount).toBe(1000);
      expect(tokenizedData.currency).toBe('usd');
    });
  });

  describe('encryptDataAtRest', () => {
    it('should encrypt data using crypto service', async () => {
      const testData = 'sensitive payment data';
      const encryptedData = 'encrypted-data-result';
      
      mockCryptoService.encrypt.mockResolvedValue(encryptedData);

      const result = await pciComplianceService.encryptDataAtRest(testData);

      expect(result).toBe(encryptedData);
      expect(mockCryptoService.encrypt).toHaveBeenCalledWith(testData);
    });

    it('should fallback to HMAC encryption when crypto service not available', async () => {
      const serviceWithoutCrypto = new EnhancedPCIComplianceService(
        { ...config, encryptionAtRestEnabled: true },
        mockLedgerService as unknown as LedgerService,
        mockAuditLogRepository
        // No crypto service provided
      );

      const testData = 'sensitive payment data';
      const result = await serviceWithoutCrypto.encryptDataAtRest(testData);

      expect(result).toMatch(/^[a-f0-9]{64}$/); // SHA-256 hex digest
    });
  });

  describe('decryptData', () => {
    it('should decrypt data using crypto service', async () => {
      const encryptedData = 'encrypted-data-result';
      const decryptedData = 'sensitive payment data';
      
      mockCryptoService.decrypt.mockResolvedValue(decryptedData);

      const result = await pciComplianceService.decryptData(encryptedData);

      expect(result).toBe(decryptedData);
      expect(mockCryptoService.decrypt).toHaveBeenCalledWith(encryptedData);
    });

    it('should throw error when crypto service not available', async () => {
      const serviceWithoutCrypto = new EnhancedPCIComplianceService(
        { ...config, encryptionAtRestEnabled: true },
        mockLedgerService as unknown as LedgerService,
        mockAuditLogRepository
        // No crypto service provided
      );

      await expect(serviceWithoutCrypto.decryptData('encrypted-data')).rejects.toThrow('Decryption not supported without crypto service');
    });
  });

  describe('encryptData', () => {
    it('should encrypt data using HMAC', () => {
      const testData = 'sensitive payment data';
      const encrypted = pciComplianceService.encryptData(testData);

      expect(encrypted).toMatch(/^[a-f0-9]{64}$/); // SHA-256 hex digest
    });
  });

  describe('generateHash', () => {
    it('should generate SHA-256 hash', () => {
      const testData = 'test data';
      const hash = pciComplianceService.generateHash(testData);

      expect(hash).toMatch(/^[a-f0-9]{64}$/); // SHA-256 hex digest
      expect(hash).toHaveLength(64);
    });

    it('should generate different hashes for different inputs', () => {
      const data1 = 'test data 1';
      const data2 = 'test data 2';
      
      const hash1 = pciComplianceService.generateHash(data1);
      const hash2 = pciComplianceService.generateHash(data2);

      expect(hash1).not.toBe(hash2);
    });
  });

  describe('cleanupAuditLogs', () => {
    it('should clean up old audit logs', async () => {
      const deletedCount = 5;
      mockAuditLogRepository.deleteOlderThan.mockResolvedValue(deletedCount);

      const result = await pciComplianceService.cleanupAuditLogs(90);

      expect(result).toBe(deletedCount);
      expect(mockAuditLogRepository.deleteOlderThan).toHaveBeenCalledWith(expect.any(Date));
    });

    it('should use default retention days from config', async () => {
      const deletedCount = 3;
      mockAuditLogRepository.deleteOlderThan.mockResolvedValue(deletedCount);

      const result = await pciComplianceService.cleanupAuditLogs();

      expect(result).toBe(deletedCount);
      expect(mockAuditLogRepository.deleteOlderThan).toHaveBeenCalledWith(expect.any(Date));
    });

    it('should warn when audit log repository not available', async () => {
      const serviceWithoutRepo = new EnhancedPCIComplianceService(
        config,
        mockLedgerService as unknown as LedgerService
        // No audit log repository provided
      );

      const result = await serviceWithoutRepo.cleanupAuditLogs(90);

      expect(result).toBe(0);
      expect(console.warn).toHaveBeenCalledWith('Audit log repository not available for cleanup');
    });
  });

  describe('getAccessLogsForUser', () => {
    it('should return access logs for a user', async () => {
      const userId = 'user-123';
      
      // Add some access logs
      await pciComplianceService.logAccess(userId, 'READ_PAYMENT', 'payment_intents');
      await pciComplianceService.logAccess('user-456', 'READ_PAYOUT', 'payouts'); // Different user
      await pciComplianceService.logAccess(userId, 'UPDATE_PAYMENT', 'payment_intents');

      const accessLogs = pciComplianceService.getAccessLogsForUser(userId);

      expect(accessLogs).toHaveLength(2);
      expect(accessLogs[0].userId).toBe(userId);
      expect(accessLogs[1].userId).toBe(userId);
    });

    it('should filter logs by date range', async () => {
      const userId = 'user-123';
      
      // Add some access logs
      await pciComplianceService.logAccess(userId, 'READ_PAYMENT', 'payment_intents');

      const accessLogs = pciComplianceService.getAccessLogsForUser(userId, 1); // Last 1 day

      expect(accessLogs).toHaveLength(1);
    });
  });
});