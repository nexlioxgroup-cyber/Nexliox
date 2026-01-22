import { DisputeServiceImpl } from '../../src/application/services/DisputeService';
import { PaymentIntent } from '../../src/domain/models/PaymentIntent';
import { Dispute, DisputeEntity } from '../../src/domain/models/Dispute';

describe('DisputeServiceImpl', () => {
  let disputeService: DisputeServiceImpl;
  let mockDisputeRepository: any;
  let mockPaymentIntentRepository: any;
  let mockLedgerService: any;

  beforeEach(() => {
    // Create mock repositories and services
    mockDisputeRepository = {
      save: jest.fn(),
      findById: jest.fn(),
      findByPaymentIntentId: jest.fn(),
    };

    mockPaymentIntentRepository = {
      findById: jest.fn(),
    };

    mockLedgerService = {};

    // Create dispute service with mocks
    disputeService = new DisputeServiceImpl(
      mockDisputeRepository,
      mockPaymentIntentRepository,
      mockLedgerService
    );
  });

  describe('createDispute', () => {
    it('should create a new dispute', async () => {
      const paymentIntentId = 'pi_123';
      const reason = 'product_not_received';
      const evidence = 'Product was never delivered';

      // Mock payment intent exists
      const paymentIntent: PaymentIntent = {
        id: paymentIntentId,
        methodToken: 'pm_123',
        payerId: 'user_123',
        amount: 1000,
        currency: 'usd',
        status: 'captured',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPaymentIntentRepository.findById.mockResolvedValueOnce(paymentIntent);
      mockDisputeRepository.save.mockResolvedValueOnce(undefined);

      const dispute = await disputeService.createDispute(paymentIntentId, reason, evidence);

      expect(mockPaymentIntentRepository.findById).toHaveBeenCalledWith(paymentIntentId);
      expect(mockDisputeRepository.save).toHaveBeenCalled();
      expect(dispute.paymentIntentId).toBe(paymentIntentId);
      expect(dispute.reason).toBe(reason);
      expect(dispute.evidence).toBe(evidence);
      expect(dispute.status).toBe('pending');
    });

    it('should throw an error if payment intent not found', async () => {
      const paymentIntentId = 'pi_123';
      const reason = 'product_not_received';

      // Mock payment intent not found
      mockPaymentIntentRepository.findById.mockResolvedValueOnce(null);

      await expect(disputeService.createDispute(paymentIntentId, reason))
        .rejects.toThrow(`Payment intent with ID ${paymentIntentId} not found`);

      expect(mockPaymentIntentRepository.findById).toHaveBeenCalledWith(paymentIntentId);
      expect(mockDisputeRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('resolveDispute', () => {
    it('should resolve a dispute', async () => {
      const disputeId = 'dp_123';
      const resolution = 'Refund issued to customer';

      // Mock existing dispute
      const existingDispute: Dispute = {
        id: disputeId,
        paymentIntentId: 'pi_123',
        status: 'pending',
        reason: 'product_not_received',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockDisputeRepository.findById.mockResolvedValueOnce(existingDispute);
      mockDisputeRepository.save.mockResolvedValueOnce(undefined);

      const resolvedDispute = await disputeService.resolveDispute(disputeId, resolution);

      expect(mockDisputeRepository.findById).toHaveBeenCalledWith(disputeId);
      expect(mockDisputeRepository.save).toHaveBeenCalled();
      expect(resolvedDispute.status).toBe('resolved');
      expect(resolvedDispute.resolution).toBe(resolution);
    });

    it('should throw an error if dispute not found', async () => {
      const disputeId = 'dp_123';
      const resolution = 'Refund issued to customer';

      // Mock dispute not found
      mockDisputeRepository.findById.mockResolvedValueOnce(null);

      await expect(disputeService.resolveDispute(disputeId, resolution))
        .rejects.toThrow(`Dispute with ID ${disputeId} not found`);

      expect(mockDisputeRepository.findById).toHaveBeenCalledWith(disputeId);
      expect(mockDisputeRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('winDispute', () => {
    it('should win a dispute', async () => {
      const disputeId = 'dp_123';

      // Mock existing dispute
      const existingDispute: Dispute = {
        id: disputeId,
        paymentIntentId: 'pi_123',
        status: 'pending',
        reason: 'product_not_received',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockDisputeRepository.findById.mockResolvedValueOnce(existingDispute);
      mockDisputeRepository.save.mockResolvedValueOnce(undefined);

      const wonDispute = await disputeService.winDispute(disputeId);

      expect(mockDisputeRepository.findById).toHaveBeenCalledWith(disputeId);
      expect(mockDisputeRepository.save).toHaveBeenCalled();
      expect(wonDispute.status).toBe('won');
    });

    it('should throw an error if dispute not found', async () => {
      const disputeId = 'dp_123';

      // Mock dispute not found
      mockDisputeRepository.findById.mockResolvedValueOnce(null);

      await expect(disputeService.winDispute(disputeId))
        .rejects.toThrow(`Dispute with ID ${disputeId} not found`);

      expect(mockDisputeRepository.findById).toHaveBeenCalledWith(disputeId);
      expect(mockDisputeRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('loseDispute', () => {
    it('should lose a dispute', async () => {
      const disputeId = 'dp_123';

      // Mock existing dispute
      const existingDispute: Dispute = {
        id: disputeId,
        paymentIntentId: 'pi_123',
        status: 'pending',
        reason: 'product_not_received',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockDisputeRepository.findById.mockResolvedValueOnce(existingDispute);
      mockDisputeRepository.save.mockResolvedValueOnce(undefined);

      const lostDispute = await disputeService.loseDispute(disputeId);

      expect(mockDisputeRepository.findById).toHaveBeenCalledWith(disputeId);
      expect(mockDisputeRepository.save).toHaveBeenCalled();
      expect(lostDispute.status).toBe('lost');
    });

    it('should throw an error if dispute not found', async () => {
      const disputeId = 'dp_123';

      // Mock dispute not found
      mockDisputeRepository.findById.mockResolvedValueOnce(null);

      await expect(disputeService.loseDispute(disputeId))
        .rejects.toThrow(`Dispute with ID ${disputeId} not found`);

      expect(mockDisputeRepository.findById).toHaveBeenCalledWith(disputeId);
      expect(mockDisputeRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('rejectDispute', () => {
    it('should reject a dispute', async () => {
      const disputeId = 'dp_123';

      // Mock existing dispute
      const existingDispute: Dispute = {
        id: disputeId,
        paymentIntentId: 'pi_123',
        status: 'pending',
        reason: 'product_not_received',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockDisputeRepository.findById.mockResolvedValueOnce(existingDispute);
      mockDisputeRepository.save.mockResolvedValueOnce(undefined);

      const rejectedDispute = await disputeService.rejectDispute(disputeId);

      expect(mockDisputeRepository.findById).toHaveBeenCalledWith(disputeId);
      expect(mockDisputeRepository.save).toHaveBeenCalled();
      expect(rejectedDispute.status).toBe('rejected');
    });

    it('should throw an error if dispute not found', async () => {
      const disputeId = 'dp_123';

      // Mock dispute not found
      mockDisputeRepository.findById.mockResolvedValueOnce(null);

      await expect(disputeService.rejectDispute(disputeId))
        .rejects.toThrow(`Dispute with ID ${disputeId} not found`);

      expect(mockDisputeRepository.findById).toHaveBeenCalledWith(disputeId);
      expect(mockDisputeRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('getDisputeById', () => {
    it('should get a dispute by ID', async () => {
      const disputeId = 'dp_123';

      // Mock existing dispute
      const existingDispute: Dispute = {
        id: disputeId,
        paymentIntentId: 'pi_123',
        status: 'pending',
        reason: 'product_not_received',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockDisputeRepository.findById.mockResolvedValueOnce(existingDispute);

      const dispute = await disputeService.getDisputeById(disputeId);

      expect(mockDisputeRepository.findById).toHaveBeenCalledWith(disputeId);
      expect(dispute).toEqual(existingDispute);
    });

    it('should return null if dispute not found', async () => {
      const disputeId = 'dp_123';

      // Mock dispute not found
      mockDisputeRepository.findById.mockResolvedValueOnce(null);

      const dispute = await disputeService.getDisputeById(disputeId);

      expect(mockDisputeRepository.findById).toHaveBeenCalledWith(disputeId);
      expect(dispute).toBeNull();
    });
  });

  describe('getDisputesByPaymentIntentId', () => {
    it('should get disputes by payment intent ID', async () => {
      const paymentIntentId = 'pi_123';

      // Mock existing disputes
      const disputes: Dispute[] = [
        {
          id: 'dp_123',
          paymentIntentId: paymentIntentId,
          status: 'pending',
          reason: 'product_not_received',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'dp_456',
          paymentIntentId: paymentIntentId,
          status: 'resolved',
          reason: 'product_damaged',
          resolution: 'Partial refund issued',
          createdAt: new Date(),
          updatedAt: new Date(),
        }
      ];

      mockDisputeRepository.findByPaymentIntentId.mockResolvedValueOnce(disputes);

      const result = await disputeService.getDisputesByPaymentIntentId(paymentIntentId);

      expect(mockDisputeRepository.findByPaymentIntentId).toHaveBeenCalledWith(paymentIntentId);
      expect(result).toEqual(disputes);
    });
  });
});