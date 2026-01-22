import { AdvancedDisputeServiceImpl, Evidence } from '../../src/application/services/AdvancedDisputeService';
import { PaymentIntent } from '../../src/domain/models/PaymentIntent';
import { AdvancedDispute } from '../../src/domain/models/AdvancedDispute';

describe('AdvancedDisputeServiceImpl', () => {
  let advancedDisputeService: AdvancedDisputeServiceImpl;
  let mockDisputeRepository: any;
  let mockPaymentIntentRepository: any;
  let mockLedgerService: any;
  let mockAuditLogRepository: any;
  let mockNotificationService: any;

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
    mockNotificationService = { 
      sendDisputeCreated: jest.fn(),
      sendDisputeResolved: jest.fn(),
      sendDisputeRejected: jest.fn()
    };
    mockAuditLogRepository = {
      save: jest.fn()
    };

    // Create advanced dispute service with mocks
    advancedDisputeService = new AdvancedDisputeServiceImpl(
      mockDisputeRepository,
      mockPaymentIntentRepository,
      mockLedgerService,
      mockNotificationService,
      mockAuditLogRepository
    );
  });

  describe('createAdvancedDispute', () => {
    it('should create a new advanced dispute', async () => {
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

      const dispute = await advancedDisputeService.createAdvancedDispute(paymentIntentId, reason, evidence);

      expect(mockPaymentIntentRepository.findById).toHaveBeenCalledWith(paymentIntentId);
      expect(mockDisputeRepository.save).toHaveBeenCalled();
      expect(dispute.paymentIntentId).toBe(paymentIntentId);
      expect(dispute.reason).toBe(reason);
      expect(dispute.evidence).toBe(evidence);
      expect(dispute.status).toBe('pending');
      expect(dispute.priority).toBe('low'); // Amount 1000 = $10, which is low priority
      expect(dispute.escalationLevel).toBe(0);
      expect(Array.isArray(dispute.evidenceIds)).toBe(true);
      expect(mockAuditLogRepository.save).toHaveBeenCalled();
      expect(mockNotificationService.sendDisputeCreated).toHaveBeenCalled();
    });

    it('should throw an error if payment intent not found', async () => {
      const paymentIntentId = 'pi_123';
      const reason = 'product_not_received';

      // Mock payment intent not found
      mockPaymentIntentRepository.findById.mockResolvedValueOnce(null);

      await expect(advancedDisputeService.createAdvancedDispute(paymentIntentId, reason))
        .rejects.toThrow(`Payment intent with ID ${paymentIntentId} not found`);

      expect(mockPaymentIntentRepository.findById).toHaveBeenCalledWith(paymentIntentId);
      expect(mockDisputeRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('submitEvidence', () => {
    it('should submit evidence for a dispute', async () => {
      const disputeId = 'dp_123';
      const evidence: Evidence = {
        id: 'ev_123',
        type: 'document',
        url: 'https://example.com/evidence.pdf',
        description: 'Proof of delivery',
        uploadedAt: new Date(),
        uploadedBy: 'user_123'
      };

      // Mock existing dispute
      const existingDispute: any = {
        id: disputeId,
        paymentIntentId: 'pi_123',
        status: 'pending',
        reason: 'product_not_received',
        evidenceIds: [],
        escalationLevel: 0,
        priority: 'medium',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockDisputeRepository.findById.mockResolvedValueOnce(existingDispute);
      mockDisputeRepository.save.mockResolvedValueOnce(undefined);

      const updatedDispute = await advancedDisputeService.submitEvidence(disputeId, evidence);

      expect(mockDisputeRepository.findById).toHaveBeenCalledWith(disputeId);
      expect(mockDisputeRepository.save).toHaveBeenCalled();
      expect(updatedDispute.evidenceIds).toContain('ev_123');
      expect(mockAuditLogRepository.save).toHaveBeenCalled();
      expect(mockNotificationService.sendDisputeCreated).toHaveBeenCalled();
    });

    it('should throw an error if dispute not found', async () => {
      const disputeId = 'dp_123';
      const evidence: Evidence = {
        id: 'ev_123',
        type: 'document',
        url: 'https://example.com/evidence.pdf',
        description: 'Proof of delivery',
        uploadedAt: new Date(),
        uploadedBy: 'user_123'
      };

      // Mock dispute not found
      mockDisputeRepository.findById.mockResolvedValueOnce(null);

      await expect(advancedDisputeService.submitEvidence(disputeId, evidence))
        .rejects.toThrow(`Dispute with ID ${disputeId} not found`);

      expect(mockDisputeRepository.findById).toHaveBeenCalledWith(disputeId);
      expect(mockDisputeRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('escalateDispute', () => {
    it('should escalate a dispute', async () => {
      const disputeId = 'dp_123';

      // Mock existing dispute
      const existingDispute: any = {
        id: disputeId,
        paymentIntentId: 'pi_123',
        status: 'pending',
        reason: 'product_not_received',
        evidenceIds: [],
        escalationLevel: 0,
        priority: 'medium',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockDisputeRepository.findById.mockResolvedValueOnce(existingDispute);
      mockDisputeRepository.save.mockResolvedValueOnce(undefined);

      const escalatedDispute = await advancedDisputeService.escalateDispute(disputeId, 'Customer requested escalation');

      expect(mockDisputeRepository.findById).toHaveBeenCalledWith(disputeId);
      expect(mockDisputeRepository.save).toHaveBeenCalled();
      expect(escalatedDispute.escalationLevel).toBe(1);
      expect(escalatedDispute.priority).toBe('high');
      expect(mockAuditLogRepository.save).toHaveBeenCalled();
      expect(mockNotificationService.sendDisputeCreated).toHaveBeenCalled();
    });

    it('should throw an error if dispute not found', async () => {
      const disputeId = 'dp_123';

      // Mock dispute not found
      mockDisputeRepository.findById.mockResolvedValueOnce(null);

      await expect(advancedDisputeService.escalateDispute(disputeId, 'Customer requested escalation'))
        .rejects.toThrow(`Dispute with ID ${disputeId} not found`);

      expect(mockDisputeRepository.findById).toHaveBeenCalledWith(disputeId);
      expect(mockDisputeRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('updateDisputePriority', () => {
    it('should update dispute priority', async () => {
      const disputeId = 'dp_123';

      // Mock existing dispute
      const existingDispute: any = {
        id: disputeId,
        paymentIntentId: 'pi_123',
        status: 'pending',
        reason: 'product_not_received',
        evidenceIds: [],
        escalationLevel: 0,
        priority: 'medium',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockDisputeRepository.findById.mockResolvedValueOnce(existingDispute);
      mockDisputeRepository.save.mockResolvedValueOnce(undefined);

      const updatedDispute = await advancedDisputeService.updateDisputePriority(disputeId, 'high');

      expect(mockDisputeRepository.findById).toHaveBeenCalledWith(disputeId);
      expect(mockDisputeRepository.save).toHaveBeenCalled();
      expect(updatedDispute.priority).toBe('high');
      expect(mockAuditLogRepository.save).toHaveBeenCalled();
    });

    it('should throw an error if dispute not found', async () => {
      const disputeId = 'dp_123';

      // Mock dispute not found
      mockDisputeRepository.findById.mockResolvedValueOnce(null);

      await expect(advancedDisputeService.updateDisputePriority(disputeId, 'high'))
        .rejects.toThrow(`Dispute with ID ${disputeId} not found`);

      expect(mockDisputeRepository.findById).toHaveBeenCalledWith(disputeId);
      expect(mockDisputeRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('cancelDispute', () => {
    it('should cancel a dispute', async () => {
      const disputeId = 'dp_123';

      // Mock existing dispute
      const existingDispute: any = {
        id: disputeId,
        paymentIntentId: 'pi_123',
        status: 'pending',
        reason: 'product_not_received',
        evidenceIds: [],
        escalationLevel: 0,
        priority: 'medium',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockDisputeRepository.findById.mockResolvedValueOnce(existingDispute);
      mockDisputeRepository.save.mockResolvedValueOnce(undefined);

      const cancelledDispute = await advancedDisputeService.cancelDispute(disputeId, 'Customer changed mind');

      expect(mockDisputeRepository.findById).toHaveBeenCalledWith(disputeId);
      expect(mockDisputeRepository.save).toHaveBeenCalled();
      expect(cancelledDispute.status).toBe('rejected');
      expect(cancelledDispute.resolution).toBe('Cancelled by user');
      expect(mockAuditLogRepository.save).toHaveBeenCalled();
      expect(mockNotificationService.sendDisputeRejected).toHaveBeenCalled();
    });

    it('should throw an error if dispute not found', async () => {
      const disputeId = 'dp_123';

      // Mock dispute not found
      mockDisputeRepository.findById.mockResolvedValueOnce(null);

      await expect(advancedDisputeService.cancelDispute(disputeId, 'Customer changed mind'))
        .rejects.toThrow(`Dispute with ID ${disputeId} not found`);

      expect(mockDisputeRepository.findById).toHaveBeenCalledWith(disputeId);
      expect(mockDisputeRepository.save).not.toHaveBeenCalled();
    });
  });
});