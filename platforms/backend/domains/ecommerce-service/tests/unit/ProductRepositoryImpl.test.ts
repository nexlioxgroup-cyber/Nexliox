import { ProductRepositoryImpl } from '../../src/infrastructure/repositories/ProductRepositoryImpl';
import { Product } from '../../src/domain/models/Product';

describe('ProductRepositoryImpl', () => {
  let productRepository: ProductRepositoryImpl;

  beforeEach(() => {
    productRepository = new ProductRepositoryImpl();
  });

  describe('save', () => {
    it('should save a product successfully', async () => {
      // Arrange
      const product = new Product(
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

      // Act
      await productRepository.save(product);

      // Assert
      const savedProduct = await productRepository.findById('product1');
      expect(savedProduct).toBeTruthy();
      expect(savedProduct?.id).toBe(product.id);
      expect(savedProduct?.name).toBe(product.name);
      expect(savedProduct?.description).toBe(product.description);
      expect(savedProduct?.mediaRefs).toEqual(product.mediaRefs);
      expect(savedProduct?.price).toBe(product.price);
      expect(savedProduct?.inventoryCount).toBe(product.inventoryCount);
      expect(savedProduct?.aiModerationScore).toBe(product.aiModerationScore);
      expect(savedProduct?.categoryId).toBe(product.categoryId);
      expect(savedProduct?.sellerId).toBe(product.sellerId);
      // Note: We don't check timestamps because the database sets them
    });
  });

  describe('findById', () => {
    it('should return a product if found', async () => {
      // Arrange
      const product = new Product(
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

      await productRepository.save(product);

      // Act
      const result = await productRepository.findById('product1');

      // Assert
      expect(result).toBeTruthy();
      expect(result?.id).toBe(product.id);
      expect(result?.name).toBe(product.name);
      expect(result?.description).toBe(product.description);
      expect(result?.mediaRefs).toEqual(product.mediaRefs);
      expect(result?.price).toBe(product.price);
      expect(result?.inventoryCount).toBe(product.inventoryCount);
      expect(result?.aiModerationScore).toBe(product.aiModerationScore);
      expect(result?.categoryId).toBe(product.categoryId);
      expect(result?.sellerId).toBe(product.sellerId);
      // Note: We don't check timestamps because the database sets them
    });

    it('should return null if product is not found', async () => {
      // Act
      const result = await productRepository.findById('nonexistent');

      // Assert
      expect(result).toBeNull();
    });
  });

  describe('findBySellerId', () => {
      it('should return products for a seller', async () => {
      // Arrange
      const product1 = new Product(
        'product1',
        'Test Product 1',
        'Test Description 1',
        ['image1.jpg'],
        99.99,
        10,
        0.9,
        'category1',
        'seller1',
        new Date(),
        new Date()
      );

      const product2 = new Product(
        'product2',
        'Test Product 2',
        'Test Description 2',
        ['image2.jpg'],
        199.99,
        5,
        0.8,
        'category2',
        'seller1',
        new Date(),
        new Date()
      );

      const product3 = new Product(
        'product3',
        'Test Product 3',
        'Test Description 3',
        ['image3.jpg'],
        299.99,
        2,
        0.95,
        'category1',
        'seller2',
        new Date(),
        new Date()
      );

      await productRepository.save(product1);
      await productRepository.save(product2);
      await productRepository.save(product3);

      // Act
      const result = await productRepository.findBySellerId('seller1');

      // Assert
      expect(result).toHaveLength(2);
      const productIds = result.map(p => p.id);
      expect(productIds).toContain('product1');
      expect(productIds).toContain('product2');
      expect(productIds).not.toContain('product3');
      
      // Check that the products have the correct properties
      const foundProduct1 = result.find(p => p.id === 'product1');
      const foundProduct2 = result.find(p => p.id === 'product2');
      
      expect(foundProduct1).toBeTruthy();
      expect(foundProduct1?.name).toBe(product1.name);
      expect(foundProduct1?.mediaRefs).toEqual(product1.mediaRefs);
      
      expect(foundProduct2).toBeTruthy();
      expect(foundProduct2?.name).toBe(product2.name);
      expect(foundProduct2?.mediaRefs).toEqual(product2.mediaRefs);
    });
  });

  describe('search', () => {
    it('should return products matching search query', async () => {
      // Arrange
      const product1 = new Product(
        'product1',
        'Red T-Shirt',
        'Comfortable cotton t-shirt',
        ['image1.jpg'],
        29.99,
        100,
        0.9,
        'clothing',
        'seller1',
        new Date(),
        new Date()
      );

      const product2 = new Product(
        'product2',
        'Blue Jeans',
        'Denim jeans for everyday wear',
        ['image2.jpg'],
        59.99,
        50,
        0.85,
        'clothing',
        'seller1',
        new Date(),
        new Date()
      );

      const product3 = new Product(
        'product3',
        'Black Sneakers',
        'Running shoes for sports',
        ['image3.jpg'],
        89.99,
        25,
        0.95,
        'footwear',
        'seller2',
        new Date(),
        new Date()
      );

      await productRepository.save(product1);
      await productRepository.save(product2);
      await productRepository.save(product3);

      // Act
      const result1 = await productRepository.search('t-shirt');
      const result2 = await productRepository.search('blue');
      const result3 = await productRepository.search('shoes');

      // Assert
      expect(result1).toHaveLength(1);
      expect(result1[0].name).toBe(product1.name);
      expect(result1[0].mediaRefs).toEqual(product1.mediaRefs);

      expect(result2).toHaveLength(1);
      expect(result2[0].name).toBe(product2.name);
      expect(result2[0].mediaRefs).toEqual(product2.mediaRefs);

      expect(result3).toHaveLength(1);
      expect(result3[0].name).toBe(product3.name);
      expect(result3[0].mediaRefs).toEqual(product3.mediaRefs);
    });
  });

  describe('delete', () => {
    it('should delete a product successfully', async () => {
      // Arrange
      const product = new Product(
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

      await productRepository.save(product);

      // Act
      await productRepository.delete('product1');

      // Assert
      const result = await productRepository.findById('product1');
      expect(result).toBeNull();
    });

    it('should not throw an error when deleting a non-existent product', async () => {
      // Act & Assert
      await expect(productRepository.delete('nonexistent')).resolves.not.toThrow();
    });
  });
});