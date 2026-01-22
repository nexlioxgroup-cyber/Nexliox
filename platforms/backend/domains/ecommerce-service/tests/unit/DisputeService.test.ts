import { DisputeService } from '../../src/application/services/DisputeService';
import { Dispute, DisputeType, DisputeResolution } from '../../src/domain/models/Dispute';
import { Order, OrderStatus } from '../../src/domain/models/Order';

// Mock repositories
const mockDisputeRepository = {
  save: jest.fn(),
  findById: jest.fn(),
  findByOrderId: jest.fn(),
  findByUserId: jest.fn(),
  findUnresolved: jest.fn(),
  updateResolution: jest.fn()
};

const mockOrderRepository = {
  findById: jest.fn()
};

describe('DisputeService', () => {
  let disputeService: DisputeService;

  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
    
    // Create a new instance of DisputeService with mock repositories
    disputeService = new DisputeService(
      mockDisputeRepository as any,
      mockOrderRepository as any
    );
  });

  describe('createDispute', () => {
    it('should create a new dispute successfully', async () => {
      // Arrange
      const disputeData = {
        orderId: 'order1',
        userId: 'user1',
        type: DisputeType.Quality,
        description: 'Product quality is not as described'
      };

      const mockOrder = new Order(
        'order1',
        'user1',
        'product1',
        2,
        199.98,
        OrderStatus.Placed,
        null,
        null,
        new Date(),
        new Date()
      );

      mockOrderRepository.findById.mockResolvedValue(mockOrder);
      mockDisputeRepository.save.mockResolvedValue(undefined);

      // Act
      const result = await disputeService.createDispute(disputeData);

      // Assert
      expect(result).toBeInstanceOf(Dispute);
      expect(result.orderId).toBe(disputeData.orderId);
      expect(result.userId).toBe(disputeData.userId);
      expect(result.type).toBe(disputeData.type);
      expect(result.description).toBe(disputeData.description);
      expect(result.resolution).toBeNull();
      expect(result.resolvedAt).toBeNull();
      expect(mockOrderRepository.findById).toHaveBeenCalledWith(disputeData.orderId);
      expect(mockDisputeRepository.save).toHaveBeenCalledWith(result);
    });

    it('should throw an error if order is not found', async () => {
      // Arrange
      const disputeData = {
        orderId: 'nonexistent',
        userId: 'user1',
        type: DisputeType.Quality,
        description: 'Product quality is not as described'
      };

      mockOrderRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(disputeService.createDispute(disputeData))
        .rejects
        .toThrow('Order not found');
    });
  });

  describe('resolveDispute', () => {
    it('should resolve a dispute successfully', async () => {
      // Arrange
      const disputeId = 'dispute1';
      const resolution = DisputeResolution.Refund;

      const existingDispute = new Dispute(
        disputeId,
        'order1',
        'user1',
        DisputeType.Quality,
        null,
        'Product quality is not as described',
        new Date(),
        null
      );

      mockDisputeRepository.findById.mockResolvedValue(existingDispute);
      mockDisputeRepository.save.mockResolvedValue(undefined);

      // Act
      const result = await disputeService.resolveDispute(disputeId, resolution);

      // Assert
      expect(result.resolution).toBe(resolution);
      expect(result.resolvedAt).not.toBeNull();
      expect(mockDisputeRepository.findById).toHaveBeenCalledWith(disputeId);
      expect(mockDisputeRepository.save).toHaveBeenCalledWith(result);
    });

    it('should throw an error if dispute is not found', async () => {
      // Arrange
      const disputeId = 'nonexistent';
      const resolution = DisputeResolution.Refund;

      mockDisputeRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(disputeService.resolveDispute(disputeId, resolution))
        .rejects
        .toThrow('Dispute not found');
    });

    it('should throw an error if dispute is already resolved', async () => {
      // Arrange
      const disputeId = 'dispute1';
      const resolution = DisputeResolution.Refund;

      const existingDispute = new Dispute(
        disputeId,
        'order1',
        'user1',
        DisputeType.Quality,
        DisputeResolution.Replacement,
        'Product quality is not as described',
        new Date(),
        new Date()
      );

      mockDisputeRepository.findById.mockResolvedValue(existingDispute);

      // Act & Assert
      await expect(disputeService.resolveDispute(disputeId, resolution))
        .rejects
        .toThrow('Dispute is already resolved');
    });
  });

  describe('getDispute', () => {
    it('should return a dispute if found', async () => {
      // Arrange
      const disputeId = 'dispute1';
      const mockDispute = new Dispute(
        disputeId,
        'order1',
        'user1',
        DisputeType.Quality,
        null,
        'Product quality is not as described',
        new Date(),
        null
      );

      mockDisputeRepository.findById.mockResolvedValue(mockDispute);

      // Act
      const result = await disputeService.getDispute(disputeId);

      // Assert
      expect(result).toBe(mockDispute);
      expect(mockDisputeRepository.findById).toHaveBeenCalledWith(disputeId);
    });

    it('should return null if dispute is not found', async () => {
      // Arrange
      const disputeId = 'nonexistent';
      mockDisputeRepository.findById.mockResolvedValue(null);

      // Act
      const result = await disputeService.getDispute(disputeId);

      // Assert
      expect(result).toBeNull();
      expect(mockDisputeRepository.findById).toHaveBeenCalledWith(disputeId);
    });
  });
});