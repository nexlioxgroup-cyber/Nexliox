import { EnhancedDsrComplianceService, DsrScope } from '../../src/application/compliance/EnhancedDsrComplianceService';
import { PaymentIntentEntity } from '../../src/domain/models/PaymentIntent';
import { LedgerEntry } from '../../src/domain/models/LedgerEntry';
import { PayoutEntity } from '../../src/domain/models/Payout';
import { Refund } from '../../src/domain/models/Refund';
import { Dispute } from '../../src/domain/models/Dispute';
import { Chargeback } from '../../src/domain/models/Chargeback';
import { Escrow } from '../../src/domain/models/Escrow';
import { AuditLog } from '../../src/domain/models/AuditLog';
import { DsrExportRequestEntity } from '../../src/domain/models/DsrExportRequest';
import { DsrDeletionRequestEntity } from '../../src/domain/models/DsrDeletionRequest';
import { DsrAnonymizationRequestEntity } from '../../src/domain/models/DsrAnonymizationRequest';

// Mock repositories
const mockPaymentIntentRepository = {
  findByPayerId: jest.fn(),
  deleteById: jest.fn()
};

const mockLedgerEntryRepository = {
  findByUserId: jest.fn(),
  deleteById: jest.fn()
};

const mockPayoutRepository = {
  findByUserId: jest.fn(),
  deleteById: jest.fn()
};

const mockRefundRepository = {
  findByPaymentIntentId: jest.fn(),
  deleteById: jest.fn()
};

const mockDisputeRepository = {
  findByPaymentIntentId: jest.fn(),
  deleteById: jest.fn()
};

const mockChargebackRepository = {
  findByUserId: jest.fn(),
  deleteById: jest.fn()
};

const mockEscrowRepository = {
  findByUserId: jest.fn(),
  findByPayerId: jest.fn(),
  deleteById: jest.fn()
};

const mockAuditLogRepository = {
  findByUserId: jest.fn(),
  deleteById: jest.fn()
};

const mockDsrExportRequestRepository = {
  save: jest.fn(),
  findById: jest.fn(),
  findByUserId: jest.fn(),
  findByStatus: jest.fn(),
  deleteById: jest.fn(),
  deleteExpired: jest.fn()
};

const mockDsrDeletionRequestRepository = {
  save: jest.fn(),
  findById: jest.fn(),
  findByUserId: jest.fn(),
  findByStatus: jest.fn(),
  deleteById: jest.fn()
};

const mockDsrAnonymizationRequestRepository = {
  save: jest.fn(),
  findById: jest.fn(),
  findByUserId: jest.fn(),
  findByStatus: jest.fn(),
  deleteById: jest.fn()
};

