import { PayoutService } from '../../src/application/services/PayoutService';
import { KycService, KycVerificationError } from '../../src/application/services/KycService';
import { PayoutEntity } from '../../src/domain/models/Payout';
import { PayoutRepository } from '../../src/domain/repositories/PayoutRepository';

describe('PayoutService', () => {
  let payoutService: PayoutService;
  let mockPayoutRepository: jest.Mocked<PayoutRepository>;
  let mockKycService: jest.Mocked<KycService>;

  beforeEach(() => {
    // Create mock repository
    mockPayoutRepository = {
      save: jest.fn(),
      findById: jest.fn(),
      findByUserId: jest.fn(),
      findByStatus: jest.fn(),
      findUpdatedAfter: jest.fn(),
      deleteById: jest.fn(),
    };

    // Create mock KYC service
    mockKycService = {
      verifyUserKyc: jest.fn(),
      isKycExpired: jest.fn(),
    } as any;

    payoutService = new PayoutService(mockPayoutRepository, mockKycService);
  });

  describe('createPayout', () => {
    it('should create a new payout with low risk level by default', async () => {
      const request = {
        userId: 'user_123',
        payoutRef: 'payout_ref_123',
        amount: 1000,
        currency: 'usd',
        scheduledAt: new Date(),
      };

      mockKycService.verifyUserKyc.mockResolvedValue({
        isVerified: true,
        level: 'basic',
        verificationDate: new Date(),
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
      });
      mockPayoutRepository.save.mockResolvedValue();

      const payout = await payoutService.createPayout(request);

      expect(payout).toBeInstanceOf(PayoutEntity);
      expect(payout.userId).toBe('user_123');
      expect(payout.amount).toBe(1000);
      expect(payout.riskLevel).toBe('low');
      expect(mockKycService.verifyUserKyc).toHaveBeenCalledWith({
        userId: 'user_123',
        requiredLevel: 'basic'
      });
      expect(mockPayoutRepository.save).toHaveBeenCalledWith(payout);
    });

    it('should create a new payout with high risk level when specified', async () => {
      const request = {
        userId: 'user_123',
        payoutRef: 'payout_ref_123',
        amount: 1000,
        currency: 'usd',
        scheduledAt: new Date(),
        riskLevel: 'high' as const,
      };

      mockKycService.verifyUserKyc.mockResolvedValue({
        isVerified: true,
        level: 'basic',
        verificationDate: new Date(),
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
      });
      mockPayoutRepository.save.mockResolvedValue();

      const payout = await payoutService.createPayout(request);

      expect(payout).toBeInstanceOf(PayoutEntity);
      expect(payout.userId).toBe('user_123');
      expect(payout.amount).toBe(1000);
      expect(payout.riskLevel).toBe('high');
      expect(mockKycService.verifyUserKyc).toHaveBeenCalledWith({
        userId: 'user_123',
        requiredLevel: 'basic'
      });
      expect(mockPayoutRepository.save).toHaveBeenCalledWith(payout);
    });

    it('should reject payout creation when KYC verification fails', async () => {
      const request = {
        userId: 'user_123',
        payoutRef: 'payout_ref_123',
        amount: 1000,
        currency: 'usd',
        scheduledAt: new Date(),
      };

      mockKycService.verifyUserKyc.mockRejectedValue(new KycVerificationError('KYC verification failed'));

      await expect(payoutService.createPayout(request)).rejects.toThrow('KYC verification failed');

      expect(mockKycService.verifyUserKyc).toHaveBeenCalledWith({
        userId: 'user_123',
        requiredLevel: 'basic'
      });
      expect(mockPayoutRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('initiatePayout', () => {
    it('should initiate a new payout with low risk level by default', async () => {
      const request = {
        userId: 'user_123',
        amount: 1000,
        currency: 'usd',
      };

      mockKycService.verifyUserKyc.mockResolvedValue({
        isVerified: true,
        level: 'basic',
        verificationDate: new Date(),
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
      });
      mockPayoutRepository.save.mockResolvedValue();

      const payout = await payoutService.initiatePayout(request);

      expect(payout).toBeInstanceOf(PayoutEntity);
      expect(payout.userId).toBe('user_123');
      expect(payout.amount).toBe(1000);
      expect(payout.riskLevel).toBe('low');
      expect(mockKycService.verifyUserKyc).toHaveBeenCalledWith({
        userId: 'user_123',
        requiredLevel: 'basic'
      });
      expect(mockPayoutRepository.save).toHaveBeenCalledWith(payout);
    });

    it('should initiate a new payout with high risk level when specified', async () => {
      const request = {
        userId: 'user_123',
        amount: 1000,
        currency: 'usd',
        riskLevel: 'high' as const,
      };

      mockKycService.verifyUserKyc.mockResolvedValue({
        isVerified: true,
        level: 'basic',
        verificationDate: new Date(),
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
      });
      mockPayoutRepository.save.mockResolvedValue();

      const payout = await payoutService.initiatePayout(request);

      expect(payout).toBeInstanceOf(PayoutEntity);
      expect(payout.userId).toBe('user_123');
      expect(payout.amount).toBe(1000);
      expect(payout.riskLevel).toBe('high');
      expect(mockKycService.verifyUserKyc).toHaveBeenCalledWith({
        userId: 'user_123',
        requiredLevel: 'basic'
      });
      expect(mockPayoutRepository.save).toHaveBeenCalledWith(payout);
    });

    it('should reject payout initiation when KYC verification fails', async () => {
      const request = {
        userId: 'user_123',
        amount: 1000,
        currency: 'usd',
      };

      mockKycService.verifyUserKyc.mockRejectedValue(new KycVerificationError('KYC verification failed'));

      await expect(payoutService.initiatePayout(request)).rejects.toThrow('KYC verification failed');

      expect(mockKycService.verifyUserKyc).toHaveBeenCalledWith({
        userId: 'user_123',
        requiredLevel: 'basic'
      });
      expect(mockPayoutRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('processPayout', () => {
    it('should throw an error when trying to process payout before delay period for low risk', async () => {
      const scheduledDate = new Date();
      const payoutData = {
        id: 'payout_123',
        userId: 'user_123',
        payoutRef: 'payout_ref_123',
        status: 'pending' as const,
        scheduledAt: scheduledDate,
        completedAt: undefined,
        amount: 1000,
        currency: 'usd',
        riskLevel: 'low' as const,
        createdAt: scheduledDate,
        updatedAt: scheduledDate,
      };

      mockPayoutRepository.findById.mockResolvedValue(payoutData);
      mockKycService.verifyUserKyc.mockResolvedValue({
        isVerified: true,
        level: 'basic',
        verificationDate: new Date(),
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
      });

      await expect(payoutService.processPayout('payout_123')).rejects.toThrow(
        'Payout cannot be processed until'
      );

      expect(mockKycService.verifyUserKyc).toHaveBeenCalledWith({
        userId: 'user_123',
        requiredLevel: 'basic'
      });
    });

    it('should throw an error when trying to process payout before delay period for high risk', async () => {
      const scheduledDate = new Date();
      const payoutData = {
        id: 'payout_123',
        userId: 'user_123',
        payoutRef: 'payout_ref_123',
        status: 'pending' as const,
        scheduledAt: scheduledDate,
        completedAt: undefined,
        amount: 1000,
        currency: 'usd',
        riskLevel: 'high' as const,
        createdAt: scheduledDate,
        updatedAt: scheduledDate,
      };

      mockPayoutRepository.findById.mockResolvedValue(payoutData);
      mockKycService.verifyUserKyc.mockResolvedValue({
        isVerified: true,
        level: 'basic',
        verificationDate: new Date(),
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
      });

      await expect(payoutService.processPayout('payout_123')).rejects.toThrow(
        'Payout cannot be processed until'
      );

      expect(mockKycService.verifyUserKyc).toHaveBeenCalledWith({
        userId: 'user_123',
        requiredLevel: 'basic'
      });
    });

    it('should reject payout processing when KYC verification fails', async () => {
      const scheduledDate = new Date();
      scheduledDate.setDate(scheduledDate.getDate() - 8);
      
      const payoutData = {
        id: 'payout_123',
        userId: 'user_123',
        payoutRef: 'payout_ref_123',
        status: 'pending' as const,
        scheduledAt: scheduledDate,
        completedAt: undefined,
        amount: 1000,
        currency: 'usd',
        riskLevel: 'low' as const,
        createdAt: scheduledDate,
        updatedAt: scheduledDate,
      };

      mockPayoutRepository.findById.mockResolvedValue(payoutData);
      mockKycService.verifyUserKyc.mockRejectedValue(new KycVerificationError('KYC verification failed'));

      await expect(payoutService.processPayout('payout_123')).rejects.toThrow('KYC verification failed');

      expect(mockKycService.verifyUserKyc).toHaveBeenCalledWith({
        userId: 'user_123',
        requiredLevel: 'basic'
      });
      expect(mockPayoutRepository.save).not.toHaveBeenCalled();
    });

    it('should allow processing payout after delay period for low risk', async () => {
      // Create a payout scheduled 8 days ago (past the 7-day delay for low risk)
      const scheduledDate = new Date();
      scheduledDate.setDate(scheduledDate.getDate() - 8);
      
      const payoutData = {
        id: 'payout_123',
        userId: 'user_123',
        payoutRef: 'payout_ref_123',
        status: 'pending' as const,
        scheduledAt: scheduledDate,
        completedAt: undefined,
        amount: 1000,
        currency: 'usd',
        riskLevel: 'low' as const,
        createdAt: scheduledDate,
        updatedAt: scheduledDate,
      };

      mockPayoutRepository.findById.mockResolvedValue(payoutData);
      mockKycService.verifyUserKyc.mockResolvedValue({
        isVerified: true,
        level: 'basic',
        verificationDate: new Date(),
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
      });
      mockPayoutRepository.save.mockResolvedValue();

      const payout = await payoutService.processPayout('payout_123');

      expect(payout.status).toBe('processing');
      expect(mockKycService.verifyUserKyc).toHaveBeenCalledWith({
        userId: 'user_123',
        requiredLevel: 'basic'
      });
      expect(mockPayoutRepository.save).toHaveBeenCalledWith(expect.objectContaining({
        status: 'processing'
      }));
    });

    it('should allow processing payout after delay period for high risk', async () => {
      // Create a payout scheduled 15 days ago (past the 14-day delay for high risk)
      const scheduledDate = new Date();
      scheduledDate.setDate(scheduledDate.getDate() - 15);
      
      const payoutData = {
        id: 'payout_123',
        userId: 'user_123',
        payoutRef: 'payout_ref_123',
        status: 'pending' as const,
        scheduledAt: scheduledDate,
        completedAt: undefined,
        amount: 1000,
        currency: 'usd',
        riskLevel: 'high' as const,
        createdAt: scheduledDate,
        updatedAt: scheduledDate,
      };

      mockPayoutRepository.findById.mockResolvedValue(payoutData);
      mockKycService.verifyUserKyc.mockResolvedValue({
        isVerified: true,
        level: 'basic',
        verificationDate: new Date(),
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
      });
      mockPayoutRepository.save.mockResolvedValue();

      const payout = await payoutService.processPayout('payout_123');

      expect(payout.status).toBe('processing');
      expect(mockKycService.verifyUserKyc).toHaveBeenCalledWith({
        userId: 'user_123',
        requiredLevel: 'basic'
      });
      expect(mockPayoutRepository.save).toHaveBeenCalledWith(expect.objectContaining({
        status: 'processing'
      }));
    });
  });
});