import { Product, ProductType } from '../../domain/models/Product';
import { ProductRepository } from '../../domain/repositories/ProductRepository';
import { SellerProfileRepository } from '../../domain/repositories/SellerProfileRepository';

/**
 * Application service for product-related use cases
 */
export class ProductService {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly sellerProfileRepository: SellerProfileRepository
  ) {}

  /**
   * Create a new product
   * @param productData The product data
   */
  async createProduct(productData: CreateProductRequest): Promise<Product> {
    // Verify seller exists and is verified
    const sellerProfile = await this.sellerProfileRepository.findByUserId(productData.sellerId);
    if (!sellerProfile) {
      throw new Error('Seller profile not found');
    }
    
    if (!sellerProfile.isVerified()) {
      throw new Error('Seller must be verified to create products');
    }

    // Create new product
    const product = new Product(
      this.generateId(),
      productData.name,
      productData.description,
      productData.mediaRefs,
      productData.price,
      productData.inventoryCount,
      productData.aiModerationScore || 1.0,
      productData.categoryId,
      productData.sellerId,
      new Date(),
      new Date()
    );

    // Save product
    await this.productRepository.save(product);
    
    return product;
  }

  /**
   * Update a product
   * @param productId The product ID
   * @param updateData The update data
   */
  async updateProduct(productId: string, updateData: UpdateProductRequest): Promise<Product> {
    const product = await this.productRepository.findById(productId);
    if (!product) {
      throw new Error('Product not found');
    }

    // Update product fields
    if (updateData.name !== undefined) {
      product.name = updateData.name;
    }
    
    if (updateData.description !== undefined) {
      product.description = updateData.description;
    }
    
    if (updateData.mediaRefs !== undefined) {
      product.mediaRefs = updateData.mediaRefs;
    }
    
    if (updateData.price !== undefined) {
      product.updatePrice(updateData.price);
    }
    
    if (updateData.inventoryCount !== undefined) {
      product.updateInventory(updateData.inventoryCount);
    }
    
    if (updateData.categoryId !== undefined) {
      product.categoryId = updateData.categoryId;
    }
    
    product.updatedAt = new Date();

    // Save updated product
    await this.productRepository.save(product);
    
    return product;
  }

  /**
   * Get a product by ID
   * @param productId The product ID
   */
  async getProduct(productId: string): Promise<Product | null> {
    return await this.productRepository.findById(productId);
  }

  /**
   * Search products
   * @param query The search query
   */
  async searchProducts(query: string): Promise<Product[]> {
    return await this.productRepository.search(query);
  }

  /**
   * Get products by seller
   * @param sellerId The seller ID
   */
  async getProductsBySeller(sellerId: string): Promise<Product[]> {
    return await this.productRepository.findBySellerId(sellerId);
  }

  /**
   * Delete a product
   * @param productId The product ID
   */
  async deleteProduct(productId: string): Promise<void> {
    const product = await this.productRepository.findById(productId);
    if (!product) {
      throw new Error('Product not found');
    }
    
    await this.productRepository.delete(productId);
  }

  /**
   * Generate a unique ID
   * @private
   */
  private generateId(): string {
    return 'prod_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  /**
   * Create a skill room product
   * @param skillRoomData The skill room data
   */
  async createSkillRoom(skillRoomData: CreateSkillRoomRequest): Promise<Product> {
    // Verify seller exists and is verified
    const sellerProfile = await this.sellerProfileRepository.findByUserId(skillRoomData.sellerId);
    if (!sellerProfile) {
      throw new Error('Seller profile not found');
    }
    
    if (!sellerProfile.isVerified()) {
      throw new Error('Seller must be verified to create skill rooms');
    }

    // Create new skill room product
    const product = new Product(
      this.generateId(),
      skillRoomData.name,
      skillRoomData.description,
      skillRoomData.mediaRefs,
      skillRoomData.price,
      skillRoomData.inventoryCount,
      skillRoomData.aiModerationScore || 1.0,
      skillRoomData.categoryId,
      skillRoomData.sellerId,
      new Date(),
      new Date(),
      ProductType.SkillRoom,
      skillRoomData.metadata,
      false, // isCommunityDriven
      0, // communityVotes
      true, // isSkillRoom
      {
        duration: skillRoomData.duration,
        maxParticipants: skillRoomData.maxParticipants,
        scheduledTime: skillRoomData.scheduledTime,
        instructorId: skillRoomData.instructorId
      }
    );

    // Save product
    await this.productRepository.save(product);
    
    return product;
  }

  /**
   * Create a community-driven feature
   * @param featureData The feature data
   */
  async createCommunityFeature(featureData: CreateCommunityFeatureRequest): Promise<Product> {
    // Verify seller exists and is verified
    const sellerProfile = await this.sellerProfileRepository.findByUserId(featureData.sellerId);
    if (!sellerProfile) {
      throw new Error('Seller profile not found');
    }
    
    if (!sellerProfile.isVerified()) {
      throw new Error('Seller must be verified to create community features');
    }

    // Create new community-driven feature product
    const product = new Product(
      this.generateId(),
      featureData.name,
      featureData.description,
      featureData.mediaRefs,
      featureData.price,
      featureData.inventoryCount,
      featureData.aiModerationScore || 1.0,
      featureData.categoryId,
      featureData.sellerId,
      new Date(),
      new Date(),
      ProductType.CommunityFeature,
      featureData.metadata,
      true, // isCommunityDriven
      0, // communityVotes
      false // isSkillRoom
    );

    // Save product
    await this.productRepository.save(product);
    
    return product;
  }

  /**
   * Add a community vote to a product
   * @param productId The product ID
   * @param userId The user ID voting
   */
  async addCommunityVote(productId: string, userId: string): Promise<Product> {
    const product = await this.productRepository.findById(productId);
    if (!product) {
      throw new Error('Product not found');
    }

    // Update product votes
    product.addCommunityVote();
    
    // Save updated product
    await this.productRepository.save(product);
    
    // Update the vote count in the database
    await this.productRepository.updateCommunityVotes(productId, product.communityVotes);
    
    return product;
  }

  /**
   * Get community-driven products
   */
  async getCommunityDrivenProducts(): Promise<Product[]> {
    return await this.productRepository.findCommunityDrivenProducts();
  }

  /**
   * Get top community-voted products
   * @param limit Number of products to return
   */
  async getTopCommunityVotedProducts(limit: number): Promise<Product[]> {
    return await this.productRepository.getTopCommunityVotedProducts(limit);
  }

  /**
   * Get skill rooms
   */
  async getSkillRooms(): Promise<Product[]> {
    return await this.productRepository.findSkillRooms();
  }

  /**
   * Search products with filters
   * @param query The search query
   * @param filters Additional filters
   */
  async searchProductsWithFilters(query: string, filters: {
    category?: string;
    type?: string;
    minPrice?: number;
    maxPrice?: number;
    isCommunityDriven?: boolean;
  }): Promise<Product[]> {
    return await this.productRepository.searchWithFilters(query, filters);
  }

  /**
   * Get products by type
   * @param productType The product type
   */
  async getProductsByType(productType: string): Promise<Product[]> {
    return await this.productRepository.findByType(productType);
  }

  /**
   * Get products by category and type
   * @param categoryId The category ID
   * @param productType The product type
   */
  async getProductsByCategoryAndType(categoryId: string, productType: string): Promise<Product[]> {
    return await this.productRepository.findByCategoryAndType(categoryId, productType);
  }
}

// Request interfaces
export interface CreateProductRequest {
  name: string;
  description: string;
  mediaRefs: string[];
  price: number;
  inventoryCount: number;
  aiModerationScore?: number;
  categoryId: string;
  sellerId: string;
}

export interface UpdateProductRequest {
  name?: string;
  description?: string;
  mediaRefs?: string[];
  price?: number;
  inventoryCount?: number;
  categoryId?: string;
}

export interface CreateSkillRoomRequest {
  name: string;
  description: string;
  mediaRefs: string[];
  price: number;
  inventoryCount: number;
  aiModerationScore?: number;
  categoryId: string;
  sellerId: string;
  duration?: number;
  maxParticipants?: number;
  scheduledTime?: Date;
  instructorId?: string;
  metadata?: Record<string, any>;
}

export interface CreateCommunityFeatureRequest {
  name: string;
  description: string;
  mediaRefs: string[];
  price: number;
  inventoryCount: number;
  aiModerationScore?: number;
  categoryId: string;
  sellerId: string;
  metadata?: Record<string, any>;
}