import { Product } from '../../domain/models/Product';
import { ProductRepository } from '../../domain/repositories/ProductRepository';
import { DatabaseConnection } from '../database/DatabaseConnection';
import { DatabaseService } from '../../infrastructure/database/DatabaseService';
import { QueryResult } from 'pg';

/**
 * PostgreSQL implementation of ProductRepository
 */
export class ProductRepositoryImpl implements ProductRepository {
  private db: DatabaseService;

  constructor() {
    const dbConnection = DatabaseConnection.getInstance();
    this.db = dbConnection.getDatabaseService();
  }

  /**
   * Save a product
   * @param product The product to save
   */
  async save(product: Product): Promise<void> {
    const query = `
      INSERT INTO products (id, name, description, media_refs, price, inventory_count, ai_moderation_score, category_id, seller_id, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      ON CONFLICT (id) 
      DO UPDATE SET
        name = EXCLUDED.name,
        description = EXCLUDED.description,
        media_refs = EXCLUDED.media_refs,
        price = EXCLUDED.price,
        inventory_count = EXCLUDED.inventory_count,
        ai_moderation_score = EXCLUDED.ai_moderation_score,
        category_id = EXCLUDED.category_id,
        updated_at = EXCLUDED.updated_at
    `;
    
    const values = [
      product.id,
      product.name,
      product.description,
      JSON.stringify(product.mediaRefs),
      product.price,
      product.inventoryCount,
      product.aiModerationScore,
      product.categoryId,
      product.sellerId,
      product.createdAt,
      product.updatedAt
    ];
    
    await this.db.query(query, values);
  }

