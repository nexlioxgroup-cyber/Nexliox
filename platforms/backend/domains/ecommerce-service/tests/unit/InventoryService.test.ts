import { InventoryService } from '../../src/application/services/InventoryService';
import { InventoryLock } from '../../src/domain/models/InventoryLock';
import { Product } from '../../src/domain/models/Product';
import { InventoryLockRepositoryImpl } from '../../src/infrastructure/repositories/InventoryLockRepositoryImpl';
import { ProductRepositoryImpl } from '../../src/infrastructure/repositories/ProductRepositoryImpl';
import { DatabaseConnection } from '../../src/infrastructure/database/DatabaseConnection';

describe('InventoryService', () => {
  let inventoryService: InventoryService;
  let inventoryLockRepository: InventoryLockRepositoryImpl;
  let productRepository: ProductRepositoryImpl;

  beforeEach(() => {
    inventoryLockRepository = new InventoryLockRepositoryImpl();
    productRepository = new ProductRepositoryImpl();
    inventoryService = new InventoryService(inventoryLockRepository, productRepository);
  });

  describe('createInventoryLock', () => {
    it('should create an inventory lock when product exists and has sufficient inventory', async () => {
      // Arrange
      const product = new Product(
        'prod_1',
        'Test Product',
        'Test Description',
        ['media_ref_1'],
        100,
        10,
        0.9,
        'cat_1',
        'seller_1',
        new Date(),
        new Date()
      );
      await productRepository.save(product);

      // Act
      const inventoryLock = await inventoryService.createInventoryLock('prod_1', 5);

      // Assert
      expect(inventoryLock).toBeDefined();
      expect(inventoryLock.productId).toBe('prod_1');
      expect(inventoryLock.reservedQty).toBe(5);
      expect(inventoryLock.orderId).toBeNull();
    });

    it('should throw an error when product does not exist', async () => {
      // Act & Assert
      await expect(inventoryService.createInventoryLock('nonexistent_prod', 5))
        .rejects
        .toThrow('Product not found');
    });

    it('should throw an error when product has insufficient inventory', async () => {
      // Arrange
      const product = new Product(
        'prod_1',
        'Test Product',
        'Test Description',
        ['media_ref_1'],
        100,
        3,
        0.9,
        'cat_1',
        'seller_1',
        new Date(),
        new Date()
      );
      await productRepository.save(product);

      // Act & Assert
      await expect(inventoryService.createInventoryLock('prod_1', 5))
        .rejects
        .toThrow('Insufficient inventory');
    });
  });

  describe('releaseInventoryLock', () => {
    it('should release an inventory lock', async () => {
      // Arrange
      const inventoryLock = new InventoryLock(
        'lock_1',
        'prod_1',
        5,
        null,
        new Date(Date.now() + 30 * 60 * 1000),
        new Date()
      );
      await inventoryLockRepository.save(inventoryLock);

      // Act
      await inventoryService.releaseInventoryLock('lock_1');

      // Assert
      const releasedLock = await inventoryLockRepository.findById('lock_1');
      expect(releasedLock).toBeNull();
    });

    it('should throw an error when inventory lock does not exist', async () => {
      // Act & Assert
      await expect(inventoryService.releaseInventoryLock('nonexistent_lock'))
        .rejects
        .toThrow('Inventory lock not found');
    });
  });

  describe('isInventoryLockExpired', () => {
    it('should return true when inventory lock is expired', async () => {
      // Arrange
      const expiredLock = new InventoryLock(
        'lock_1',
        'prod_1',
        5,
        null,
        new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
        new Date()
      );
      await inventoryLockRepository.save(expiredLock);

      // Act
      const isExpired = await inventoryService.isInventoryLockExpired('lock_1');

      // Assert
      expect(isExpired).toBe(true);
    });

    it('should return false when inventory lock is not expired', async () => {
      // Arrange
      const validLock = new InventoryLock(
        'lock_1',
        'prod_1',
        5,
        null,
        new Date(Date.now() + 30 * 60 * 1000), // 30 minutes from now
        new Date()
      );
      await inventoryLockRepository.save(validLock);

      // Act
      const isExpired = await inventoryService.isInventoryLockExpired('lock_1');

      // Assert
      expect(isExpired).toBe(false);
    });

    it('should throw an error when inventory lock does not exist', async () => {
      // Act & Assert
      await expect(inventoryService.isInventoryLockExpired('nonexistent_lock'))
        .rejects
        .toThrow('Inventory lock not found');
    });
  });

  describe('renewInventoryLock', () => {
    it('should renew an inventory lock', async () => {
      // Arrange
      const originalExpiry = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes from now
      const inventoryLock = new InventoryLock(
        'lock_1',
        'prod_1',
        5,
        null,
        originalExpiry,
        new Date()
      );
      await inventoryLockRepository.save(inventoryLock);

      // Act
      const renewedLock = await inventoryService.renewInventoryLock('lock_1', 10); // Add 10 minutes

      // Assert
      expect(renewedLock).toBeDefined();
      expect(renewedLock.expiresAt.getTime()).toBeGreaterThan(originalExpiry.getTime());
    });

    it('should throw an error when inventory lock does not exist', async () => {
      // Act & Assert
      await expect(inventoryService.renewInventoryLock('nonexistent_lock', 10))
        .rejects
        .toThrow('Inventory lock not found');
    });

    it('should throw an error when renewal time is not positive', async () => {
      // Arrange
      const inventoryLock = new InventoryLock(
        'lock_1',
        'prod_1',
        5,
        null,
        new Date(Date.now() + 30 * 60 * 1000),
        new Date()
      );
      await inventoryLockRepository.save(inventoryLock);

      // Act & Assert
      await expect(inventoryService.renewInventoryLock('lock_1', -5))
        .rejects
        .toThrow('Renewal time must be positive');
    });
  });

  describe('cleanupExpiredInventoryLocks', () => {
    it('should clean up expired inventory locks', async () => {
      // Arrange - Create products first to satisfy foreign key constraints
      const product1 = new Product(
        'prod_1',
        'Test Product 1',
        'Test Description 1',
        ['media_ref_1'],
        100,
        10,
        0.9,
        'cat_1',
        'seller_1',
        new Date(),
        new Date()
      );
      const product2 = new Product(
        'prod_2',
        'Test Product 2',
        'Test Description 2',
        ['media_ref_2'],
        100,
        10,
        0.9,
        'cat_1',
        'seller_1',
        new Date(),
        new Date()
      );
      const product3 = new Product(
        'prod_3',
        'Test Product 3',
        'Test Description 3',
        ['media_ref_3'],
        100,
        10,
        0.9,
        'cat_1',
        'seller_1',
        new Date(),
        new Date()
      );
      
      await productRepository.save(product1);
      await productRepository.save(product2);
      await productRepository.save(product3);

      // Clean up any existing locks to avoid duplicates
      const dbConnection = DatabaseConnection.getInstance();
      const db = dbConnection.getDatabaseService();
      await db.query("DELETE FROM inventory_locks WHERE id IN ('lock_1', 'lock_2', 'lock_3')");
      
      // Create locks with explicit timestamps that we know are in the past
      const expiredTime1 = new Date(Date.now() - 24 * 60 * 60 * 1000); // 24 hours ago
      const expiredTime2 = new Date(Date.now() - 12 * 60 * 60 * 1000); // 12 hours ago
      const futureTime = new Date(Date.now() + 24 * 60 * 60 * 1000);  // 24 hours in the future
      
      // Insert expired locks directly
      await db.query(
        `INSERT INTO inventory_locks (id, product_id, reserved_qty, order_id, expires_at, created_at) 
         VALUES ($1, $2, $3, $4, $5, $6)`,
        ['lock_1', 'prod_1', 5, null, expiredTime1, expiredTime1]
      );
      
      await db.query(
        `INSERT INTO inventory_locks (id, product_id, reserved_qty, order_id, expires_at, created_at) 
         VALUES ($1, $2, $3, $4, $5, $6)`,
        ['lock_2', 'prod_2', 3, null, expiredTime2, expiredTime2]
      );
      
      // Insert valid lock directly
      await db.query(
        `INSERT INTO inventory_locks (id, product_id, reserved_qty, order_id, expires_at, created_at) 
         VALUES ($1, $2, $3, $4, $5, $6)`,
        ['lock_3', 'prod_3', 2, null, futureTime, new Date()]
      );

      // Debug: Check what's in the database before cleanup
      const beforeResult = await db.query('SELECT id, expires_at FROM inventory_locks ORDER BY id');
      console.log('Before cleanup:', beforeResult.rows);

      // Manual test of the query
      const manualQueryResult = await db.query('SELECT id, expires_at FROM inventory_locks WHERE expires_at <= NOW()');
      console.log('Manual query result:', manualQueryResult.rows);
      
      // Detailed timestamp comparison
      const detailedResult = await db.query(`
        SELECT 
          id, 
          expires_at, 
          NOW() as current_time,
          expires_at <= NOW() as is_expired
        FROM inventory_locks 
        WHERE id IN ('lock_1', 'lock_2', 'lock_3')
        ORDER BY id
      `);
      console.log('Detailed timestamp comparison:', detailedResult.rows);

      // Act
      const cleanedCount = await inventoryService.cleanupExpiredInventoryLocks();

      // Debug: Check what's in the database after cleanup
      const afterResult = await db.query('SELECT id, expires_at FROM inventory_locks ORDER BY id');
      console.log('After cleanup:', afterResult.rows);

      // Assert
      expect(cleanedCount).toBe(2);
      
      const remainingLock1 = await inventoryLockRepository.findById('lock_1');
      const remainingLock2 = await inventoryLockRepository.findById('lock_2');
      const remainingLock3 = await inventoryLockRepository.findById('lock_3');
      
      expect(remainingLock1).toBeNull();
      expect(remainingLock2).toBeNull();
      expect(remainingLock3).toBeDefined();
    });
  });
});