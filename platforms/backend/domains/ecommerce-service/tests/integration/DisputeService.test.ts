import { DisputeService } from '../../src/application/services/DisputeService';
import { DisputeRepositoryImpl } from '../../src/infrastructure/repositories/DisputeRepositoryImpl';
import { OrderRepositoryImpl } from '../../src/infrastructure/repositories/OrderRepositoryImpl';
import { ProductRepositoryImpl } from '../../src/infrastructure/repositories/ProductRepositoryImpl';
import { DatabaseConnection } from '../../src/infrastructure/database/DatabaseConnection';
import { Order, OrderStatus } from '../../src/domain/models/Order';
import { Product } from '../../src/domain/models/Product';
import { Dispute, DisputeType, DisputeResolution } from '../../src/domain/models/Dispute';

describe('DisputeService Integration', () => {
  let disputeService: DisputeService;
  let disputeRepository: DisputeRepositoryImpl;
  let orderRepository: OrderRepositoryImpl;
  let productRepository: ProductRepositoryImpl;

  beforeEach(async () => {
    // Reset mocks
    jest.clearAllMocks();

    // Clean up database
    await cleanupDatabase();

    // Initialize repositories
    disputeRepository = new DisputeRepositoryImpl();
    orderRepository = new OrderRepositoryImpl();
    productRepository = new ProductRepositoryImpl();

    // Initialize dispute service
    disputeService = new DisputeService(disputeRepository, orderRepository);
  });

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

  // Helper function to create an order
  async function createOrder(orderId: string, productId: string, userId: string = 'user-1'): Promise<Order> {
    // First create the product if it doesn't exist
    await createProduct(productId);
    
    const order = new Order(
      orderId,
      userId,
      productId,
      2,
      199.98,
      OrderStatus.Delivered,
      'payment-1',
      'delivery-1',
      new Date(),
      new Date()
    );
    
    await orderRepository.save(order);
    return order;
  }

  // Helper function to clean up the database before each test
  async function cleanupDatabase(): Promise<void> {
    const dbConnection = DatabaseConnection.getInstance();
    const db = dbConnection.getDatabaseService();
    
    // Clean up in reverse order of foreign key dependencies
    await db.query('DELETE FROM disputes');
    await db.query('DELETE FROM orders');
    await db.query('DELETE FROM products');
    await db.query('DELETE FROM seller_profiles');
    await db.query('DELETE FROM inventory_locks');
    await db.query('DELETE FROM order_events');
  }

  describe('createDispute', () => {
    it('should create a dispute successfully', async () => {
      const orderId = 'order-1';
      const userId = 'user-1';
      const type = DisputeType.NotAsDescribed;
      const description = 'The product I received was different from what was advertised';

      // Create an order first (which also creates the product)
      await createOrder(orderId, 'product-1', userId);
      
      // Small delay to ensure the order is committed
      await new Promise(resolve => setTimeout(resolve, 10));

      const disputeData = {
        orderId,
        userId,
        type,
        description
      };

      const dispute = await disputeService.createDispute(disputeData);

      expect(dispute).toBeDefined();
      expect(dispute.orderId).toBe(orderId);
      expect(dispute.userId).toBe(userId);
      expect(dispute.type).toBe(type);
      expect(dispute.description).toBe(description);
      expect(dispute.createdAt).toBeInstanceOf(Date);
      expect(dispute.resolvedAt).toBeNull();
    });

    it('should throw an error if order is not found', async () => {
      const disputeData = {
        orderId: 'non-existent-order',
        userId: 'user-1',
        type: DisputeType.NotAsDescribed,
        description: 'The product I received was different from what was advertised'
      };

      await expect(
        disputeService.createDispute(disputeData)
      ).rejects.toThrow('Order not found');
    });
  });

  describe('resolveDispute', () => {
    it('should resolve a dispute successfully', async () => {
      const disputeId = 'dispute-1';
      const resolution = DisputeResolution.Refund;

      // Create an order first (which also creates the product)
      await createOrder('order-1', 'product-1', 'buyer-1');

      // Create a dispute first
      const disputeData = {
        orderId: 'order-1',
        userId: 'buyer-1',
        type: DisputeType.NotAsDescribed,
        description: 'Product description mismatch'
      };
      
      const createdDispute = await disputeService.createDispute(disputeData);

      const resolvedDispute = await disputeService.resolveDispute(createdDispute.id, resolution);

      expect(resolvedDispute).toBeDefined();
      expect(resolvedDispute.id).toBe(createdDispute.id);
      expect(resolvedDispute.resolution).toBe(resolution);
      expect(resolvedDispute.resolvedAt).toBeInstanceOf(Date);
    });

    it('should throw an error if dispute is not found', async () => {
      const disputeId = 'non-existent-dispute';
      const resolution = DisputeResolution.Refund;

      await expect(
        disputeService.resolveDispute(disputeId, resolution)
      ).rejects.toThrow('Dispute not found');
    });

    it('should throw an error if dispute is already resolved', async () => {
      // Create an order first (which also creates the product)
      await createOrder('order-1', 'product-1', 'buyer-1');

      // Create a dispute first
      const disputeData = {
        orderId: 'order-1',
        userId: 'buyer-1',
        type: DisputeType.NotAsDescribed,
        description: 'Product description mismatch'
      };
      
      const createdDispute = await disputeService.createDispute(disputeData);

      // Resolve the dispute first
      await disputeService.resolveDispute(createdDispute.id, DisputeResolution.Refund);

      // Try to resolve it again
      await expect(
        disputeService.resolveDispute(createdDispute.id, DisputeResolution.Replacement)
      ).rejects.toThrow('Dispute is already resolved');
    });
  });

  describe('getDispute', () => {
    it('should retrieve a dispute by ID', async () => {
      // Create an order first (which also creates the product)
      await createOrder('order-1', 'product-1', 'buyer-1');

      // Create a dispute first
      const disputeData = {
        orderId: 'order-1',
        userId: 'buyer-1',
        type: DisputeType.NotAsDescribed,
        description: 'Product description mismatch'
      };
      
      const createdDispute = await disputeService.createDispute(disputeData);

      const dispute = await disputeService.getDispute(createdDispute.id);

      expect(dispute).toBeDefined();
      expect(dispute?.id).toBe(createdDispute.id);
      expect(dispute?.orderId).toBe('order-1');
      expect(dispute?.userId).toBe('buyer-1');
      expect(dispute?.type).toBe(DisputeType.NotAsDescribed);
    });

    it('should return null when dispute is not found', async () => {
      const disputeId = 'non-existent-dispute';

      const dispute = await disputeService.getDispute(disputeId);

      expect(dispute).toBeNull();
    });
  });

  describe('getDisputesByOrder', () => {
    it('should retrieve disputes by order ID', async () => {
      // Create an order first (which also creates the product)
      await createOrder('order-1', 'product-1', 'buyer-1');

      // Create a dispute first
      const disputeData = {
        orderId: 'order-1',
        userId: 'buyer-1',
        type: DisputeType.NotAsDescribed,
        description: 'Product description mismatch'
      };
      
      const createdDispute = await disputeService.createDispute(disputeData);

      const disputes = await disputeService.getDisputesByOrder('order-1');

      expect(disputes).toHaveLength(1);
      expect(disputes[0].id).toBe(createdDispute.id);
    });
  });

  describe('getDisputesByUser', () => {
    it('should retrieve disputes by user ID', async () => {
      // Create an order first (which also creates the product)
      await createOrder('order-1', 'product-1', 'buyer-1');

      // Create a dispute first
      const disputeData = {
        orderId: 'order-1',
        userId: 'buyer-1',
        type: DisputeType.NotAsDescribed,
        description: 'Product description mismatch'
      };
      
      const createdDispute = await disputeService.createDispute(disputeData);

      const disputes = await disputeService.getDisputesByUser('buyer-1');

      expect(disputes).toHaveLength(1);
      expect(disputes[0].id).toBe(createdDispute.id);
    });
  });

  describe('getUnresolvedDisputes', () => {
    it('should retrieve unresolved disputes', async () => {
      // Create an order first (which also creates the product)
      await createOrder('order-1', 'product-1', 'buyer-1');

      // Create a dispute first
      const disputeData = {
        orderId: 'order-1',
        userId: 'buyer-1',
        type: DisputeType.NotAsDescribed,
        description: 'Product description mismatch'
      };
      
      const createdDispute = await disputeService.createDispute(disputeData);

      const disputes = await disputeService.getUnresolvedDisputes();

      expect(disputes).toHaveLength(1);
      expect(disputes[0].id).toBe(createdDispute.id);
      expect(disputes[0].resolution).toBeNull();
    });
  });
});