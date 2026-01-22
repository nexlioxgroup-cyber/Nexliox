import { OrderRepositoryImpl } from '../../src/infrastructure/repositories/OrderRepositoryImpl';
import { ProductRepositoryImpl } from '../../src/infrastructure/repositories/ProductRepositoryImpl';
import { Order, OrderStatus } from '../../src/domain/models/Order';
import { Product } from '../../src/domain/models/Product';
import { DatabaseConnection } from '../../src/infrastructure/database/DatabaseConnection';
import { DatabaseService } from '../../src/infrastructure/database/DatabaseService';

describe('OrderRepositoryImpl', () => {
  let orderRepository: OrderRepositoryImpl;
  let productRepository: ProductRepositoryImpl;
  let dbService: DatabaseService;

  beforeAll(async () => {
    // Initialize database connection
    const dbConnection = DatabaseConnection.getInstance();
    dbService = dbConnection.getDatabaseService();
    
    // Create repository instances
    orderRepository = new OrderRepositoryImpl();
    productRepository = new ProductRepositoryImpl();
  });

  beforeEach(async () => {
    // Clean up database before each test
    await dbService.query('DELETE FROM orders');
    await dbService.query('DELETE FROM products');
  });

  afterAll(async () => {
    // Clean up database after all tests
    await dbService.query('DELETE FROM orders');
    await dbService.query('DELETE FROM products');
  });

  // Helper function to create a product
  async function createProduct(productId: string): Promise<Product> {
    const product = new Product(
      productId,
      `Product ${productId}`,
      `Description for ${productId}`,
      [],
      99.99,
      10,
      0.9,
      'category-1',
      'seller-1',
      new Date(),
      new Date()
    );
    await productRepository.save(product);
    return product;
  }

  describe('save', () => {
    it('should save a new order to the database', async () => {
      // Arrange
      // Create the product first
      await createProduct('product_123');
      
      const order = new Order(
        'order_123',
        'user_123',
        'product_123',
        2,
        199.98,
        OrderStatus.Placed,
        null,
        null,
        new Date(),
        new Date()
      );

      // Act
      await orderRepository.save(order);

      // Assert
      const savedOrder = await orderRepository.findById('order_123');
      expect(savedOrder).not.toBeNull();
      expect(savedOrder!.id).toBe('order_123');
      expect(savedOrder!.userId).toBe('user_123');
      expect(savedOrder!.productId).toBe('product_123');
      expect(savedOrder!.qty).toBe(2);
      expect(savedOrder!.amount).toBe(199.98);
      expect(savedOrder!.status).toBe(OrderStatus.Placed);
    });

    it('should update an existing order', async () => {
      // Arrange
      // Create the product first
      await createProduct('product_123');
      
      const order = new Order(
        'order_123',
        'user_123',
        'product_123',
        2,
        199.98,
        OrderStatus.Placed,
        null,
        null,
        new Date(),
        new Date()
      );

      // Save initial order
      await orderRepository.save(order);

      // Update order
      order.status = OrderStatus.Confirmed;
      order.paymentRef = 'payment_123';

      // Act
      await orderRepository.save(order);

      // Assert
      const updatedOrder = await orderRepository.findById('order_123');
      expect(updatedOrder).not.toBeNull();
      expect(updatedOrder!.status).toBe(OrderStatus.Confirmed);
      expect(updatedOrder!.paymentRef).toBe('payment_123');
    });
  });

  describe('findById', () => {
    it('should find an order by ID', async () => {
      // Arrange
      // Create the product first
      await createProduct('product_123');
      
      const order = new Order(
        'order_123',
        'user_123',
        'product_123',
        2,
        199.98,
        OrderStatus.Placed,
        null,
        null,
        new Date(),
        new Date()
      );

      await orderRepository.save(order);

      // Act
      const foundOrder = await orderRepository.findById('order_123');

      // Assert
      expect(foundOrder).not.toBeNull();
      expect(foundOrder!.id).toBe('order_123');
      expect(foundOrder!.userId).toBe('user_123');
    });

    it('should return null for non-existent order', async () => {
      // Act
      const foundOrder = await orderRepository.findById('nonexistent');

      // Assert
      expect(foundOrder).toBeNull();
    });
  });

  describe('findByUserId', () => {
    it('should find orders by user ID', async () => {
      // Arrange
      // Create the products first
      await createProduct('product_123');
      await createProduct('product_456');
      
      const order1 = new Order(
        'order_123',
        'user_123',
        'product_123',
        2,
        199.98,
        OrderStatus.Placed,
        null,
        null,
        new Date(),
        new Date()
      );

      const order2 = new Order(
        'order_456',
        'user_123',
        'product_456',
        1,
        99.99,
        OrderStatus.Confirmed,
        'payment_456',
        null,
        new Date(),
        new Date()
      );

      await orderRepository.save(order1);
      await orderRepository.save(order2);

      // Act
      const orders = await orderRepository.findByUserId('user_123');

      // Assert
      expect(orders).toHaveLength(2);
      expect(orders.map(o => o.id)).toEqual(expect.arrayContaining(['order_123', 'order_456']));
    });
  });

  describe('findByProductId', () => {
    it('should find orders by product ID', async () => {
      // Arrange
      // Create the product first
      await createProduct('product_123');
      
      const order1 = new Order(
        'order_123',
        'user_123',
        'product_123',
        2,
        199.98,
        OrderStatus.Placed,
        null,
        null,
        new Date(),
        new Date()
      );

      const order2 = new Order(
        'order_456',
        'user_456',
        'product_123',  // Same product ID
        1,
        99.99,
        OrderStatus.Confirmed,
        'payment_456',
        null,
        new Date(),
        new Date()
      );

      await orderRepository.save(order1);
      await orderRepository.save(order2);

      // Act
      const orders = await orderRepository.findByProductId('product_123');

      // Assert
      expect(orders).toHaveLength(2);
      expect(orders.map(o => o.id)).toEqual(expect.arrayContaining(['order_123', 'order_456']));
    });
});

  describe('delete', () => {
      it('should delete an order by ID', async () => {
        // Arrange
        // Create the product first
        await createProduct('product_123');
        
        const order = new Order(
          'order_123',
          'user_123',
          'product_123',
          2,
          199.98,
          OrderStatus.Placed,
          null,
          null,
          new Date(),
          new Date()
        );

        await orderRepository.save(order);

        // Act
        await orderRepository.delete('order_123');

        // Assert
        const deletedOrder = await orderRepository.findById('order_123');
        expect(deletedOrder).toBeNull();
      });
  });
});