describe('EnhancedDsrComplianceService', () => {
  let dsrService: EnhancedDsrComplianceService;
  const userId = 'user-123';

  beforeEach(() => {
    dsrService = new EnhancedDsrComplianceService(
      mockPaymentIntentRepository as any,
      mockLedgerEntryRepository as any,
      mockPayoutRepository as any,
      mockRefundRepository as any,
      mockDisputeRepository as any,
      mockChargebackRepository as any,
      mockEscrowRepository as any,
      mockAuditLogRepository as any,
      mockDsrExportRequestRepository as any,
      mockDsrDeletionRequestRepository as any,
      mockDsrAnonymizationRequestRepository as any
    );

    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('exportUserData', () => {
    it('should export all user data by default', async () => {
      const paymentIntents = [new PaymentIntentEntity('pi-1', 'tok_123', userId, 1000, 'usd', 'captured', new Date(), new Date())];
      const ledgerEntries = [{ id: 'le-1', userId, type: 'credit', amount: 1000, balanceAfter: 1000, idempotencyToken: 'token-1', createdAt: new Date() } as LedgerEntry];
      const payouts = [new PayoutEntity('po-1', userId, 'ref-1', 'completed', new Date(), new Date(), 1000, 'usd', 'low', new Date(), new Date())];
      const refunds = [{ id: 'ref-1', paymentIntentId: 'pi-1', amount: 100, status: 'processed', reason: 'requested', createdAt: new Date(), updatedAt: new Date() } as Refund];
      const disputes = [{ id: 'dis-1', paymentIntentId: 'pi-1', reason: 'fraudulent', status: 'won', createdAt: new Date() } as Dispute];
      const chargebacks = [{ id: 'ch-1', userId, paymentIntentId: 'pi-1', disputeId: 'dis-1', amount: 100, currency: 'usd', reason: 'fraudulent', status: 'resolved', createdAt: new Date(), updatedAt: new Date() } as Chargeback];
      const escrows = [{ id: 'esc-1', paymentIntentId: 'pi-1', payerId: userId, payeeId: 'payee-1', amount: 1000, currency: 'usd', status: 'released', releaseConditions: [], createdAt: new Date(), updatedAt: new Date() } as Escrow];
      const auditLogs = [{ id: 'al-1', userId, action: 'payment_created', resourceType: 'payment_intent', resourceId: 'pi-1', details: {}, createdAt: new Date() } as AuditLog];

      mockPaymentIntentRepository.findByPayerId.mockResolvedValue(paymentIntents);
      mockLedgerEntryRepository.findByUserId.mockResolvedValue(ledgerEntries);
      mockPayoutRepository.findByUserId.mockResolvedValue(payouts);
      mockRefundRepository.findByPaymentIntentId.mockResolvedValue(refunds);
      mockDisputeRepository.findByPaymentIntentId.mockResolvedValue(disputes);
      mockChargebackRepository.findByUserId.mockResolvedValue(chargebacks);
      mockEscrowRepository.findByPayerId.mockResolvedValue(escrows);
      mockAuditLogRepository.findByUserId.mockResolvedValue(auditLogs);

      const result = await dsrService.exportUserData(userId);

      expect(result).toEqual({
        paymentIntents,
        ledgerEntries,
        payouts,
        refunds,
        disputes,
        chargebacks,
        escrows,
        auditLogs
      });

      expect(mockPaymentIntentRepository.findByPayerId).toHaveBeenCalledWith(userId);
      expect(mockLedgerEntryRepository.findByUserId).toHaveBeenCalledWith(userId);
      expect(mockPayoutRepository.findByUserId).toHaveBeenCalledWith(userId);
      expect(mockChargebackRepository.findByUserId).toHaveBeenCalledWith(userId);
      expect(mockEscrowRepository.findByPayerId).toHaveBeenCalledWith(userId);
      expect(mockAuditLogRepository.findByUserId).toHaveBeenCalledWith(userId);
      expect(mockDsrExportRequestRepository.save).toHaveBeenCalledTimes(2); // One for processing, one for completed
    });

    it('should export user data with scope filtering', async () => {
      const paymentIntents = [new PaymentIntentEntity('pi-1', 'tok_123', userId, 1000, 'usd', 'captured', new Date(), new Date())];
      const ledgerEntries = [{ id: 'le-1', userId, type: 'credit', amount: 1000, balanceAfter: 1000, idempotencyToken: 'token-1', createdAt: new Date() } as unknown as LedgerEntry];

      mockPaymentIntentRepository.findByPayerId.mockResolvedValue(paymentIntents);
      mockLedgerEntryRepository.findByUserId.mockResolvedValue(ledgerEntries);
      mockPayoutRepository.findByUserId.mockResolvedValue([]);
      mockRefundRepository.findByPaymentIntentId.mockResolvedValue([]);
      mockDisputeRepository.findByPaymentIntentId.mockResolvedValue([]);
      mockChargebackRepository.findByUserId.mockResolvedValue([]);
      mockEscrowRepository.findByPayerId.mockResolvedValue([]);
      mockAuditLogRepository.findByUserId.mockResolvedValue([]);

      const scope: DsrScope = {
        includePaymentIntents: true,
        includeLedgerEntries: true,
        includePayouts: false,
        includeRefunds: false,
        includeDisputes: false,
        includeChargebacks: false,
        includeEscrows: false,
        includeAuditLogs: false
      };

      const result = await dsrService.exportUserData(userId, scope);

      expect(result.paymentIntents).toEqual(paymentIntents);
      expect(result.ledgerEntries).toEqual(ledgerEntries);
      expect(result.payouts).toEqual([]);
      expect(result.refunds).toEqual([]);
      expect(result.disputes).toEqual([]);
      expect(result.chargebacks).toEqual([]);
      expect(result.escrows).toEqual([]);
      expect(result.auditLogs).toEqual([]);

      expect(mockPaymentIntentRepository.findByPayerId).toHaveBeenCalledWith(userId);
      expect(mockLedgerEntryRepository.findByUserId).toHaveBeenCalledWith(userId);
      expect(mockPayoutRepository.findByUserId).not.toHaveBeenCalled();
    });
  });

  describe('deleteUserData', () => {
    it('should delete all user data by default', async () => {
      const paymentIntents = [new PaymentIntentEntity('pi-1', 'tok_123', userId, 1000, 'usd', 'captured', new Date(), new Date())];
      const ledgerEntries = [{ id: 'le-1', userId, type: 'credit', amount: 1000, balanceAfter: 1000, idempotencyToken: 'token-1', createdAt: new Date() } as unknown as LedgerEntry];
      const payouts = [new PayoutEntity('po-1', userId, 'ref-1', 'completed', new Date(), new Date(), 1000, 'usd', 'low', new Date(), new Date())];
      const refunds = [{ id: 'ref-1', paymentIntentId: 'pi-1', amount: 100, status: 'processed', reason: 'requested', createdAt: new Date(), updatedAt: new Date() } as unknown as Refund];
      const disputes = [{ id: 'dis-1', paymentIntentId: 'pi-1', reason: 'fraudulent', status: 'won', createdAt: new Date() } as Dispute];
      const chargebacks = [{ id: 'ch-1', userId, paymentIntentId: 'pi-1', disputeId: 'dis-1', amount: 100, currency: 'usd', reason: 'fraudulent', status: 'resolved', createdAt: new Date(), updatedAt: new Date() } as Chargeback];
      const escrows = [{ id: 'esc-1', paymentIntentId: 'pi-1', payerId: userId, payeeId: 'payee-1', amount: 1000, currency: 'usd', status: 'released', releaseConditions: [], createdAt: new Date(), updatedAt: new Date() } as unknown as Escrow];
      const auditLogs = [{ id: 'al-1', userId, action: 'payment_created', resourceType: 'payment_intent', resourceId: 'pi-1', details: {}, createdAt: new Date() } as AuditLog];

      mockPaymentIntentRepository.findByPayerId.mockResolvedValue(paymentIntents);
      mockLedgerEntryRepository.findByUserId.mockResolvedValue(ledgerEntries);
      mockPayoutRepository.findByUserId.mockResolvedValue(payouts);
      mockRefundRepository.findByPaymentIntentId.mockResolvedValue(refunds);
      mockDisputeRepository.findByPaymentIntentId.mockResolvedValue(disputes);
      mockChargebackRepository.findByUserId.mockResolvedValue(chargebacks);
      mockEscrowRepository.findByPayerId.mockResolvedValue(escrows);
      mockAuditLogRepository.findByUserId.mockResolvedValue(auditLogs);

      const result = await dsrService.deleteUserData(userId);

      expect(result).toBe(8); // Total number of records deleted

      expect(mockPaymentIntentRepository.deleteById).toHaveBeenCalledWith('pi-1');
      expect(mockLedgerEntryRepository.deleteById).toHaveBeenCalledWith('le-1');
      expect(mockPayoutRepository.deleteById).toHaveBeenCalledWith('po-1');
      expect(mockRefundRepository.deleteById).toHaveBeenCalledWith('ref-1');
      expect(mockDisputeRepository.deleteById).toHaveBeenCalledWith('dis-1');
      expect(mockChargebackRepository.deleteById).toHaveBeenCalledWith('ch-1');
      expect(mockEscrowRepository.deleteById).toHaveBeenCalledWith('esc-1');
      expect(mockAuditLogRepository.deleteById).toHaveBeenCalledWith('al-1');
      expect(mockDsrDeletionRequestRepository.save).toHaveBeenCalledTimes(2); // One for processing, one for completed
    });

    it('should delete user data with scope filtering', async () => {
      const paymentIntents = [new PaymentIntentEntity('pi-1', 'tok_123', userId, 1000, 'usd', 'captured', new Date(), new Date())];
      const ledgerEntries = [{ id: 'le-1', userId, type: 'credit', amount: 1000, balanceAfter: 1000, idempotencyToken: 'token-1', createdAt: new Date() } as unknown as LedgerEntry];

      mockPaymentIntentRepository.findByPayerId.mockResolvedValue(paymentIntents);
      mockLedgerEntryRepository.findByUserId.mockResolvedValue(ledgerEntries);
      mockPayoutRepository.findByUserId.mockResolvedValue([]);
      mockRefundRepository.findByPaymentIntentId.mockResolvedValue([]);
      mockDisputeRepository.findByPaymentIntentId.mockResolvedValue([]);
      mockChargebackRepository.findByUserId.mockResolvedValue([]);
      mockEscrowRepository.findByPayerId.mockResolvedValue([]);
      mockAuditLogRepository.findByUserId.mockResolvedValue([]);

      const scope: DsrScope = {
        includePaymentIntents: true,
        includeLedgerEntries: true,
        includePayouts: false,
        includeRefunds: false,
        includeDisputes: false,
        includeChargebacks: false,
        includeEscrows: false,
        includeAuditLogs: false
      };

      const result = await dsrService.deleteUserData(userId, scope);

      expect(result).toBe(2); // Only payment intents and ledger entries

      expect(mockPaymentIntentRepository.deleteById).toHaveBeenCalledWith('pi-1');
      expect(mockLedgerEntryRepository.deleteById).toHaveBeenCalledWith('le-1');
      expect(mockPayoutRepository.deleteById).not.toHaveBeenCalled();
    });
  });

  describe('anonymizeUserData', () => {
    it('should anonymize all user data by default', async () => {
      const paymentIntents = [new PaymentIntentEntity('pi-1', 'tok_123', userId, 1000, 'usd', 'captured', new Date(), new Date())];
      const ledgerEntries = [{ id: 'le-1', userId, type: 'credit', amount: 1000, balanceAfter: 1000, idempotencyToken: 'token-1', createdAt: new Date() } as unknown as LedgerEntry];
      const payouts = [new PayoutEntity('po-1', userId, 'ref-1', 'completed', new Date(), new Date(), 1000, 'usd', 'low', new Date(), new Date())];
      const refunds = [{ id: 'ref-1', paymentIntentId: 'pi-1', amount: 100, status: 'processed', reason: 'requested', createdAt: new Date(), updatedAt: new Date() } as unknown as Refund];
      const disputes = [{ id: 'dis-1', paymentIntentId: 'pi-1', reason: 'fraudulent', status: 'won', createdAt: new Date() } as Dispute];
      const chargebacks = [{ id: 'ch-1', userId, paymentIntentId: 'pi-1', disputeId: 'dis-1', amount: 100, currency: 'usd', reason: 'fraudulent', status: 'resolved', createdAt: new Date(), updatedAt: new Date() } as Chargeback];
      const escrows = [{ id: 'esc-1', paymentIntentId: 'pi-1', payerId: userId, payeeId: 'payee-1', amount: 1000, currency: 'usd', status: 'released', releaseConditions: [], createdAt: new Date(), updatedAt: new Date() } as unknown as Escrow];
      const auditLogs = [{ id: 'al-1', userId, action: 'payment_created', resourceType: 'payment_intent', resourceId: 'pi-1', details: {}, createdAt: new Date() } as AuditLog];

      mockPaymentIntentRepository.findByPayerId.mockResolvedValue(paymentIntents);
      mockLedgerEntryRepository.findByUserId.mockResolvedValue(ledgerEntries);
      mockPayoutRepository.findByUserId.mockResolvedValue(payouts);
      mockRefundRepository.findByPaymentIntentId.mockResolvedValue(refunds);
      mockDisputeRepository.findByPaymentIntentId.mockResolvedValue(disputes);
      mockChargebackRepository.findByUserId.mockResolvedValue(chargebacks);
      mockEscrowRepository.findByPayerId.mockResolvedValue(escrows);
      mockAuditLogRepository.findByUserId.mockResolvedValue(auditLogs);

      const result = await dsrService.anonymizeUserData(userId);

      expect(result).toBe(8); // Total number of records anonymized

      expect(mockDsrAnonymizationRequestRepository.save).toHaveBeenCalledTimes(2); // One for processing, one for completed
    });

    it('should anonymize user data with scope filtering', async () => {
      const paymentIntents = [new PaymentIntentEntity('pi-1', 'tok_123', userId, 1000, 'usd', 'captured', new Date(), new Date())];
      const ledgerEntries = [{ id: 'le-1', userId, type: 'credit', amount: 1000, balanceAfter: 1000, idempotencyToken: 'token-1', createdAt: new Date() } as unknown as LedgerEntry];

      mockPaymentIntentRepository.findByPayerId.mockResolvedValue(paymentIntents);
      mockLedgerEntryRepository.findByUserId.mockResolvedValue(ledgerEntries);
      mockPayoutRepository.findByUserId.mockResolvedValue([]);
      mockRefundRepository.findByPaymentIntentId.mockResolvedValue([]);
      mockDisputeRepository.findByPaymentIntentId.mockResolvedValue([]);
      mockChargebackRepository.findByUserId.mockResolvedValue([]);
      mockEscrowRepository.findByPayerId.mockResolvedValue([]);
      mockAuditLogRepository.findByUserId.mockResolvedValue([]);

      const scope: DsrScope = {
        includePaymentIntents: true,
        includeLedgerEntries: true,
        includePayouts: false,
        includeRefunds: false,
        includeDisputes: false,
        includeChargebacks: false,
        includeEscrows: false,
        includeAuditLogs: false
      };

      const result = await dsrService.anonymizeUserData(userId, scope);

      expect(result).toBe(2); // Only payment intents and ledger entries
    });
  });

  describe('checkUserDataExists', () => {
    it('should return true if user data exists', async () => {
      mockPaymentIntentRepository.findByPayerId.mockResolvedValue([new PaymentIntentEntity('pi-1', 'tok_123', userId, 1000, 'usd', 'captured', new Date(), new Date())]);
      mockLedgerEntryRepository.findByUserId.mockResolvedValue([]);
      mockPayoutRepository.findByUserId.mockResolvedValue([]);
      mockChargebackRepository.findByUserId.mockResolvedValue([]);
      mockEscrowRepository.findByPayerId.mockResolvedValue([]);
      mockAuditLogRepository.findByUserId.mockResolvedValue([]);

      const result = await dsrService.checkUserDataExists(userId);

      expect(result).toBe(true);
    });

    it('should return false if no user data exists', async () => {
      mockPaymentIntentRepository.findByPayerId.mockResolvedValue([]);
      mockLedgerEntryRepository.findByUserId.mockResolvedValue([]);
      mockPayoutRepository.findByUserId.mockResolvedValue([]);
      mockChargebackRepository.findByUserId.mockResolvedValue([]);
      mockEscrowRepository.findByPayerId.mockResolvedValue([]);
      mockAuditLogRepository.findByUserId.mockResolvedValue([]);

      const result = await dsrService.checkUserDataExists(userId);

      expect(result).toBe(false);
    });
  });

  describe('generateDataHash', () => {
    it('should generate a consistent hash for the same data', () => {
      const data = { name: 'John Doe', age: 30, email: 'john@example.com' };
      const hash1 = dsrService.generateDataHash(data);
      const hash2 = dsrService.generateDataHash(data);

      expect(hash1).toBe(hash2);
      expect(hash1).toMatch(/^[a-f0-9]{64}$/); // SHA-256 hex digest
    });

    it('should generate different hashes for different data', () => {
      const data1 = { name: 'John Doe', age: 30 };
      const data2 = { name: 'Jane Doe', age: 25 };
      const hash1 = dsrService.generateDataHash(data1);
      const hash2 = dsrService.generateDataHash(data2);

      expect(hash1).not.toBe(hash2);
    });
  });
});