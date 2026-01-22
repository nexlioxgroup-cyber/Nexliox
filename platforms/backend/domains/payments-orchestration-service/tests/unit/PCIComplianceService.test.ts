import { PCIComplianceService } from '../../src/application/services/PCIComplianceService';
import { LedgerService } from '../../src/application/services/LedgerService';
import { AuditLogRepository } from '../../src/domain/repositories/AuditLogRepository';

describe('PCIComplianceService', () => {
  let pciComplianceService: PCIComplianceService;
  let mockLedgerService: jest.Mocked<LedgerService>;
  let mockAuditLogRepository: jest.Mocked<AuditLogRepository>;

  beforeEach(() => {
    mockLedgerService = {
      // Mock ledger service methods as needed
    } as any;

    mockAuditLogRepository = {
      deleteOlderThan: jest.fn(),
    } as any;

    pciComplianceService = new PCIComplianceService(
      {
        encryptionKey: 'test-key',
        tokenizationEnabled: true,
        auditLoggingEnabled: true,
        maxRetries: 3
      },
      mockLedgerService,
      mockAuditLogRepository
    );
  });

  describe('cleanupAuditLogs', () => {
    it('should clean up audit logs older than specified days', async () => {
      const retentionDays = 90;
      const expectedCutoffDate = new Date();
      expectedCutoffDate.setDate(expectedCutoffDate.getDate() - retentionDays);
      
      mockAuditLogRepository.deleteOlderThan.mockResolvedValue(5);

      const deletedCount = await pciComplianceService.cleanupAuditLogs(retentionDays);

      expect(deletedCount).toBe(5);
      expect(mockAuditLogRepository.deleteOlderThan).toHaveBeenCalledWith(
        expect.any(Date) // The cutoff date
      );
      
      // Verify the date is approximately correct (within 1 second)
      const actualCutoffDate = mockAuditLogRepository.deleteOlderThan.mock.calls[0][0];
      const timeDiff = Math.abs(actualCutoffDate.getTime() - expectedCutoffDate.getTime());
      expect(timeDiff).toBeLessThan(1000); // Within 1 second
    });

    it('should handle errors during cleanup', async () => {
      const retentionDays = 90;
      const error = new Error('Database connection failed');
      
      mockAuditLogRepository.deleteOlderThan.mockRejectedValue(error);

      await expect(pciComplianceService.cleanupAuditLogs(retentionDays)).rejects.toThrow(error);
      
      expect(mockAuditLogRepository.deleteOlderThan).toHaveBeenCalledWith(expect.any(Date));
    });

    it('should warn when audit log repository is not available', async () => {
      const serviceWithoutRepository = new PCIComplianceService(
        {
          encryptionKey: 'test-key',
          tokenizationEnabled: true,
          auditLoggingEnabled: true,
          maxRetries: 3
        },
        mockLedgerService
      );

      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();

      const deletedCount = await serviceWithoutRepository.cleanupAuditLogs(90);

      expect(deletedCount).toBe(0);
      expect(consoleWarnSpy).toHaveBeenCalledWith('Audit log repository not available for cleanup');

      consoleWarnSpy.mockRestore();
    });
  });

  describe('sanitizePaymentData', () => {
    it('should mask sensitive payment data', () => {
      const paymentData = {
        methodToken: 'pm_1234567890abcdef',
        cardNumber: '4111111111111111',
        cvv: '123',
        amount: 1000,
        currency: 'usd'
      };

      const sanitizedData = pciComplianceService.sanitizePaymentData(paymentData);

      expect(sanitizedData.methodToken).toBe('pm_1***********cdef');
      expect(sanitizedData.cardNumber).toBe('************1111');
      expect(sanitizedData.cvv).toBe('***');
      expect(sanitizedData.amount).toBe(1000);
      expect(sanitizedData.currency).toBe('usd');
    });

    it('should handle short tokens and card numbers', () => {
      const paymentData = {
        methodToken: 'pm_123',
        cardNumber: '1234',
        cvv: '123'
      };

      const sanitizedData = pciComplianceService.sanitizePaymentData(paymentData);

      expect(sanitizedData.methodToken).toBe('******');
      expect(sanitizedData.cardNumber).toBe('****');
      expect(sanitizedData.cvv).toBe('***');
    });
  });

  describe('tokenizePaymentData', () => {
    it('should tokenize payment data when tokenization is enabled', () => {
      const paymentData = {
        methodToken: 'pm_1234567890abcdef',
        amount: 1000,
        currency: 'usd'
      };

      const tokenizedData = pciComplianceService.tokenizePaymentData(paymentData);

      expect(tokenizedData.methodToken).toMatch(/^tok_[a-f0-9]{32}$/);
      expect(tokenizedData.amount).toBe(1000);
      expect(tokenizedData.currency).toBe('usd');
    });

    it('should not tokenize when tokenization is disabled', () => {
      const serviceWithoutTokenization = new PCIComplianceService(
        {
          encryptionKey: 'test-key',
          tokenizationEnabled: false,
          auditLoggingEnabled: true,
          maxRetries: 3
        },
        mockLedgerService,
        mockAuditLogRepository
      );

      const paymentData = {
        methodToken: 'pm_1234567890abcdef',
        amount: 1000,
        currency: 'usd'
      };

      const tokenizedData = serviceWithoutTokenization.tokenizePaymentData(paymentData);

      expect(tokenizedData.methodToken).toBe('pm_1234567890abcdef');
      expect(tokenizedData.amount).toBe(1000);
      expect(tokenizedData.currency).toBe('usd');
    });
  });

  describe('encryptData', () => {
    it('should encrypt data using HMAC', () => {
      const data = 'sensitive-data';
      const encrypted = pciComplianceService.encryptData(data);

      expect(encrypted).toMatch(/^[a-f0-9]{64}$/); // SHA-256 hex digest
    });

    it('should throw error when encryption fails', () => {
      // Mock the crypto module to throw an error when createHmac is called
      const originalCreateHmac = require('crypto').createHmac;
      require('crypto').createHmac = jest.fn().mockImplementation(() => {
        throw new Error('Invalid key');
      });
      
      const serviceWithInvalidKey = new PCIComplianceService(
        {
          encryptionKey: 'any-key',
          tokenizationEnabled: true,
          auditLoggingEnabled: true,
          maxRetries: 3
        },
        mockLedgerService,
        mockAuditLogRepository
      );

      expect(() => serviceWithInvalidKey.encryptData('data')).toThrow('Failed to encrypt sensitive data');
      
      // Restore the original createHmac function
      require('crypto').createHmac = originalCreateHmac;
    });
  });
});