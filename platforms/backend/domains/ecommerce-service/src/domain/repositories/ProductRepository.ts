import { Product } from '../models/Product';

/**
 * Repository interface for Product domain model
 */
export interface ProductRepository {
  /**
   * Save a product
   * @param product The product to save
   */
  save(product: Product): Promise<void>;

  /**
   * Find a product by ID
   * @param id The product ID
   */
  findById(id: string): Promise<Product | null>;

  /**
   * Find products by seller ID
   * @param sellerId The seller ID
   */
  findBySellerId(sellerId: string): Promise<Product[]>;

  /**
   * Find products by category ID
   * @param categoryId The category ID
   */
  findByCategoryId(categoryId: string): Promise<Product[]>;

  /**
   * Search products by name or description
   * @param query The search query
   */
  search(query: string): Promise<Product[]>;

  /**
   * Update product inventory
   * @param productId The product ID
   * @param newInventory The new inventory count
   */
  updateInventory(productId: string, newInventory: number): Promise<void>;

  /**
   * Delete a product by ID
   * @param id The product ID
   */
  delete(id: string): Promise<void>;

  /**
   * Find products by type
   * @param productType The product type
   */
  findByType(productType: string): Promise<Product[]>;

  /**
   * Find community-driven products
   */
  findCommunityDrivenProducts(): Promise<Product[]>;

  /**
   * Update product community votes
   * @param productId The product ID
   * @param votes The new vote count
   */
  updateCommunityVotes(productId: string, votes: number): Promise<void>;

  /**
   * Find skill rooms
   */
  findSkillRooms(): Promise<Product[]>;

  /**
   * Find products by category and type
   * @param categoryId The category ID
   * @param productType The product type
   */
  findByCategoryAndType(categoryId: string, productType: string): Promise<Product[]>;

  /**
   * Search products with filters
   * @param query The search query
   * @param filters Additional filters
   */
  searchWithFilters(query: string, filters: {
    category?: string;
    type?: string;
    minPrice?: number;
    maxPrice?: number;
    isCommunityDriven?: boolean;
  }): Promise<Product[]>;

  /**
   * Get top community-voted products
   * @param limit Number of products to return
   */
  getTopCommunityVotedProducts(limit: number): Promise<Product[]>;

  /**
   * Create a community feature product
   * @param product The community feature product
   */
  createCommunityFeature(product: Product): Promise<void>;
}