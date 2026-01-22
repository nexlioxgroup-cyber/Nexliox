import { ChargebackServiceImpl } from '../../src/application/services/ChargebackService';
import { ChargebackEntity } from '../../src/domain/models/Chargeback';
import { ChargebackRepository } from '../../src/domain/repositories/ChargebackRepository';
import { PaymentIntentRepository } from '../../src/domain/repositories/PaymentIntentRepository';
import { DisputeRepository } from '../../src/domain/repositories/DisputeRepository';
import { MetricsService } from '../../src/infrastructure/services/MetricsService';

// Add empty export to make this file a module
export {};

describe('ChargebackServiceImpl', () => {
  let chargebackService: ChargebackServiceImpl;
  let mockChargebackRepository: jest.Mocked<ChargebackRepository>;
  let mockPaymentIntentRepository: jest.Mocked<PaymentIntentRepository>;
  let mockDisputeRepository: jest.Mocked<DisputeRepository>;
  let mockMetricsService: jest.Mocked<MetricsService>;

  beforeEach(() => {
    // Create mock repositories
    mockChargebackRepository = {
      save: jest.fn(),
      findById: jest.fn(),
      findByUserId: jest.fn(),
      calculateUserChargebackRate: jest.fn(),
      findHighRiskUsers: jest.fn(),
    } as any;

    mockPaymentIntentRepository = {
      save: jest.fn(),
      findById: jest.fn(),
      findByUserId: jest.fn(),
      findByStatus: jest.fn(),
      update: jest.fn(),
    } as any;

    mockDisputeRepository = {
      save: jest.fn(),
      findById: jest.fn(),
      findByPaymentIntentId: jest.fn(),
      findByUserId: jest.fn(),
      update: jest.fn(),
    } as any;

    mockMetricsService = {
      incrementCounter: jest.fn(),
      recordHistogram: jest.fn(),
      updateGauge: jest.fn(),
      recordPaymentIntentCreated: jest.fn(),
      recordPaymentIntentCaptured: jest.fn(),
      recordPaymentIntentFailed: jest.fn(),
      recordPayoutInitiated: jest.fn(),
      recordPayoutCompleted: jest.fn(),
      recordPayoutFailed: jest.fn(),
      recordRefundCreated: jest.fn(),
      recordRefundProcessed: jest.fn(),
      recordRefundFailed: jest.fn(),
      recordDisputeCreated: jest.fn(),
      recordDisputeResolved: jest.fn(),
      recordDisputeRejected: jest.fn(),
      recordDisputeWon: jest.fn(),
      recordDisputeLost: jest.fn(),
      recordEscrowCreated: jest.fn(),
      recordEscrowReleased: jest.fn(),
      recordEscrowRefunded: jest.fn(),
      recordLedgerEntryCreated: jest.fn(),
      recordReconciliationJobCompleted: jest.fn(),
      recordAuditLogCleanupCompleted: jest.fn(),
      recordNotificationSent: jest.fn(),
    } as any;

    chargebackService = new ChargebackServiceImpl(
      mockChargebackRepository,
      mockPaymentIntentRepository,
      mockDisputeRepository,
      mockMetricsService
    );
  });

  describe('createChargebackFromDispute', () => {
    it('should create a chargeback from a dispute', async () => {
      const userId = 'user-123';
      const paymentIntentId = 'pi-123';
      const disputeId = 'dispute-123';
      const amount = 1000;
      const currency = 'USD';
      const reason = 'fraudulent';

      const mockPaymentIntent = {
        id: paymentIntentId,
        methodToken: 'pm_123',
        payerId: userId,
        amount: 1000,
        currency: 'USD',
        status: 'captured' as const,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const mockDispute = {
        id: disputeId,
        paymentIntentId,
        userId,
        reason,
        status: 'pending' as const,
        resolution: undefined,
        evidence: undefined,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Mock repository responses
      mockPaymentIntentRepository.findById.mockResolvedValue(mockPaymentIntent);
      mockDisputeRepository.findById.mockResolvedValue(mockDispute);
      mockChargebackRepository.save.mockImplementation(async () => {
        return Promise.resolve();
      });

      const result = await chargebackService.createChargebackFromDispute(
        userId,
        paymentIntentId,
        disputeId,
        amount,
        currency,
        reason
      );

      expect(result).toBeInstanceOf(ChargebackEntity);
      expect(result.userId).toBe(userId);
      expect(result.paymentIntentId).toBe(paymentIntentId);
      expect(result.disputeId).toBe(disputeId);
      expect(result.amount).toBe(amount);
      expect(result.currency).toBe(currency);
      expect(result.reason).toBe(reason);
      expect(result.status).toBe('pending');
      expect(mockPaymentIntentRepository.findById).toHaveBeenCalledWith(paymentIntentId);
      expect(mockDisputeRepository.findById).toHaveBeenCalledWith(disputeId);
      expect(mockChargebackRepository.save).toHaveBeenCalled();
      expect(mockMetricsService.incrementCounter).toHaveBeenCalledWith('chargeback.created', 1, { reason, currency });
      expect(mockMetricsService.recordHistogram).toHaveBeenCalledWith('chargeback.amount', amount, { currency });
    });

    it('should throw an error if payment intent is not found', async () => {
      const userId = 'user-123';
      const paymentIntentId = 'pi-123';
      const disputeId = 'dispute-123';
      const amount = 1000;
      const currency = 'USD';
      const reason = 'fraudulent';

      // Mock payment intent repository to return null
      mockPaymentIntentRepository.findById.mockResolvedValue(null);

      await expect(
        chargebackService.createChargebackFromDispute(
          userId,
          paymentIntentId,
          disputeId,
          amount,
          currency,
          reason
        )
      ).rejects.toThrow(`Payment intent with ID ${paymentIntentId} not found`);

      // Verify repository calls
      expect(mockPaymentIntentRepository.findById).toHaveBeenCalledWith(paymentIntentId);
      expect(mockDisputeRepository.findById).not.toHaveBeenCalled();
      expect(mockChargebackRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('resolveChargeback', () => {
    it('should resolve a chargeback', async () => {
      const chargebackId = 'chargeback-123';
      const existingChargeback = {
        id: chargebackId,
        userId: 'user-123',
        paymentIntentId: 'pi-123',
        disputeId: 'dispute-123',
        amount: 1000,
        currency: 'USD',
        reason: 'fraudulent',
        status: 'pending' as const,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Mock chargeback repository responses
      mockChargebackRepository.findById.mockResolvedValue(existingChargeback);
      mockChargebackRepository.save.mockImplementation(async () => {
        return Promise.resolve();
      });

      const result = await chargebackService.resolveChargeback(chargebackId);

      expect(result.status).toBe('resolved');
      expect(result.updatedAt).toBeInstanceOf(Date);
      expect(mockChargebackRepository.findById).toHaveBeenCalledWith(chargebackId);
      expect(mockChargebackRepository.save).toHaveBeenCalled();
      expect(mockMetricsService.incrementCounter).toHaveBeenCalledWith('chargeback.resolved', 1);
    });

    it('should throw an error if chargeback is not found', async () => {
      const chargebackId = 'chargeback-123';

      // Mock chargeback repository to return null
      mockChargebackRepository.findById.mockResolvedValue(null);

      await expect(chargebackService.resolveChargeback(chargebackId)).rejects.toThrow(
        `Chargeback with ID ${chargebackId} not found`
      );

      expect(mockChargebackRepository.findById).toHaveBeenCalledWith(chargebackId);
      expect(mockChargebackRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('winChargeback', () => {
    it('should mark a chargeback as won', async () => {
      const chargebackId = 'chargeback-123';
      const existingChargeback = {
        id: chargebackId,
        userId: 'user-123',
        paymentIntentId: 'pi-123',
        disputeId: 'dispute-123',
        amount: 1000,
        currency: 'USD',
        reason: 'fraudulent',
        status: 'pending' as const,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Mock chargeback repository responses
      mockChargebackRepository.findById.mockResolvedValue(existingChargeback);
      mockChargebackRepository.save.mockImplementation(async () => {
        return Promise.resolve();
      });

      const result = await chargebackService.winChargeback(chargebackId);

      expect(result.status).toBe('won');
      expect(result.updatedAt).toBeInstanceOf(Date);
      expect(mockChargebackRepository.findById).toHaveBeenCalledWith(chargebackId);
      expect(mockChargebackRepository.save).toHaveBeenCalled();
      expect(mockMetricsService.incrementCounter).toHaveBeenCalledWith('chargeback.won', 1);
    });
  });

  describe('loseChargeback', () => {
    it('should mark a chargeback as lost', async () => {
      const chargebackId = 'chargeback-123';
      const existingChargeback = {
        id: chargebackId,
        userId: 'user-123',
        paymentIntentId: 'pi-123',
        disputeId: 'dispute-123',
        amount: 1000,
        currency: 'USD',
        reason: 'fraudulent',
        status: 'pending' as const,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Mock chargeback repository responses
      mockChargebackRepository.findById.mockResolvedValue(existingChargeback);
      mockChargebackRepository.save.mockImplementation(async () => {
        return Promise.resolve();
      });

      const result = await chargebackService.loseChargeback(chargebackId);

      expect(result.status).toBe('lost');
      expect(result.updatedAt).toBeInstanceOf(Date);
      expect(mockChargebackRepository.findById).toHaveBeenCalledWith(chargebackId);
      expect(mockChargebackRepository.save).toHaveBeenCalled();
      expect(mockMetricsService.incrementCounter).toHaveBeenCalledWith('chargeback.lost', 1);
    });
  });

  describe('calculateUserChargebackRate', () => {
    it('should calculate user chargeback rate', async () => {
      const userId = 'user-123';
      const days = 30;
      const mockChargebackRate = {
        userId,
        totalTransactions: 100,
        totalChargebacks: 2,
        chargebackRate: 0.02,
        lastCalculatedAt: new Date(),
        isFlagged: false
      };

      // Mock repository response
      mockChargebackRepository.calculateUserChargebackRate.mockResolvedValue(mockChargebackRate);

      const result = await chargebackService.calculateUserChargebackRate(userId, days);

      expect(result).toEqual(mockChargebackRate);
      expect(mockChargebackRepository.calculateUserChargebackRate).toHaveBeenCalledWith(
        userId,
        days
      );
    });
  });

  describe('isUserFlagged', () => {
    it('should return true if user chargeback rate exceeds threshold', async () => {
      const userId = 'user-123';
      const mockChargebackRate = {
        userId,
        totalTransactions: 100,
        totalChargebacks: 2,
        chargebackRate: 0.02, // 2% which exceeds 1% threshold
        lastCalculatedAt: new Date(),
        isFlagged: true
      };

      // Mock repository response
      mockChargebackRepository.calculateUserChargebackRate.mockResolvedValue(mockChargebackRate);

      const result = await chargebackService.isUserFlagged(userId);

      expect(result).toBe(true);
      expect(mockChargebackRepository.calculateUserChargebackRate).toHaveBeenCalledWith(
        userId,
        30 // default days
      );
    });

    it('should return false if user chargeback rate is below threshold', async () => {
      const userId = 'user-123';
      const mockChargebackRate = {
        userId,
        totalTransactions: 100,
        totalChargebacks: 1,
        chargebackRate: 0.005, // 0.5% which is below 1% threshold
        lastCalculatedAt: new Date(),
        isFlagged: false
      };

      // Mock repository response
      mockChargebackRepository.calculateUserChargebackRate.mockResolvedValue(mockChargebackRate);

      const result = await chargebackService.isUserFlagged(userId);

      expect(result).toBe(false);
      expect(mockChargebackRepository.calculateUserChargebackRate).toHaveBeenCalledWith(
        userId,
        30 // default days
      );
    });
  });

  describe('getHighRiskUsers', () => {
    it('should return high risk users', async () => {
      const threshold = 0.01;
      const days = 30;
      const mockHighRiskUsers = [
        {
          userId: 'user-123',
          totalTransactions: 50,
          totalChargebacks: 2,
          chargebackRate: 0.04,
          lastCalculatedAt: new Date(),
          isFlagged: true
        },
        {
          userId: 'user-456',
          totalTransactions: 75,
          totalChargebacks: 3,
          chargebackRate: 0.04,
          lastCalculatedAt: new Date(),
          isFlagged: true
        }
      ];

      // Mock repository response
      mockChargebackRepository.findHighRiskUsers.mockResolvedValue(mockHighRiskUsers);

      const result = await chargebackService.getHighRiskUsers(threshold, days);

      expect(result).toEqual(mockHighRiskUsers);
      expect(mockChargebackRepository.findHighRiskUsers).toHaveBeenCalledWith(threshold, days);
      expect(mockMetricsService.updateGauge).toHaveBeenCalledWith('high_risk_users.count', 2);
    });
  });
});