import { ProductService } from '../../src/application/services/ProductService';
import { ProductRepositoryImpl } from '../../src/infrastructure/repositories/ProductRepositoryImpl';
import { SellerProfileRepositoryImpl } from '../../src/infrastructure/repositories/SellerProfileRepositoryImpl';
import { Product } from '../../src/domain/models/Product';
import { SellerProfile, KycLevel, SellerStatus } from '../../src/domain/models/SellerProfile';

describe('ProductService Integration', () => {
  let productService: ProductService;
  let productRepository: ProductRepositoryImpl;
  let sellerProfileRepository: SellerProfileRepositoryImpl;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();

    // Initialize repositories
    productRepository = new ProductRepositoryImpl();
    sellerProfileRepository = new SellerProfileRepositoryImpl();

    // Initialize product service
    productService = new ProductService(productRepository, sellerProfileRepository);
  });

  describe('createProduct', () => {
    it('should create a product successfully', async () => {
      const productData = {
        name: 'Test Product',
        description: 'This is a test product',
        mediaRefs: ['s3://bucket/image1.jpg', 's3://bucket/image2.jpg'],
        price: 99.99,
        inventoryCount: 100,
        aiModerationScore: 0.9,
        categoryId: 'electronics',
        sellerId: 'seller-1'
      };
      
      // Mock seller profile repository
      const mockSellerProfile = new SellerProfile(
        'profile-1',
        'seller-1',
        KycLevel.Level2,
        4.5,
        SellerStatus.Active,
        new Date(),
        new Date()
      );
      
      // Mock the seller profile repository findByUserId method
      jest.spyOn(sellerProfileRepository, 'findByUserId').mockResolvedValue(mockSellerProfile);

      const product = await productService.createProduct(productData);

      expect(product).toBeDefined();
      expect(product.name).toBe(productData.name);
      expect(product.description).toBe(productData.description);
      expect(product.price).toBe(productData.price);
      expect(product.inventoryCount).toBe(productData.inventoryCount);
      expect(product.categoryId).toBe(productData.categoryId);
      expect(product.sellerId).toBe(productData.sellerId);
    });

    it('should throw an error if seller is not found', async () => {
      const productData = {
        name: 'Test Product',
        description: 'This is a test product',
        mediaRefs: ['s3://bucket/image1.jpg'],
        price: 99.99,
        inventoryCount: 100,
        aiModerationScore: 0.9,
        categoryId: 'electronics',
        sellerId: 'non-existent-seller'
      };

      // Mock the seller profile repository findByUserId method to return null
      jest.spyOn(sellerProfileRepository, 'findByUserId').mockResolvedValue(null);

      await expect(
        productService.createProduct(productData)
      ).rejects.toThrow('Seller profile not found');
    });

    it('should throw an error if seller is not verified', async () => {
      const productData = {
        name: 'Test Product',
        description: 'This is a test product',
        mediaRefs: ['s3://bucket/image1.jpg'],
        price: 99.99,
        inventoryCount: 100,
        aiModerationScore: 0.9,
        categoryId: 'electronics',
        sellerId: 'unverified-seller'
      };

      // Mock seller profile repository with unverified seller
      const mockSellerProfile = new SellerProfile(
        'profile-1',
        'unverified-seller',
        KycLevel.Level1,
        4.0,
        SellerStatus.Active,
        new Date(),
        new Date()
      );
      
      // Mock the seller profile repository findByUserId method
      jest.spyOn(sellerProfileRepository, 'findByUserId').mockResolvedValue(mockSellerProfile);

      await expect(
        productService.createProduct(productData)
      ).rejects.toThrow('Seller must be verified to create products');
    });
  });

  describe('getProduct', () => {
    it('should retrieve a product by ID', async () => {
      const productData = {
        name: 'Test Product',
        description: 'This is a test product',
        mediaRefs: ['s3://bucket/image1.jpg'],
        price: 99.99,
        inventoryCount: 50,
        aiModerationScore: 0.9,
        categoryId: 'electronics',
        sellerId: 'seller-1'
      };
      
      // Mock seller profile repository
      const mockSellerProfile = new SellerProfile(
        'profile-1',
        'seller-1',
        KycLevel.Level2,
        4.5,
        SellerStatus.Active,
        new Date(),
        new Date()
      );
      
      // Mock the seller profile repository findByUserId method
      jest.spyOn(sellerProfileRepository, 'findByUserId').mockResolvedValue(mockSellerProfile);
      
      // Create a product first
      const createdProduct = await productService.createProduct(productData);
      
      const product = await productService.getProduct(createdProduct.id);

      expect(product).toBeDefined();
      expect(product?.id).toBe(createdProduct.id);
      expect(product?.name).toBe('Test Product');
      expect(product?.inventoryCount).toBe(50);
    });

    it('should return null when product is not found', async () => {
      const productId = 'non-existent-product';
      
      const product = await productService.getProduct(productId);

      expect(product).toBeNull();
    });
  });

  describe('updateProduct', () => {
    it('should update a product successfully', async () => {
      const productData = {
        name: 'Original Product Name',
        description: 'This is a test product',
        mediaRefs: ['s3://bucket/image1.jpg'],
        price: 99.99,
        inventoryCount: 100,
        aiModerationScore: 0.9,
        categoryId: 'electronics',
        sellerId: 'seller-1'
      };
      
      // Mock seller profile repository
      const mockSellerProfile = new SellerProfile(
        'profile-1',
        'seller-1',
        KycLevel.Level2,
        4.5,
        SellerStatus.Active,
        new Date(),
        new Date()
      );
      
      // Mock the seller profile repository findByUserId method
      jest.spyOn(sellerProfileRepository, 'findByUserId').mockResolvedValue(mockSellerProfile);
      
      // Create a product first
      const createdProduct = await productService.createProduct(productData);
      
      const updates = {
        name: 'Updated Product Name',
        price: 149.99,
        inventoryCount: 75
      };

      const product = await productService.updateProduct(createdProduct.id, updates);

      expect(product).toBeDefined();
      expect(product.id).toBe(createdProduct.id);
      expect(product.name).toBe('Updated Product Name');
      expect(product.price).toBe(149.99);
      expect(product.inventoryCount).toBe(75);
    });

    it('should throw an error if product is not found', async () => {
      const productId = 'non-existent-product';
      const updates = {
        name: 'Updated Product Name'
      };

      await expect(
        productService.updateProduct(productId, updates)
      ).rejects.toThrow('Product not found');
    });
  });

  describe('deleteProduct', () => {
    it('should delete a product successfully', async () => {
      const productData = {
        name: 'Test Product',
        description: 'This is a test product',
        mediaRefs: ['s3://bucket/image1.jpg'],
        price: 99.99,
        inventoryCount: 100,
        aiModerationScore: 0.9,
        categoryId: 'electronics',
        sellerId: 'seller-1'
      };
      
      // Mock seller profile repository
      const mockSellerProfile = new SellerProfile(
        'profile-1',
        'seller-1',
        KycLevel.Level2,
        4.5,
        SellerStatus.Active,
        new Date(),
        new Date()
      );
      
      // Mock the seller profile repository findByUserId method
      jest.spyOn(sellerProfileRepository, 'findByUserId').mockResolvedValue(mockSellerProfile);
      
      // Create a product first
      const createdProduct = await productService.createProduct(productData);
      
      await expect(productService.deleteProduct(createdProduct.id)).resolves.not.toThrow();
      
      // Verify product is deleted
      const product = await productService.getProduct(createdProduct.id);
      expect(product).toBeNull();
    });
  });
});