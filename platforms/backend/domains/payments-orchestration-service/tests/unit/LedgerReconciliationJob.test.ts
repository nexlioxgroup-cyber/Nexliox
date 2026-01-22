import { LedgerReconciliationJob } from '../../src/background-jobs/LedgerReconciliationJob';
import { LedgerEntryRepository } from '../../src/domain/repositories/LedgerEntryRepository';
import { PaymentIntentRepository } from '../../src/domain/repositories/PaymentIntentRepository';
import { PaymentIntent } from '../../src/domain/models/PaymentIntent';

describe('LedgerReconciliationJob', () => {
  let ledgerReconciliationJob: LedgerReconciliationJob;
  let mockLedgerRepository: jest.Mocked<LedgerEntryRepository>;
  let mockPaymentIntentRepository: jest.Mocked<PaymentIntentRepository>;

  beforeEach(() => {
    // Create mock repositories
    mockLedgerRepository = {
      create: jest.fn(),
      findById: jest.fn(),
      findByUserId: jest.fn(),
      findByIdempotencyToken: jest.fn(),
      getBalance: jest.fn(),
      deleteById: jest.fn(),
    } as any;

    mockPaymentIntentRepository = {
      save: jest.fn(),
      findById: jest.fn(),
      findByPayerId: jest.fn(),
      findByStatus: jest.fn(),
      deleteById: jest.fn(),
    } as any;

    ledgerReconciliationJob = new LedgerReconciliationJob(mockLedgerRepository, mockPaymentIntentRepository);
  });

  describe('mapStripeStatusToInternal', () => {
    it('should map Stripe requires_payment_method to pending', () => {
      const result = (ledgerReconciliationJob as any).mapStripeStatusToInternal('requires_payment_method');
      expect(result).toBe('pending');
    });

    it('should map Stripe requires_confirmation to pending', () => {
      const result = (ledgerReconciliationJob as any).mapStripeStatusToInternal('requires_confirmation');
      expect(result).toBe('pending');
    });

    it('should map Stripe requires_action to authorized', () => {
      const result = (ledgerReconciliationJob as any).mapStripeStatusToInternal('requires_action');
      expect(result).toBe('authorized');
    });

    it('should map Stripe requires_capture to authorized', () => {
      const result = (ledgerReconciliationJob as any).mapStripeStatusToInternal('requires_capture');
      expect(result).toBe('authorized');
    });

    it('should map Stripe processing to authorized', () => {
      const result = (ledgerReconciliationJob as any).mapStripeStatusToInternal('processing');
      expect(result).toBe('authorized');
    });

    it('should map Stripe succeeded to captured', () => {
      const result = (ledgerReconciliationJob as any).mapStripeStatusToInternal('succeeded');
      expect(result).toBe('captured');
    });

    it('should map Stripe canceled to cancelled', () => {
      const result = (ledgerReconciliationJob as any).mapStripeStatusToInternal('canceled');
      expect(result).toBe('cancelled');
    });

    it('should map unknown Stripe status to failed', () => {
      const result = (ledgerReconciliationJob as any).mapStripeStatusToInternal('unknown_status');
      expect(result).toBe('failed');
    });
  });

  describe('execute', () => {
    it('should execute all reconciliation steps', async () => {
      // Mock the private methods
      const reconcileWithPaymentProcessorSpy = jest.spyOn(ledgerReconciliationJob as any, 'reconcileWithPaymentProcessor').mockResolvedValue(undefined);
      const reconcileUserBalancesSpy = jest.spyOn(ledgerReconciliationJob as any, 'reconcileUserBalances').mockResolvedValue(undefined);
      const checkForDiscrepanciesSpy = jest.spyOn(ledgerReconciliationJob as any, 'checkForDiscrepancies').mockResolvedValue(undefined);

      await ledgerReconciliationJob.execute();

      expect(reconcileWithPaymentProcessorSpy).toHaveBeenCalled();
      expect(reconcileUserBalancesSpy).toHaveBeenCalled();
      expect(checkForDiscrepanciesSpy).toHaveBeenCalled();
    });

    it('should handle errors during execution', async () => {
      const error = new Error('Reconciliation failed');
      jest.spyOn(ledgerReconciliationJob as any, 'reconcileWithPaymentProcessor').mockRejectedValue(error);

      await expect(ledgerReconciliationJob.execute()).rejects.toThrow(error);
    });
  });
});