  /**
   * Find a product by ID
   * @param id The product ID
   */
  async findById(id: string): Promise<Product | null> {
    const query = 'SELECT * FROM products WHERE id = $1';
    const result = await this.db.query(query, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapRowToProduct(result.rows[0]);
  }

  /**
   * Find products by seller ID
   * @param sellerId The seller ID
   */
  async findBySellerId(sellerId: string): Promise<Product[]> {
    const query = 'SELECT * FROM products WHERE seller_id = $1 ORDER BY created_at DESC';
    const result: QueryResult = await this.db.query(query, [sellerId]);
    
    return result.rows.map((row: any) => this.mapRowToProduct(row));
  }

  /**
   * Find products by category ID
   * @param categoryId The category ID
   */
  async findByCategoryId(categoryId: string): Promise<Product[]> {
    const query = 'SELECT * FROM products WHERE category_id = $1 ORDER BY created_at DESC';
    const result: QueryResult = await this.db.query(query, [categoryId]);
    
    return result.rows.map((row: any) => this.mapRowToProduct(row));
  }

  /**
   * Search products by name or description
   * @param query The search query
   */
  async search(query: string): Promise<Product[]> {
    const searchQuery = `%${query}%`;
    const sqlQuery = `
      SELECT * FROM products 
      WHERE name ILIKE $1 OR description ILIKE $1
      ORDER BY created_at DESC
    `;
    const result: QueryResult = await this.db.query(sqlQuery, [searchQuery]);
    
    return result.rows.map((row: any) => this.mapRowToProduct(row));
  }

  /**
   * Update product inventory
   * @param productId The product ID
   * @param newInventory The new inventory count
   */
  async updateInventory(productId: string, newInventory: number): Promise<void> {
    const query = `
      UPDATE products 
      SET inventory_count = $1, updated_at = NOW()
      WHERE id = $2
    `;
    
    await this.db.query(query, [newInventory, productId]);
  }

  /**
   * Delete a product by ID
   * @param id The product ID
   */
  async delete(id: string): Promise<void> {
    const query = 'DELETE FROM products WHERE id = $1';
    await this.db.query(query, [id]);
  }
  
  /**
   * Map database row to Product domain model
   * @param row Database row
   */
  private mapRowToProduct(row: any): Product {
    // Handle media_refs that might be stored as JSON string or plain string
    let mediaRefs: string[];
    if (typeof row.media_refs === 'string') {
      try {
        // Try to parse as JSON first
        mediaRefs = JSON.parse(row.media_refs);
      } catch (e) {
        // If parsing fails, treat as a single string in an array
        mediaRefs = [row.media_refs];
      }
    } else if (Array.isArray(row.media_refs)) {
      // Already an array
      mediaRefs = row.media_refs;
    } else {
      // Fallback to empty array
      mediaRefs = [];
    }
    
    // Handle metadata that might be stored as JSON string
    let metadata: Record<string, any> | undefined;
    if (row.metadata) {
      if (typeof row.metadata === 'string') {
        try {
          metadata = JSON.parse(row.metadata);
        } catch (e) {
          metadata = row.metadata;
        }
      } else {
        metadata = row.metadata;
      }
    }
    
    // Handle skill_room_details that might be stored as JSON string
    let skillRoomDetails: any | undefined;
    if (row.skill_room_details) {
      if (typeof row.skill_room_details === 'string') {
        try {
          skillRoomDetails = JSON.parse(row.skill_room_details);
        } catch (e) {
          skillRoomDetails = row.skill_room_details;
        }
      } else {
        skillRoomDetails = row.skill_room_details;
      }
    }
    
    return new Product(
      row.id,
      row.name,
      row.description,
      mediaRefs,
      parseFloat(row.price),
      parseInt(row.inventory_count),
      parseFloat(row.ai_moderation_score),
      row.category_id,
      row.seller_id,
      row.created_at,
      row.updated_at,
      row.product_type || 'physical',
      metadata,
      row.is_community_driven || false,
      parseInt(row.community_votes) || 0,
      row.is_skill_room || false,
      skillRoomDetails
    );
  }

  /**
   * Find products by type
   * @param productType The product type
   */
  async findByType(productType: string): Promise<Product[]> {
    const query = 'SELECT * FROM products WHERE product_type = $1 ORDER BY created_at DESC';
    const result = await this.db.query(query, [productType]);
    
    return result.rows.map(row => this.mapRowToProduct(row));
  }

  /**
   * Find community-driven products
   */
  async findCommunityDrivenProducts(): Promise<Product[]> {
    const query = 'SELECT * FROM products WHERE is_community_driven = true OR product_type = $1 ORDER BY community_votes DESC, created_at DESC';
    const result = await this.db.query(query, ['community_feature']);
    
    return result.rows.map(row => this.mapRowToProduct(row));
  }

  /**
   * Update product community votes
   * @param productId The product ID
   * @param votes The new vote count
   */
  async updateCommunityVotes(productId: string, votes: number): Promise<void> {
    const query = `UPDATE products SET community_votes = $1, updated_at = NOW() WHERE id = $2`;
    await this.db.query(query, [votes, productId]);
  }

  /**
   * Find skill rooms
   */
  async findSkillRooms(): Promise<Product[]> {
    const query = 'SELECT * FROM products WHERE product_type = $1 ORDER BY created_at DESC';
    const result = await this.db.query(query, ['skill_room']);
    
    return result.rows.map(row => this.mapRowToProduct(row));
  }

  /**
   * Find products by category and type
   * @param categoryId The category ID
   * @param productType The product type
   */
  async findByCategoryAndType(categoryId: string, productType: string): Promise<Product[]> {
    const query = 'SELECT * FROM products WHERE category_id = $1 AND product_type = $2 ORDER BY created_at DESC';
    const result = await this.db.query(query, [categoryId, productType]);
    
    return result.rows.map(row => this.mapRowToProduct(row));
  }

  /**
   * Search products with filters
   * @param query The search query
   * @param filters Additional filters
   */
  async searchWithFilters(
    searchQuery: string, 
    filters: {
      category?: string;
      type?: string;
      minPrice?: number;
      maxPrice?: number;
      isCommunityDriven?: boolean;
    }
  ): Promise<Product[]> {
    let sqlQuery = `SELECT * FROM products WHERE `;
    const conditions: string[] = [];
    const values: any[] = [];
    
    // Add search condition
    if (searchQuery) {
      conditions.push('(name ILIKE $' + (values.length + 1) + ' OR description ILIKE $' + (values.length + 1) + ')');
      values.push('%' + searchQuery + '%');
    }
    
    // Add category filter
    if (filters.category) {
      conditions.push('category_id = $' + (values.length + 1));
      values.push(filters.category);
    }
    
    // Add type filter
    if (filters.type) {
      conditions.push('product_type = $' + (values.length + 1));
      values.push(filters.type);
    }
    
    // Add min price filter
    if (filters.minPrice !== undefined) {
      conditions.push('price >= $' + (values.length + 1));
      values.push(filters.minPrice);
    }
    
    // Add max price filter
    if (filters.maxPrice !== undefined) {
      conditions.push('price <= $' + (values.length + 1));
      values.push(filters.maxPrice);
    }
    
    // Add community-driven filter
    if (filters.isCommunityDriven !== undefined) {
      conditions.push('is_community_driven = $' + (values.length + 1));
      values.push(filters.isCommunityDriven);
    }
    
    // Combine conditions
    sqlQuery += conditions.join(' AND ');
    sqlQuery += ' ORDER BY created_at DESC';
    
    const result = await this.db.query(sqlQuery, values);
    return result.rows.map(row => this.mapRowToProduct(row));
  }

  /**
   * Get top community-voted products
   * @param limit Number of products to return
   */
  async getTopCommunityVotedProducts(limit: number): Promise<Product[]> {
    const query = 'SELECT * FROM products WHERE community_votes > 0 ORDER BY community_votes DESC, created_at DESC LIMIT $1';
    const result = await this.db.query(query, [limit]);
    
    return result.rows.map(row => this.mapRowToProduct(row));
  }

  /**
   * Create a community feature product
   * @param product The community feature product
   */
  async createCommunityFeature(product: Product): Promise<void> {
    const query = `
      INSERT INTO products (id, name, description, media_refs, price, inventory_count, ai_moderation_score, category_id, seller_id, created_at, updated_at, product_type, metadata, is_community_driven, community_votes, is_skill_room, skill_room_details)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
    `;
    
    const values = [
      product.id,
      product.name,
      product.description,
      JSON.stringify(product.mediaRefs),
      product.price,
      product.inventoryCount,
      product.aiModerationScore,
      product.categoryId,
      product.sellerId,
      product.createdAt,
      product.updatedAt,
      product.productType,
      product.metadata ? JSON.stringify(product.metadata) : null,
      product.isCommunityDriven,
      product.communityVotes,
      product.isSkillRoom,
      product.skillRoomDetails ? JSON.stringify(product.skillRoomDetails) : null
    ];
    
    await this.db.query(query, values);
  }
}