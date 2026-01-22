import { PayoutServiceImpl } from '../../src/application/services/PayoutServiceImpl';
import { PayoutRequestRepositoryImpl } from '../../src/infrastructure/repositories/PayoutRequestRepositoryImpl';
import { PayoutStatus } from '../../src/domain/models/PayoutRequest';

describe('PayoutService', () => {
  let payoutService: PayoutServiceImpl;
  let mockPayoutRequestRepository: jest.Mocked<PayoutRequestRepositoryImpl>;

  beforeEach(() => {
    mockPayoutRequestRepository = {
      findById: jest.fn(),
      findByCreatorId: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      updateStatus: jest.fn(),
      delete: jest.fn(),
      findPendingPayouts: jest.fn()
    } as any;

    payoutService = new PayoutServiceImpl(mockPayoutRequestRepository);
  });

  describe('getPayoutRequest', () => {
    it('should return a payout request when found', async () => {
      const mockPayoutRequest = {
        id: '1',
        creatorId: 'creator1',
        amount: 100.00,
        currency: 'INR',
        status: PayoutStatus.PENDING,
        scheduledAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockPayoutRequestRepository.findById.mockResolvedValue(mockPayoutRequest);

      const result = await payoutService.getPayoutRequest('1');

      expect(result).toEqual(mockPayoutRequest);
      expect(mockPayoutRequestRepository.findById).toHaveBeenCalledWith('1');
    });
  });

  describe('getPayoutRequestsByCreator', () => {
    it('should return payout requests for a creator', async () => {
      const mockPayoutRequests = [
        {
          id: '1',
          creatorId: 'creator1',
          amount: 100.00,
          currency: 'INR',
          status: PayoutStatus.PENDING,
          scheduledAt: new Date(),
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: '2',
          creatorId: 'creator1',
          amount: 200.00,
          currency: 'INR',
          status: PayoutStatus.PROCESSING,
          scheduledAt: new Date(),
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      mockPayoutRequestRepository.findByCreatorId.mockResolvedValue(mockPayoutRequests);

      const result = await payoutService.getPayoutRequestsByCreator('creator1');

      expect(result).toEqual(mockPayoutRequests);
      expect(mockPayoutRequestRepository.findByCreatorId).toHaveBeenCalledWith('creator1');
    });
  });

  describe('createPayoutRequest', () => {
    it('should create a new payout request', async () => {
      const mockPayoutRequest = {
        id: '1',
        creatorId: 'creator1',
        amount: 100.00,
        currency: 'INR',
        status: PayoutStatus.PENDING,
        scheduledAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockPayoutRequestRepository.create.mockResolvedValue(mockPayoutRequest);

      const result = await payoutService.createPayoutRequest('creator1', 100.00, 'INR');

      expect(result).toEqual(mockPayoutRequest);
      expect(mockPayoutRequestRepository.create).toHaveBeenCalledWith({
        creatorId: 'creator1',
        amount: 100.00,
        currency: 'INR',
        status: PayoutStatus.PENDING,
        scheduledAt: expect.any(Date)
      });
    });
  });

  describe('updatePayoutStatus', () => {
    it('should update payout status', async () => {
      const mockPayoutRequest = {
        id: '1',
        creatorId: 'creator1',
        amount: 100.00,
        currency: 'INR',
        status: PayoutStatus.COMPLETED,
        scheduledAt: new Date(),
        processedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockPayoutRequestRepository.updateStatus.mockResolvedValue(mockPayoutRequest);

      const result = await payoutService.updatePayoutStatus('1', PayoutStatus.COMPLETED);

      expect(result).toEqual(mockPayoutRequest);
      expect(mockPayoutRequestRepository.updateStatus).toHaveBeenCalledWith('1', PayoutStatus.COMPLETED, undefined);
    });

    it('should update payout status with failure reason', async () => {
      const mockPayoutRequest = {
        id: '1',
        creatorId: 'creator1',
        amount: 100.00,
        currency: 'INR',
        status: PayoutStatus.FAILED,
        scheduledAt: new Date(),
        processedAt: new Date(),
        failureReason: 'Insufficient funds',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockPayoutRequestRepository.updateStatus.mockResolvedValue(mockPayoutRequest);

      const result = await payoutService.updatePayoutStatus('1', PayoutStatus.FAILED, 'Insufficient funds');

      expect(result).toEqual(mockPayoutRequest);
      expect(mockPayoutRequestRepository.updateStatus).toHaveBeenCalledWith('1', PayoutStatus.FAILED, 'Insufficient funds');
    });
  });

  describe('deletePayoutRequest', () => {
    it('should delete a payout request', async () => {
      mockPayoutRequestRepository.delete.mockResolvedValue(true);

      const result = await payoutService.deletePayoutRequest('1');

      expect(result).toBe(true);
      expect(mockPayoutRequestRepository.delete).toHaveBeenCalledWith('1');
    });
  });

  describe('processPayouts', () => {
    it('should process pending payouts', async () => {
      const mockPayoutRequests = [
        {
          id: '1',
          creatorId: 'creator1',
          amount: 100.00,
          currency: 'INR',
          status: PayoutStatus.PENDING,
          scheduledAt: new Date(),
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: '2',
          creatorId: 'creator2',
          amount: 200.00,
          currency: 'INR',
          status: PayoutStatus.PENDING,
          scheduledAt: new Date(),
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      mockPayoutRequestRepository.findPendingPayouts.mockResolvedValue(mockPayoutRequests);
      mockPayoutRequestRepository.updateStatus.mockResolvedValue({} as any);

      await payoutService.processPayouts();

      expect(mockPayoutRequestRepository.findPendingPayouts).toHaveBeenCalled();
      expect(mockPayoutRequestRepository.updateStatus).toHaveBeenCalledWith('1', PayoutStatus.COMPLETED);
      expect(mockPayoutRequestRepository.updateStatus).toHaveBeenCalledWith('2', PayoutStatus.COMPLETED);
      expect(mockPayoutRequestRepository.updateStatus).toHaveBeenCalledTimes(2);
    });

    it('should handle payout processing errors', async () => {
      const mockPayoutRequests = [
        {
          id: '1',
          creatorId: 'creator1',
          amount: 100.00,
          currency: 'INR',
          status: PayoutStatus.PENDING,
          scheduledAt: new Date(),
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      mockPayoutRequestRepository.findPendingPayouts.mockResolvedValue(mockPayoutRequests);
      // Mock the payment processing to throw an error
      mockPayoutRequestRepository.updateStatus.mockImplementationOnce((id, status, reason) => {
        if (id === '1' && status === PayoutStatus.COMPLETED) {
          return Promise.reject(new Error('Payment gateway error'));
        }
        return Promise.resolve({} as any);
      });

      await payoutService.processPayouts();

      expect(mockPayoutRequestRepository.findPendingPayouts).toHaveBeenCalled();
      expect(mockPayoutRequestRepository.updateStatus).toHaveBeenCalledWith('1', PayoutStatus.FAILED, 'Payment gateway error');
    });
  });
});