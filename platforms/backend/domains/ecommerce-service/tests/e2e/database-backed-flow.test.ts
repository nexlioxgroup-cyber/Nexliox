import { ProductService } from '../../src/application/services/ProductService';
import { OrderService } from '../../src/application/services/OrderService';
import { InventoryService } from '../../src/application/services/InventoryService';
import { Product } from '../../src/domain/models/Product';
import { Order, OrderStatus } from '../../src/domain/models/Order';
import { SellerProfile, KycLevel, SellerStatus } from '../../src/domain/models/SellerProfile';
import { ProductRepositoryImpl } from '../../src/infrastructure/repositories/ProductRepositoryImpl';
import { OrderRepositoryImpl } from '../../src/infrastructure/repositories/OrderRepositoryImpl';
import { SellerProfileRepositoryImpl } from '../../src/infrastructure/repositories/SellerProfileRepositoryImpl';
import { InventoryLockRepositoryImpl } from '../../src/infrastructure/repositories/InventoryLockRepositoryImpl';
import { OrderEventRepositoryImpl } from '../../src/infrastructure/repositories/OrderEventRepositoryImpl';
import { DatabaseConnection } from '../../src/infrastructure/database/DatabaseConnection';
import { DatabaseService } from '../../src/infrastructure/database/DatabaseService';
import { OrderEventType } from '../../src/domain/models/OrderEvent';
import { CreateOrderRequest } from '../../src/application/services/OrderService';

describe('E-Commerce Service Database-Backed End-to-End Flow', () => {
  let productService: ProductService;
  let orderService: OrderService;
  let productRepository: ProductRepositoryImpl;
  let orderRepository: OrderRepositoryImpl;
  let sellerProfileRepository: SellerProfileRepositoryImpl;
  let inventoryLockRepository: InventoryLockRepositoryImpl;
  let orderEventRepository: OrderEventRepositoryImpl;
  let dbService: DatabaseService;

  beforeAll(async () => {
    // Initialize database connection
    const dbConnection = DatabaseConnection.getInstance();
    dbService = dbConnection.getDatabaseService();
    
    // Create repository instances
    productRepository = new ProductRepositoryImpl();
    orderRepository = new OrderRepositoryImpl();
    sellerProfileRepository = new SellerProfileRepositoryImpl();
    inventoryLockRepository = new InventoryLockRepositoryImpl();
    orderEventRepository = new OrderEventRepositoryImpl();
    
    // Create service instances
    productService = new ProductService(productRepository, sellerProfileRepository);
    const inventorySvc = new InventoryService(inventoryLockRepository, productRepository);
    orderService = new OrderService(
      orderRepository, 
      productRepository, 
      inventoryLockRepository, 
      orderEventRepository,
      inventorySvc
    );
  });

  beforeEach(async () => {
    // Clean up database before each test
    await dbService.query('DELETE FROM order_events');
    await dbService.query('DELETE FROM inventory_locks');
    await dbService.query('DELETE FROM orders');
    await dbService.query('DELETE FROM products');
    await dbService.query('DELETE FROM seller_profiles');
  });

  afterAll(async () => {
    // Clean up database after all tests
    await dbService.query('DELETE FROM order_events');
    await dbService.query('DELETE FROM inventory_locks');
    await dbService.query('DELETE FROM orders');
    await dbService.query('DELETE FROM products');
    await dbService.query('DELETE FROM seller_profiles');
  });

  it('should create a product, place an order, and track the order lifecycle', async () => {
    // Create a seller profile
    const sellerProfile = new SellerProfile(
      'seller-1',
      'user-1',
      KycLevel.Level2,
      4.5,
      SellerStatus.Active,
      new Date(),
      new Date()
    );
    
    await sellerProfileRepository.save(sellerProfile);

    // Create a product
    const product = new Product(
      'product-1',
      'Test Product',
      'A test product description',
      [],
      100,
      10,
      0.9,
      'category-1',
      'seller-1',
      new Date(),
      new Date()
    );
    
    await productRepository.save(product);

    // Verify product was saved
    const savedProduct = await productRepository.findById('product-1');
    expect(savedProduct).toBeDefined();
    expect(savedProduct?.name).toBe('Test Product');

    // Place an order
    const orderData: CreateOrderRequest = {
      userId: 'user-1',
      productId: 'product-1',
      qty: 2,
      amount: 200
    };
    const order = await orderService.createOrder(orderData);
    
    expect(order).toBeDefined();
    expect(order.status).toBe(OrderStatus.Placed);
    expect(order.qty).toBe(2);
    expect(order.amount).toBe(200); // 2 * 100

    // Verify inventory was locked
    const inventoryLocks = await inventoryLockRepository.findByProductId('product-1');
    expect(inventoryLocks.length).toBe(1);
    expect(inventoryLocks[0].reservedQty).toBe(2);

    // Process payment (confirm order)
    const processedOrder = await orderService.confirmOrder(order.id, 'payment-ref-1');
    expect(processedOrder.status).toBe(OrderStatus.Confirmed);

    // Ship order
    const shippedOrder = await orderService.shipOrder(order.id, 'delivery-ref-1');
    expect(shippedOrder.status).toBe(OrderStatus.Shipped);

    // Deliver order
    const deliveredOrder = await orderService.deliverOrder(order.id);
    expect(deliveredOrder.status).toBe(OrderStatus.Delivered);

    // Verify order events were recorded
    const orderEvents = await orderEventRepository.findByOrderId(order.id);
    expect(orderEvents.length).toBeGreaterThanOrEqual(4); // At least 4 events
    
    const eventTypes = orderEvents.map(event => event.eventType);
    expect(eventTypes).toContain(OrderEventType.Created);
    expect(eventTypes).toContain(OrderEventType.PaymentProcessed);
    expect(eventTypes).toContain(OrderEventType.Shipped);
    expect(eventTypes).toContain(OrderEventType.Delivered);
  });

  it('should handle order cancellation correctly', async () => {
    // Create a seller profile
    const sellerProfile = new SellerProfile(
      'seller-2',
      'user-2',
      KycLevel.Level2,
      4.5,
      SellerStatus.Active,
      new Date(),
      new Date()
    );
    
    await sellerProfileRepository.save(sellerProfile);

    // Create a product
    const product = new Product(
      'product-2',
      'Test Product 2',
      'Another test product description',
      [],
      50,
      5,
      0.8,
      'category-1',
      'seller-2',
      new Date(),
      new Date()
    );
    
    await productRepository.save(product);

    // Place an order
    const orderData: CreateOrderRequest = {
      userId: 'user-2',
      productId: 'product-2',
      qty: 1,
      amount: 50
    };
    const order = await orderService.createOrder(orderData);
    
    // Cancel order
    const cancelledOrder = await orderService.cancelOrder(order.id);
    expect(cancelledOrder.status).toBe(OrderStatus.Cancelled);

    // Verify inventory lock was released
    const inventoryLocks = await inventoryLockRepository.findByProductId('product-2');
    expect(inventoryLocks.length).toBe(0);
  });
});