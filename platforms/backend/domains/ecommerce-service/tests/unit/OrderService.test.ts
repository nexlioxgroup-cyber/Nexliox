import { OrderService } from '../../src/application/services/OrderService';
import { Order, OrderStatus } from '../../src/domain/models/Order';
import { Product } from '../../src/domain/models/Product';
import { InventoryLock } from '../../src/domain/models/InventoryLock';

// Mock repositories
const mockOrderRepository = {
  save: jest.fn(),
  findById: jest.fn(),
  findByUserId: jest.fn(),
  findByProductId: jest.fn(),
  findBySellerId: jest.fn(),
  findByStatus: jest.fn(),
  updateStatus: jest.fn(),
  delete: jest.fn()
};

const mockProductRepository = {
  findById: jest.fn(),
  save: jest.fn(),
  updateInventory: jest.fn()
};

const mockInventoryLockRepository = {
  save: jest.fn(),
  findById: jest.fn(),
  findByProductId: jest.fn(),
  delete: jest.fn()
};

const mockOrderEventRepository = {
  save: jest.fn()
};

const mockInventoryService = {
  createInventoryLock: jest.fn()
};

describe('OrderService', () => {
  let orderService: OrderService;

  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
    
    // Create a new instance of OrderService with mock repositories
    orderService = new OrderService(
      mockOrderRepository as any,
      mockProductRepository as any,
      mockInventoryLockRepository as any,
      mockOrderEventRepository as any,
      mockInventoryService as any
    );
  });

  describe('createOrder', () => {
    it('should create a new order successfully', async () => {
      // Arrange
      const orderData = {
        userId: 'user1',
        productId: 'product1',
        qty: 2,
        amount: 199.98
      };

      const mockProduct = new Product(
        'product1',
        'Test Product',
        'Test Description',
        ['image1.jpg'],
        99.99,
        10,
        0.9,
        'category1',
        'seller1',
        new Date(),
        new Date()
      );

      mockProductRepository.findById.mockResolvedValue(mockProduct);
      mockInventoryService.createInventoryLock.mockResolvedValue(new InventoryLock(
        'lock1',
        'product1',
        2,
        null,
        new Date(Date.now() + 3600000),
        new Date()
      ));
      mockInventoryLockRepository.save.mockResolvedValue(undefined);
      mockOrderRepository.save.mockResolvedValue(undefined);
      mockOrderEventRepository.save.mockResolvedValue(undefined);

      // Act
      const result = await orderService.createOrder(orderData);

      // Assert
      expect(result).toBeInstanceOf(Order);
      expect(result.userId).toBe(orderData.userId);
      expect(result.productId).toBe(orderData.productId);
      expect(result.qty).toBe(orderData.qty);
      expect(result.amount).toBe(orderData.amount);
      expect(result.status).toBe(OrderStatus.Placed);
      expect(mockProductRepository.findById).toHaveBeenCalledWith(orderData.productId);
      expect(mockInventoryLockRepository.save).toHaveBeenCalled();
      expect(mockOrderRepository.save).toHaveBeenCalledWith(result);
      expect(mockOrderEventRepository.save).toHaveBeenCalled();
    });

    it('should throw an error if product is not found', async () => {
      // Arrange
      const orderData = {
        userId: 'user1',
        productId: 'nonexistent',
        qty: 2,
        amount: 199.98
      };

      mockProductRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(orderService.createOrder(orderData))
        .rejects
        .toThrow('Product not found');
    });

    it('should throw an error if insufficient inventory', async () => {
      // Arrange
      const orderData = {
        userId: 'user1',
        productId: 'product1',
        qty: 15,
        amount: 1499.85
      };

      const mockProduct = new Product(
        'product1',
        'Test Product',
        'Test Description',
        ['image1.jpg'],
        99.99,
        10,
        0.9,
        'category1',
        'seller1',
        new Date(),
        new Date()
      );

      mockProductRepository.findById.mockResolvedValue(mockProduct);
      mockInventoryService.createInventoryLock.mockRejectedValue(new Error('Insufficient inventory'));

      // Act & Assert
      await expect(orderService.createOrder(orderData))
        .rejects
        .toThrow('Insufficient inventory');
    });
  });

  describe('confirmOrder', () => {
    it('should confirm an order successfully', async () => {
      // Arrange
      const orderId = 'order1';
      const paymentRef = 'payment123';

      const existingOrder = new Order(
        orderId,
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

      mockOrderRepository.findById.mockResolvedValue(existingOrder);
      mockOrderRepository.save.mockResolvedValue(undefined);
      mockOrderEventRepository.save.mockResolvedValue(undefined);

      // Act
      const result = await orderService.confirmOrder(orderId, paymentRef);

      // Assert
      expect(result.status).toBe(OrderStatus.Confirmed);
      expect(result.paymentRef).toBe(paymentRef);
      expect(mockOrderRepository.findById).toHaveBeenCalledWith(orderId);
      expect(mockOrderRepository.save).toHaveBeenCalledWith(result);
      expect(mockOrderEventRepository.save).toHaveBeenCalled();
    });

    it('should throw an error if order is not found', async () => {
      // Arrange
      const orderId = 'nonexistent';
      const paymentRef = 'payment123';

      mockOrderRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(orderService.confirmOrder(orderId, paymentRef))
        .rejects
        .toThrow('Order not found');
    });

    it('should throw an error if order cannot be confirmed', async () => {
      // Arrange
      const orderId = 'order1';
      const paymentRef = 'payment123';

      const existingOrder = new Order(
        orderId,
        'user1',
        'product1',
        2,
        199.98,
        OrderStatus.Shipped,
        'payment123',
        null,
        new Date(),
        new Date()
      );

      mockOrderRepository.findById.mockResolvedValue(existingOrder);

      // Act & Assert
      await expect(orderService.confirmOrder(orderId, paymentRef))
        .rejects
        .toThrow('Order cannot be confirmed in current status');
    });
  });

  describe('cancelOrder', () => {
    it('should cancel an order successfully', async () => {
      // Arrange
      const orderId = 'order1';

      const existingOrder = new Order(
        orderId,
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

      const mockInventoryLock = new InventoryLock(
        'lock1',
        'product1',
        2,
        orderId,
        new Date(Date.now() + 3600000),
        new Date()
      );

      mockOrderRepository.findById.mockResolvedValue(existingOrder);
      mockInventoryLockRepository.findByProductId.mockResolvedValue([mockInventoryLock]);
      mockInventoryLockRepository.delete.mockResolvedValue(undefined);
      mockOrderRepository.save.mockResolvedValue(undefined);
      mockOrderEventRepository.save.mockResolvedValue(undefined);

      // Act
      const result = await orderService.cancelOrder(orderId);

      // Assert
      expect(result.status).toBe(OrderStatus.Cancelled);
      expect(mockOrderRepository.findById).toHaveBeenCalledWith(orderId);
      expect(mockInventoryLockRepository.findByProductId).toHaveBeenCalledWith('product1');
      expect(mockInventoryLockRepository.delete).toHaveBeenCalledWith('lock1');
      expect(mockOrderRepository.save).toHaveBeenCalledWith(result);
      expect(mockOrderEventRepository.save).toHaveBeenCalled();
    });

    it('should throw an error if order is not found', async () => {
      // Arrange
      const orderId = 'nonexistent';

      mockOrderRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(orderService.cancelOrder(orderId))
        .rejects
        .toThrow('Order not found');
    });

    it('should throw an error if order cannot be cancelled', async () => {
      // Arrange
      const orderId = 'order1';

      const existingOrder = new Order(
        orderId,
        'user1',
        'product1',
        2,
        199.98,
        OrderStatus.Delivered,
        'payment123',
        'delivery123',
        new Date(),
        new Date()
      );

      mockOrderRepository.findById.mockResolvedValue(existingOrder);

      // Act & Assert
      await expect(orderService.cancelOrder(orderId))
        .rejects
        .toThrow('Order cannot be cancelled in current status');
    });
  });
});