import { OrderService } from '../../src/application/services/OrderService';
import { OrderRepositoryImpl } from '../../src/infrastructure/repositories/OrderRepositoryImpl';
import { ProductRepositoryImpl } from '../../src/infrastructure/repositories/ProductRepositoryImpl';
import { InventoryLockRepositoryImpl } from '../../src/infrastructure/repositories/InventoryLockRepositoryImpl';
import { OrderEventRepositoryImpl } from '../../src/infrastructure/repositories/OrderEventRepositoryImpl';
import { Order, OrderStatus } from '../../src/domain/models/Order';
import { OrderEvent, OrderEventType } from '../../src/domain/models/OrderEvent';
import { InventoryService } from '../../src/application/services/InventoryService';
import { Product } from '../../src/domain/models/Product';
import { InventoryLock } from '../../src/domain/models/InventoryLock';
import { DatabaseConnection } from '../../src/infrastructure/database/DatabaseConnection';

describe('OrderService Integration', () => {
  let orderService: OrderService;
  let orderRepository: OrderRepositoryImpl;
  let productRepository: ProductRepositoryImpl;
  let inventoryLockRepository: InventoryLockRepositoryImpl;
  let orderEventRepository: OrderEventRepositoryImpl;
  let inventoryService: InventoryService;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();

    // Initialize repositories
    orderRepository = new OrderRepositoryImpl();
    productRepository = new ProductRepositoryImpl();
    inventoryLockRepository = new InventoryLockRepositoryImpl();
    orderEventRepository = new OrderEventRepositoryImpl();
    
    // Initialize services
    inventoryService = new InventoryService(inventoryLockRepository, productRepository);
    orderService = new OrderService(
      orderRepository,
      productRepository,
      inventoryLockRepository,
      orderEventRepository,
      inventoryService
    );
  });

  describe('createOrder', () => {
    it('should create an order successfully', async () => {
      const orderData = {
        userId: 'buyer-1',
        productId: 'product-1',
        qty: 2,
        amount: 199.98
      };
      
      // First create the required product
      await createProduct('product-1');
      
      // Mock product repository
      const mockProduct = {
        id: 'product-1',
        sellerId: 'seller-1',
        name: 'Test Product',
        description: 'This is a test product',
        price: 99.99,
        currency: 'USD',
        inventoryCount: 10,
        category: 'electronics',
        mediaRefs: ['s3://bucket/image1.jpg'],
        status: 'active',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      // Mock the product repository findById method
      jest.spyOn(productRepository, 'findById').mockResolvedValue(mockProduct as any);

      const order = await orderService.createOrder(orderData);

      expect(order).toBeDefined();
      expect(order.userId).toBe(orderData.userId);
      expect(order.productId).toBe(orderData.productId);
      expect(order.qty).toBe(orderData.qty);
      expect(order.amount).toBe(orderData.amount);
      expect(order.status).toBe(OrderStatus.Placed);
    });

    it('should throw an error if product is not found', async () => {
      const orderData = {
        userId: 'buyer-1',
        productId: 'non-existent-product',
        qty: 1,
        amount: 99.99
      };

      // Mock the product repository findById method to return null
      jest.spyOn(productRepository, 'findById').mockResolvedValue(null);

      await expect(
        orderService.createOrder(orderData)
      ).rejects.toThrow('Product not found');
    });

    it('should throw an error if insufficient inventory', async () => {
      const orderData = {
        userId: 'buyer-1',
        productId: 'product-1',
        qty: 15, // More than available inventory
        amount: 1499.85
      };

      // Mock product repository with insufficient inventory
      const mockProduct = {
        id: 'product-1',
        sellerId: 'seller-1',
        name: 'Test Product',
        description: 'Product description',
        price: 99.99,
        currency: 'USD',
        inventoryCount: 10,
        category: 'electronics',
        mediaRefs: [],
        status: 'active',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      // Mock the product repository findById method
      jest.spyOn(productRepository, 'findById').mockResolvedValue(mockProduct as any);

      await expect(
        orderService.createOrder(orderData)
      ).rejects.toThrow('Insufficient inventory');
    });
  });

  describe('confirmOrder', () => {
    it('should confirm an order successfully', async () => {
      const orderId = 'order-1';
      const paymentRef = 'payment-1';
      
      // First create the required product
      await createProduct('product-1');
      
      const originalOrder = new Order(
        orderId,
        'buyer-1',
        'product-1',
        2,
        199.98,
        OrderStatus.Placed,
        null,
        null,
        new Date(),
        new Date()
      );

      // Save the order to the repository first
      await orderRepository.save(originalOrder);
      
      // Create an inventory lock for the order
      const inventoryLock = new InventoryLock(
        `lock_${orderId}`,
        'product-1',
        2,
        null, // No order ID yet
        new Date(Date.now() + 15 * 60 * 1000), // Expires in 15 minutes
        new Date()
      );
      await inventoryLockRepository.save(inventoryLock);

      const order = await orderService.confirmOrder(orderId, paymentRef);

      expect(order).toBeDefined();
      expect(order.id).toBe(orderId);
      expect(order.status).toBe(OrderStatus.Confirmed);
      expect(order.paymentRef).toBe(paymentRef);
    });

    it('should throw an error if order is not found', async () => {
      const orderId = 'non-existent-order';
      const paymentRef = 'payment-1';

      await expect(
        orderService.confirmOrder(orderId, paymentRef)
      ).rejects.toThrow('Order not found');
    });

    it('should throw an error if order cannot be confirmed', async () => {
      const orderId = 'order-1';
      const paymentRef = 'payment-1';
      
      // First create the required product
      await createProduct('product-1');
      
      const originalOrder = new Order(
        orderId,
        'buyer-1',
        'product-1',
        2,
        199.98,
        OrderStatus.Cancelled, // Already cancelled, cannot be confirmed
        null,
        null,
        new Date(),
        new Date()
      );

      // Save the order to the repository first
      await orderRepository.save(originalOrder);

      await expect(
        orderService.confirmOrder(orderId, paymentRef)
      ).rejects.toThrow('Order cannot be confirmed in current status');
    });
  });

  describe('cancelOrder', () => {
    it('should cancel an order successfully', async () => {
      const orderId = 'order-1';
      
      // First create the required product
      await createProduct('product-1');
      
      const originalOrder = new Order(
        orderId,
        'buyer-1',
        'product-1',
        2,
        199.98,
        OrderStatus.Placed,
        null,
        null,
        new Date(),
        new Date()
      );

      // Save the order to the repository first
      await orderRepository.save(originalOrder);
      
      // Create an inventory lock for the order
      const inventoryLock = new InventoryLock(
        `lock_${orderId}`,
        'product-1',
        2,
        orderId, // Associate with the order
        new Date(Date.now() + 15 * 60 * 1000), // Expires in 15 minutes
        new Date()
      );
      await inventoryLockRepository.save(inventoryLock);

      const order = await orderService.cancelOrder(orderId);

      expect(order).toBeDefined();
      expect(order.id).toBe(orderId);
      expect(order.status).toBe(OrderStatus.Cancelled);
    });

    it('should throw an error if order cannot be cancelled', async () => {
      const orderId = 'order-1';
      
      // First create the required product
      await createProduct('product-1');
    
      const originalOrder = new Order(
        orderId,
        'buyer-1',
        'product-1',
        2,
        199.98,
        OrderStatus.Delivered, // Already delivered, cannot be cancelled
        'payment-1',
        'delivery-1',
        new Date(),
        new Date()
      );

      // Save the order to the repository first
      await orderRepository.save(originalOrder);

      await expect(
        orderService.cancelOrder(orderId)
      ).rejects.toThrow('Order cannot be cancelled in current status');
    });
  });

  // Helper function to create a product
  async function createProduct(productId: string, sellerId: string = 'seller-1'): Promise<Product> {
    // First create seller profile if it doesn't exist
    await createSellerProfile(sellerId);
    
    const product = new Product(
      productId,
      `Product ${productId}`,
      `Description for ${productId}`,
      [],
      99.99,
      10,
      0.9,
      'category-1',
      sellerId,
      new Date(),
      new Date()
    );
    await productRepository.save(product);
    return product;
  }

  // Helper function to create a seller profile
  async function createSellerProfile(sellerId: string = 'seller-1'): Promise<void> {
    const dbConnection = DatabaseConnection.getInstance();
    const db = dbConnection.getDatabaseService();
    
    const query = `
      INSERT INTO seller_profiles (id, user_id, kyc_level, rating, status, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      ON CONFLICT (id) 
      DO UPDATE SET
        user_id = EXCLUDED.user_id,
        kyc_level = EXCLUDED.kyc_level,
        rating = EXCLUDED.rating,
        status = EXCLUDED.status,
        updated_at = EXCLUDED.updated_at
    `;
    
    const values = [
      sellerId,
      sellerId,
      'VERIFIED',
      4.5,
      'ACTIVE',
      new Date(),
      new Date()
    ];
    
    await db.query(query, values);
  }
});