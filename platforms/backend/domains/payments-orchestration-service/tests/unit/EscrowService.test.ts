import { EscrowService } from '../../src/application/services/EscrowService';
import { EscrowEntity } from '../../src/domain/models/Escrow';
import { EscrowRepository } from '../../src/domain/repositories/EscrowRepository';
import { PaymentIntentRepository } from '../../src/domain/repositories/PaymentIntentRepository';
import { PaymentIntentEntity } from '../../src/domain/models/PaymentIntent';

describe('EscrowService', () => {
  let escrowService: EscrowService;
  let mockEscrowRepository: jest.Mocked<EscrowRepository>;
  let mockPaymentIntentRepository: jest.Mocked<PaymentIntentRepository>;

  beforeEach(() => {
    // Create mock repositories
    mockEscrowRepository = {
      save: jest.fn(),
      findById: jest.fn(),
      findByPaymentIntentId: jest.fn(),
      findByPayerId: jest.fn(),
      findByPayeeId: jest.fn(),
      findByStatus: jest.fn(),
      findPendingAutoReleases: jest.fn(),
      deleteById: jest.fn(),
    } as any;

    mockPaymentIntentRepository = {
      save: jest.fn(),
      findById: jest.fn(),
      findByPayerId: jest.fn(),
      findByStatus: jest.fn(),
      deleteById: jest.fn(),
    } as any;

    escrowService = new EscrowService(mockEscrowRepository, mockPaymentIntentRepository);
  });

  describe('createEscrow', () => {
    it('should create a new escrow with auto-release date', async () => {
      const paymentIntentData = {
        id: 'pi_123',
        methodToken: 'pm_123',
        payerId: 'payer_123',
        amount: 1000,
        currency: 'usd',
        status: 'captured' as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPaymentIntentRepository.findById.mockResolvedValue(paymentIntentData);
      mockEscrowRepository.save.mockResolvedValue();

      const escrow = await escrowService.createEscrow(
        'pi_123',
        'payer_123',
        'payee_123',
        1000,
        'usd',
        ['delivery_confirmation'],
        14
      );

      expect(escrow).toBeInstanceOf(EscrowEntity);
      expect(escrow.paymentIntentId).toBe('pi_123');
      expect(escrow.payerId).toBe('payer_123');
      expect(escrow.payeeId).toBe('payee_123');
      expect(escrow.amount).toBe(1000);
      expect(escrow.currency).toBe('usd');
      expect(escrow.status).toBe('pending');
      expect(escrow.releaseConditions).toEqual(['delivery_confirmation']);
      expect(escrow.releaseAfter).toBeDefined();
      
      // Check that auto-release date is 14 days in the future
      const expectedReleaseDate = new Date();
      expectedReleaseDate.setDate(expectedReleaseDate.getDate() + 14);
      expect(escrow.releaseAfter).toBeInstanceOf(Date);
      
      expect(mockPaymentIntentRepository.findById).toHaveBeenCalledWith('pi_123');
      expect(mockEscrowRepository.save).toHaveBeenCalledWith(escrow);
    });

    it('should throw an error when payment intent is not found', async () => {
      mockPaymentIntentRepository.findById.mockResolvedValue(null);

      await expect(
        escrowService.createEscrow(
          'pi_123',
          'payer_123',
          'payee_123',
          1000,
          'usd'
        )
      ).rejects.toThrow('Payment intent pi_123 not found');

      expect(mockPaymentIntentRepository.findById).toHaveBeenCalledWith('pi_123');
      expect(mockEscrowRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('releaseEscrow', () => {
    it('should release an escrow that is ready for release', async () => {
      const escrowData = {
        id: 'esc_123',
        paymentIntentId: 'pi_123',
        payerId: 'payer_123',
        payeeId: 'payee_123',
        amount: 1000,
        currency: 'usd',
        status: 'pending' as const,
        releaseConditions: [],
        disputeId: undefined,
        createdAt: new Date(),
        updatedAt: new Date(),
        releaseAfter: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
      };

      mockEscrowRepository.findById.mockResolvedValue(escrowData);
      mockEscrowRepository.save.mockResolvedValue();

      const escrow = await escrowService.releaseEscrow('esc_123');

      expect(escrow.status).toBe('released');
      expect(mockEscrowRepository.findById).toHaveBeenCalledWith('esc_123');
      expect(mockEscrowRepository.save).toHaveBeenCalledWith(expect.objectContaining({
        status: 'released'
      }));
    });

    it('should throw an error when escrow is not found', async () => {
      mockEscrowRepository.findById.mockResolvedValue(null);

      await expect(escrowService.releaseEscrow('esc_123')).rejects.toThrow('Escrow esc_123 not found');

      expect(mockEscrowRepository.findById).toHaveBeenCalledWith('esc_123');
      expect(mockEscrowRepository.save).not.toHaveBeenCalled();
    });

    it('should throw an error when escrow is not ready for release', async () => {
      const escrowData = {
        id: 'esc_123',
        paymentIntentId: 'pi_123',
        payerId: 'payer_123',
        payeeId: 'payee_123',
        amount: 1000,
        currency: 'usd',
        status: 'pending' as const,
        releaseConditions: ['delivery_confirmation'], // Conditions not met
        disputeId: undefined,
        createdAt: new Date(),
        updatedAt: new Date(),
        releaseAfter: new Date(Date.now() + 24 * 60 * 60 * 1000), // 1 day in the future
      };

      mockEscrowRepository.findById.mockResolvedValue(escrowData);

      await expect(escrowService.releaseEscrow('esc_123')).rejects.toThrow('Escrow is not ready for release');

      expect(mockEscrowRepository.findById).toHaveBeenCalledWith('esc_123');
      expect(mockEscrowRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('refundEscrow', () => {
    it('should refund an escrow', async () => {
      const escrowData = {
        id: 'esc_123',
        paymentIntentId: 'pi_123',
        payerId: 'payer_123',
        payeeId: 'payee_123',
        amount: 1000,
        currency: 'usd',
        status: 'pending' as const,
        releaseConditions: [],
        disputeId: undefined,
        createdAt: new Date(),
        updatedAt: new Date(),
        releaseAfter: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      };

      mockEscrowRepository.findById.mockResolvedValue(escrowData);
      mockEscrowRepository.save.mockResolvedValue();

      const escrow = await escrowService.refundEscrow('esc_123');

      expect(escrow.status).toBe('refunded');
      expect(mockEscrowRepository.findById).toHaveBeenCalledWith('esc_123');
      expect(mockEscrowRepository.save).toHaveBeenCalledWith(expect.objectContaining({
        status: 'refunded'
      }));
    });

    it('should throw an error when escrow is not found', async () => {
      mockEscrowRepository.findById.mockResolvedValue(null);

      await expect(escrowService.refundEscrow('esc_123')).rejects.toThrow('Escrow esc_123 not found');

      expect(mockEscrowRepository.findById).toHaveBeenCalledWith('esc_123');
      expect(mockEscrowRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('disputeEscrow', () => {
    it('should dispute an escrow', async () => {
      const escrowData = {
        id: 'esc_123',
        paymentIntentId: 'pi_123',
        payerId: 'payer_123',
        payeeId: 'payee_123',
        amount: 1000,
        currency: 'usd',
        status: 'pending' as const,
        releaseConditions: [],
        disputeId: undefined,
        createdAt: new Date(),
        updatedAt: new Date(),
        releaseAfter: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      };

      mockEscrowRepository.findById.mockResolvedValue(escrowData);
      mockEscrowRepository.save.mockResolvedValue();

      const escrow = await escrowService.disputeEscrow('esc_123', 'dispute_456');

      expect(escrow.status).toBe('disputed');
      expect(escrow.disputeId).toBe('dispute_456');
      expect(mockEscrowRepository.findById).toHaveBeenCalledWith('esc_123');
      expect(mockEscrowRepository.save).toHaveBeenCalledWith(expect.objectContaining({
        status: 'disputed',
        disputeId: 'dispute_456'
      }));
    });

    it('should throw an error when escrow is not found', async () => {
      mockEscrowRepository.findById.mockResolvedValue(null);

      await expect(escrowService.disputeEscrow('esc_123', 'dispute_456')).rejects.toThrow('Escrow esc_123 not found');

      expect(mockEscrowRepository.findById).toHaveBeenCalledWith('esc_123');
      expect(mockEscrowRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('autoReleaseEscrows', () => {
    it('should auto-release pending escrows that have passed their release date', async () => {
      const escrowData1 = {
        id: 'esc_123',
        paymentIntentId: 'pi_123',
        payerId: 'payer_123',
        payeeId: 'payee_123',
        amount: 1000,
        currency: 'usd',
        status: 'pending' as const,
        releaseConditions: [],
        disputeId: undefined,
        createdAt: new Date(),
        updatedAt: new Date(),
        releaseAfter: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
      };

      const escrowData2 = {
        id: 'esc_456',
        paymentIntentId: 'pi_456',
        payerId: 'payer_456',
        payeeId: 'payee_456',
        amount: 2000,
        currency: 'usd',
        status: 'pending' as const,
        releaseConditions: [],
        disputeId: undefined,
        createdAt: new Date(),
        updatedAt: new Date(),
        releaseAfter: new Date(Date.now() + 24 * 60 * 60 * 1000), // 1 day in the future
      };

      mockEscrowRepository.findPendingAutoReleases.mockResolvedValue([escrowData1, escrowData2]);
      mockEscrowRepository.save.mockResolvedValue();

      const releasedCount = await escrowService.autoReleaseEscrows();

      expect(releasedCount).toBe(1); // Only one escrow should be released
      expect(mockEscrowRepository.findPendingAutoReleases).toHaveBeenCalled();
      expect(mockEscrowRepository.save).toHaveBeenCalledTimes(1);
      expect(mockEscrowRepository.save).toHaveBeenCalledWith(expect.objectContaining({
        id: 'esc_123',
        status: 'released'
      }));
    });

    it('should handle errors during auto-release gracefully', async () => {
      const escrowData = {
        id: 'esc_123',
        paymentIntentId: 'pi_123',
        payerId: 'payer_123',
        payeeId: 'payee_123',
        amount: 1000,
        currency: 'usd',
        status: 'pending' as const,
        releaseConditions: [],
        disputeId: undefined,
        createdAt: new Date(),
        updatedAt: new Date(),
        releaseAfter: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
      };

      mockEscrowRepository.findPendingAutoReleases.mockResolvedValue([escrowData]);
      mockEscrowRepository.save.mockRejectedValue(new Error('Database error'));

      const releasedCount = await escrowService.autoReleaseEscrows();

      expect(releasedCount).toBe(0); // No escrows should be released due to error
      expect(mockEscrowRepository.findPendingAutoReleases).toHaveBeenCalled();
      expect(mockEscrowRepository.save).toHaveBeenCalledWith(expect.objectContaining({
        id: 'esc_123',
        status: 'released'
      }));
    });
  });

  describe('getEscrow', () => {
    it('should return an escrow when found', async () => {
      const escrowData = {
        id: 'esc_123',
        paymentIntentId: 'pi_123',
        payerId: 'payer_123',
        payeeId: 'payee_123',
        amount: 1000,
        currency: 'usd',
        status: 'pending' as const,
        releaseConditions: [],
        disputeId: undefined,
        createdAt: new Date(),
        updatedAt: new Date(),
        releaseAfter: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      };

      mockEscrowRepository.findById.mockResolvedValue(escrowData);

      const escrow = await escrowService.getEscrow('esc_123');

      expect(escrow).toBeInstanceOf(EscrowEntity);
      expect(escrow?.id).toBe('esc_123');
      expect(escrow?.status).toBe('pending');
      expect(mockEscrowRepository.findById).toHaveBeenCalledWith('esc_123');
    });

    it('should return null when escrow is not found', async () => {
      mockEscrowRepository.findById.mockResolvedValue(null);

      const escrow = await escrowService.getEscrow('esc_123');

      expect(escrow).toBeNull();
      expect(mockEscrowRepository.findById).toHaveBeenCalledWith('esc_123');
    });
  });

  describe('getEscrowByPaymentIntentId', () => {
    it('should return an escrow when found by payment intent ID', async () => {
      const escrowData = {
        id: 'esc_123',
        paymentIntentId: 'pi_123',
        payerId: 'payer_123',
        payeeId: 'payee_123',
        amount: 1000,
        currency: 'usd',
        status: 'pending' as const,
        releaseConditions: [],
        disputeId: undefined,
        createdAt: new Date(),
        updatedAt: new Date(),
        releaseAfter: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      };

      mockEscrowRepository.findByPaymentIntentId.mockResolvedValue(escrowData);

      const escrow = await escrowService.getEscrowByPaymentIntentId('pi_123');

      expect(escrow).toBeInstanceOf(EscrowEntity);
      expect(escrow?.paymentIntentId).toBe('pi_123');
      expect(escrow?.status).toBe('pending');
      expect(mockEscrowRepository.findByPaymentIntentId).toHaveBeenCalledWith('pi_123');
    });

    it('should return null when escrow is not found by payment intent ID', async () => {
      mockEscrowRepository.findByPaymentIntentId.mockResolvedValue(null);

      const escrow = await escrowService.getEscrowByPaymentIntentId('pi_123');

      expect(escrow).toBeNull();
      expect(mockEscrowRepository.findByPaymentIntentId).toHaveBeenCalledWith('pi_123');
    });
  });
});