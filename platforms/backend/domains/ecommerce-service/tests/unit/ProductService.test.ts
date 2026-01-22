import { ProductService } from '../../src/application/services/ProductService';
import { Product } from '../../src/domain/models/Product';
import { SellerProfile, KycLevel, SellerStatus } from '../../src/domain/models/SellerProfile';

// Mock repositories
const mockProductRepository = {
  save: jest.fn(),
  findById: jest.fn(),
  findBySellerId: jest.fn(),
  findByCategoryId: jest.fn(),
  search: jest.fn(),
  updateInventory: jest.fn(),
  delete: jest.fn()
};

const mockSellerProfileRepository = {
  findByUserId: jest.fn()
};

describe('ProductService', () => {
  let productService: ProductService;

  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
    
    // Create a new instance of ProductService with mock repositories
    productService = new ProductService(
      mockProductRepository as any,
      mockSellerProfileRepository as any
    );
  });

  describe('createProduct', () => {
    it('should create a new product successfully', async () => {
      // Arrange
      const productData = {
        name: 'Test Product',
        description: 'Test Description',
        mediaRefs: ['image1.jpg', 'image2.jpg'],
        price: 99.99,
        inventoryCount: 10,
        categoryId: 'category1',
        sellerId: 'seller1'
      };

      const mockSellerProfile = new SellerProfile(
        'profile1',
        'seller1',
        KycLevel.Level2,
        4.5,
        SellerStatus.Active,
        new Date(),
        new Date()
      );

      mockSellerProfileRepository.findByUserId.mockResolvedValue(mockSellerProfile);
      mockProductRepository.save.mockResolvedValue(undefined);

      // Act
      const result = await productService.createProduct(productData);

      // Assert
      expect(result).toBeInstanceOf(Product);
      expect(result.name).toBe(productData.name);
      expect(result.price).toBe(productData.price);
      expect(mockSellerProfileRepository.findByUserId).toHaveBeenCalledWith(productData.sellerId);
      expect(mockProductRepository.save).toHaveBeenCalledWith(result);
    });

    it('should throw an error if seller profile is not found', async () => {
      // Arrange
      const productData = {
        name: 'Test Product',
        description: 'Test Description',
        mediaRefs: ['image1.jpg', 'image2.jpg'],
        price: 99.99,
        inventoryCount: 10,
        categoryId: 'category1',
        sellerId: 'seller1'
      };

      mockSellerProfileRepository.findByUserId.mockResolvedValue(null);

      // Act & Assert
      await expect(productService.createProduct(productData))
        .rejects
        .toThrow('Seller profile not found');
    });

    it('should throw an error if seller is not verified', async () => {
      // Arrange
      const productData = {
        name: 'Test Product',
        description: 'Test Description',
        mediaRefs: ['image1.jpg', 'image2.jpg'],
        price: 99.99,
        inventoryCount: 10,
        categoryId: 'category1',
        sellerId: 'seller1'
      };

      const mockSellerProfile = new SellerProfile(
        'profile1',
        'seller1',
        KycLevel.Level1,
        4.5,
        SellerStatus.Active,
        new Date(),
        new Date()
      );

      mockSellerProfileRepository.findByUserId.mockResolvedValue(mockSellerProfile);

      // Act & Assert
      await expect(productService.createProduct(productData))
        .rejects
        .toThrow('Seller must be verified to create products');
    });
  });

  describe('updateProduct', () => {
    it('should update a product successfully', async () => {
      // Arrange
      const productId = 'product1';
      const updateData = {
        name: 'Updated Product',
        price: 199.99
      };

      const existingProduct = new Product(
        productId,
        'Original Product',
        'Original Description',
        ['image1.jpg'],
        99.99,
        5,
        0.9,
        'category1',
        'seller1',
        new Date(),
        new Date()
      );

      mockProductRepository.findById.mockResolvedValue(existingProduct);
      mockProductRepository.save.mockResolvedValue(undefined);

      // Act
      const result = await productService.updateProduct(productId, updateData);

      // Assert
      expect(result.name).toBe(updateData.name);
      expect(result.price).toBe(updateData.price);
      expect(mockProductRepository.findById).toHaveBeenCalledWith(productId);
      expect(mockProductRepository.save).toHaveBeenCalledWith(result);
    });

    it('should throw an error if product is not found', async () => {
      // Arrange
      const productId = 'nonexistent';
      const updateData = { name: 'Updated Product' };

      mockProductRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(productService.updateProduct(productId, updateData))
        .rejects
        .toThrow('Product not found');
    });
  });

  describe('deleteProduct', () => {
    it('should delete a product successfully', async () => {
      // Arrange
      const productId = 'product1';
      const existingProduct = new Product(
        productId,
        'Test Product',
        'Test Description',
        ['image1.jpg'],
        99.99,
        5,
        0.9,
        'category1',
        'seller1',
        new Date(),
        new Date()
      );

      mockProductRepository.findById.mockResolvedValue(existingProduct);
      mockProductRepository.delete.mockResolvedValue(undefined);

      // Act
      await productService.deleteProduct(productId);

      // Assert
      expect(mockProductRepository.findById).toHaveBeenCalledWith(productId);
      expect(mockProductRepository.delete).toHaveBeenCalledWith(productId);
    });

    it('should throw an error if product is not found', async () => {
      // Arrange
      const productId = 'nonexistent';
      mockProductRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(productService.deleteProduct(productId))
        .rejects
        .toThrow('Product not found');
    });
  });
});