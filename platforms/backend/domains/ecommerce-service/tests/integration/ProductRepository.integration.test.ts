import { ProductRepositoryImpl } from '../../src/infrastructure/repositories/ProductRepositoryImpl';
import { Product } from '../../src/domain/models/Product';
import { DatabaseConnection } from '../../src/infrastructure/database/DatabaseConnection';
import { DatabaseService } from '../../src/infrastructure/database/DatabaseService';

describe('ProductRepositoryImpl', () => {
  let productRepository: ProductRepositoryImpl;
  let dbService: DatabaseService;

  beforeAll(async () => {
    // Initialize database connection
    const dbConnection = DatabaseConnection.getInstance();
    dbService = dbConnection.getDatabaseService();
    
    // Create repository instance
    productRepository = new ProductRepositoryImpl();
  });

  beforeEach(async () => {
    // Clean up database before each test
    await dbService.query('DELETE FROM products');
  });

  afterAll(async () => {
    // Clean up database after all tests
    await dbService.query('DELETE FROM products');
  });

  describe('save', () => {
    it('should save a new product to the database', async () => {
      // Arrange
      const product = new Product(
        'prod_123',
        'Test Product',
        'Test Description',
        ['image1.jpg', 'image2.jpg'],
        99.99,
        10,
        0.95,
        'cat_123',
        'seller_123',
        new Date(),
        new Date()
      );

      // Act
      await productRepository.save(product);

      // Assert
      const savedProduct = await productRepository.findById('prod_123');
      expect(savedProduct).not.toBeNull();
      expect(savedProduct!.id).toBe('prod_123');
      expect(savedProduct!.name).toBe('Test Product');
      expect(savedProduct!.price).toBe(99.99);
      expect(savedProduct!.inventoryCount).toBe(10);
    });

    it('should update an existing product', async () => {
      // Arrange
      const product = new Product(
        'prod_123',
        'Test Product',
        'Test Description',
        ['image1.jpg'],
        99.99,
        10,
        0.95,
        'cat_123',
        'seller_123',
        new Date(),
        new Date()
      );

      // Save initial product
      await productRepository.save(product);

      // Update product
      product.name = 'Updated Product';
      product.price = 199.99;

      // Act
      await productRepository.save(product);

      // Assert
      const updatedProduct = await productRepository.findById('prod_123');
      expect(updatedProduct).not.toBeNull();
      expect(updatedProduct!.name).toBe('Updated Product');
      expect(updatedProduct!.price).toBe(199.99);
    });
  });

  describe('findById', () => {
    it('should find a product by ID', async () => {
      // Arrange
      const product = new Product(
        'prod_123',
        'Test Product',
        'Test Description',
        ['image1.jpg'],
        99.99,
        10,
        0.95,
        'cat_123',
        'seller_123',
        new Date(),
        new Date()
      );

      await productRepository.save(product);

      // Act
      const foundProduct = await productRepository.findById('prod_123');

      // Assert
      expect(foundProduct).not.toBeNull();
      expect(foundProduct!.id).toBe('prod_123');
      expect(foundProduct!.name).toBe('Test Product');
    });

    it('should return null for non-existent product', async () => {
      // Act
      const foundProduct = await productRepository.findById('nonexistent');

      // Assert
      expect(foundProduct).toBeNull();
    });
  });

  describe('findBySellerId', () => {
    it('should find products by seller ID', async () => {
      // Arrange
      const product1 = new Product(
        'prod_123',
        'Test Product 1',
        'Test Description 1',
        ['image1.jpg'],
        99.99,
        10,
        0.95,
        'cat_123',
        'seller_123',
        new Date(),
        new Date()
      );

      const product2 = new Product(
        'prod_456',
        'Test Product 2',
        'Test Description 2',
        ['image2.jpg'],
        199.99,
        5,
        0.85,
        'cat_456',
        'seller_123',
        new Date(),
        new Date()
      );

      await productRepository.save(product1);
      await productRepository.save(product2);

      // Act
      const products = await productRepository.findBySellerId('seller_123');

      // Assert
      expect(products).toHaveLength(2);
      expect(products.map(p => p.id)).toEqual(expect.arrayContaining(['prod_123', 'prod_456']));
    });
  });

  describe('search', () => {
    it('should search products by name or description', async () => {
      // Arrange
      const product1 = new Product(
        'prod_123',
        'iPhone 13 Pro',
        'Latest Apple smartphone with advanced features',
        ['image1.jpg'],
        999.99,
        10,
        0.95,
        'cat_123',
        'seller_123',
        new Date(),
        new Date()
      );

      const product2 = new Product(
        'prod_456',
        'Samsung Galaxy S21',
        'Android smartphone with excellent camera',
        ['image2.jpg'],
        799.99,
        5,
        0.85,
        'cat_456',
        'seller_456',
        new Date(),
        new Date()
      );

      await productRepository.save(product1);
      await productRepository.save(product2);

      // Act
      const results1 = await productRepository.search('iPhone');
      const results2 = await productRepository.search('camera');

      // Assert
      expect(results1).toHaveLength(1);
      expect(results1[0].id).toBe('prod_123');
      
      expect(results2).toHaveLength(1);
      expect(results2[0].id).toBe('prod_456');
    });
  });

  describe('updateInventory', () => {
    it('should update product inventory', async () => {
      // Arrange
      const product = new Product(
        'prod_123',
        'Test Product',
        'Test Description',
        ['image1.jpg'],
        99.99,
        10,
        0.95,
        'cat_123',
        'seller_123',
        new Date(),
        new Date()
      );

      await productRepository.save(product);

      // Act
      await productRepository.updateInventory('prod_123', 25);

      // Assert
      const updatedProduct = await productRepository.findById('prod_123');
      expect(updatedProduct).not.toBeNull();
      expect(updatedProduct!.inventoryCount).toBe(25);
    });
  });

  describe('delete', () => {
    it('should delete a product by ID', async () => {
      // Arrange
      const product = new Product(
        'prod_123',
        'Test Product',
        'Test Description',
        ['image1.jpg'],
        99.99,
        10,
        0.95,
        'cat_123',
        'seller_123',
        new Date(),
        new Date()
      );

      await productRepository.save(product);

      // Act
      await productRepository.delete('prod_123');

      // Assert
      const deletedProduct = await productRepository.findById('prod_123');
      expect(deletedProduct).toBeNull();
    });
  });
});