import { InventoryService } from '../../src/application/services/InventoryService';
import { InventoryLockRepositoryImpl } from '../../src/infrastructure/repositories/InventoryLockRepositoryImpl';
import { ProductRepositoryImpl } from '../../src/infrastructure/repositories/ProductRepositoryImpl';
import { InventoryLock } from '../../src/domain/models/InventoryLock';

describe('InventoryService Integration', () => {
  let inventoryService: InventoryService;
  let inventoryLockRepository: InventoryLockRepositoryImpl;
  let productRepository: ProductRepositoryImpl;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();

    // Initialize repositories
    inventoryLockRepository = new InventoryLockRepositoryImpl();
    productRepository = new ProductRepositoryImpl();

    // Initialize inventory service
    inventoryService = new InventoryService(inventoryLockRepository, productRepository);
  });

  describe('reserveInventory', () => {
    it('should reserve inventory successfully', async () => {
      const productId = 'product-1';
      const quantity = 5;
      const userId = 'user-1';

      // Mock product repository
      const mockProduct = {
        id: productId,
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

      const inventoryLock = await inventoryService.createInventoryLock(productId, quantity);

      expect(inventoryLock).toBeDefined();
      expect(inventoryLock.productId).toBe(productId);
      // Note: InventoryLock doesn't have a userId field, it has an optional orderId field
      expect(inventoryLock.reservedQty).toBe(quantity);
      expect(inventoryLock.expiresAt).toBeInstanceOf(Date);
    });

    it('should throw an error if product is not found', async () => {
      const productId = 'non-existent-product';
      const quantity = 3;
      const userId = 'user-1';

      // Mock the product repository findById method to return null
      jest.spyOn(productRepository, 'findById').mockResolvedValue(null);

      await expect(
        inventoryService.createInventoryLock(productId, quantity)
      ).rejects.toThrow('Product not found');
    });

    it('should throw an error if insufficient inventory', async () => {
      const productId = 'product-1';
      const quantity = 15; // More than available inventory
      const userId = 'user-1';

      // Mock product repository with insufficient inventory
      const mockProduct = {
        id: productId,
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
        inventoryService.createInventoryLock(productId, quantity)
      ).rejects.toThrow('Insufficient inventory');
    });
  });

  describe('releaseInventory', () => {
    it('should release inventory successfully', async () => {
      const inventoryLockId = 'lock-1';

      // Create an inventory lock first
      const inventoryLock = new InventoryLock(
        inventoryLockId,
        'product-1',
        3,
        null, // No order ID
        new Date(Date.now() + 15 * 60 * 1000), // 15 minutes from now
        new Date()
      );

      // Save the inventory lock to the repository
      await inventoryLockRepository.save(inventoryLock);

      await expect(inventoryService.releaseInventoryLock(inventoryLockId)).resolves.not.toThrow();

      // Verify inventory lock is deleted
      const releasedLock = await inventoryLockRepository.findById(inventoryLockId);
      expect(releasedLock).toBeNull();
    });

    it('should throw an error if inventory lock is not found', async () => {
      const inventoryLockId = 'non-existent-lock';

      await expect(
        inventoryService.releaseInventoryLock(inventoryLockId)
      ).rejects.toThrow('Inventory lock not found');
    });
  });

  describe('cleanupExpiredInventoryLocks', () => {
    it('should cleanup expired inventory locks successfully', async () => {
      // Create an expired inventory lock
      const expiredLock = new InventoryLock(
        'lock-1',
        'product-1',
        2,
        null, // No order ID
        new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
        new Date()
      );

      // Create a valid inventory lock
      const validLock = new InventoryLock(
        'lock-2',
        'product-2',
        3,
        null, // No order ID
        new Date(Date.now() + 15 * 60 * 1000), // 15 minutes from now
        new Date()
      );

      // Save both inventory locks to the repository
      await inventoryLockRepository.save(expiredLock);
      await inventoryLockRepository.save(validLock);

      const deletedCount = await inventoryService.cleanupExpiredInventoryLocks();

      expect(deletedCount).toBe(1);

      // Verify expired lock is deleted
      const deletedLock = await inventoryLockRepository.findById('lock-1');
      expect(deletedLock).toBeNull();

      // Verify valid lock still exists
      const remainingLock = await inventoryLockRepository.findById('lock-2');
      expect(remainingLock).toBeDefined();
    });
  });
});