import { Product } from '../../domain/models/Product';
import { ProductRepository } from '../../domain/repositories/ProductRepository';
import { DatabaseConnection } from '../../infrastructure/database/DatabaseConnection';
import { DatabaseService } from '../../infrastructure/database/DatabaseService';
import { QueryResult } from 'pg';

export class CommunityFeatureService {
  private db: DatabaseService;
  private productRepository: ProductRepository;

  constructor(productRepository: ProductRepository) {
    const dbConnection = DatabaseConnection.getInstance();
    this.db = dbConnection.getDatabaseService();
    this.productRepository = productRepository;
  }

  /**
   * Submit a community-driven feature
   * @param featureData The feature data
   */
  async submitFeature(featureData: SubmitCommunityFeatureRequest): Promise<Product> {
    // Create a community feature product
    const productId = 'prod_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    const product = new Product(
      productId,
      featureData.name,
      featureData.description,
      featureData.mediaRefs || [],
      featureData.price || 0, // Community features can be free initially
      featureData.inventoryCount || 0,
      1.0, // aiModerationScore - Community features start with high score
      featureData.categoryId,
      featureData.submitterId,
      new Date(),
      new Date(),
      'community_feature' as any, // productType
      featureData.metadata,
      true, // isCommunityDriven
      0, // communityVotes
      false // isSkillRoom
    );
    
    // Save the product using the repository
    await this.productRepository.createCommunityFeature(product);
    
    return product;
  }

  /**
   * Vote for a community feature
   * @param productId The product ID
   * @param userId The user ID voting
   */
  async voteForFeature(productId: string, userId: string): Promise<Product> {
    // Check if user has already voted for this feature
    const existingVote = await this.hasUserVoted(productId, userId);
    if (existingVote) {
      throw new Error('User has already voted for this feature');
    }

    // Add the vote to the database
    await this.addVoteToDatabase(productId, userId);

    // Update the product with the new vote count
    const product = await this.productRepository.findById(productId);
    if (!product) {
      throw new Error('Product not found');
    }

    // Add the vote to the product object
    product.addCommunityVote();

    // Save the updated product
    await this.productRepository.save(product);

    // Update the vote count in the database
    await this.productRepository.updateCommunityVotes(productId, product.communityVotes);

    return product;
  }

  /**
   * Check if a user has already voted for a feature
   * @param productId The product ID
   * @param userId The user ID
   */
  async hasUserVoted(productId: string, userId: string): Promise<boolean> {
    const query = 'SELECT id FROM community_feature_votes WHERE product_id = $1 AND user_id = $2';
    const result: QueryResult = await this.db.query(query, [productId, userId]);
    
    return result.rows.length > 0;
  }

  /**
   * Add a vote to the database
   * @param productId The product ID
   * @param userId The user ID
   */
  private async addVoteToDatabase(productId: string, userId: string): Promise<void> {
    const query = `
      INSERT INTO community_feature_votes (id, product_id, user_id, created_at)
      VALUES ($1, $2, $3, $4)
    `;
    const voteId = 'vote_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    
    await this.db.query(query, [voteId, productId, userId, new Date()]);
  }

  /**
   * Get all votes for a feature
   * @param productId The product ID
   */
  async getVotesForFeature(productId: string): Promise<CommunityFeatureVote[]> {
    const query = `
      SELECT * FROM community_feature_votes 
      WHERE product_id = $1 
      ORDER BY created_at DESC
    `;
    const result: QueryResult = await this.db.query(query, [productId]);
    
    return result.rows.map(row => this.mapRowToVote(row));
  }

  /**
   * Get top community-voted features
   * @param limit Number of features to return
   */
  async getTopCommunityFeatures(limit: number = 10): Promise<Product[]> {
    return await this.productRepository.getTopCommunityVotedProducts(limit);
  }

  /**
   * Get all community-driven features
   */
  async getAllCommunityFeatures(): Promise<Product[]> {
    return await this.productRepository.findCommunityDrivenProducts();
  }

  /**
   * Get features by category
   * @param categoryId The category ID
   */
  async getCommunityFeaturesByCategory(categoryId: string): Promise<Product[]> {
    const query = `
      SELECT * FROM products 
      WHERE category_id = $1 
      AND (is_community_driven = true OR product_type = 'community_feature')
      ORDER BY community_votes DESC, created_at DESC
    `;
    const result: QueryResult = await this.db.query(query, [categoryId]);
    
    return result.rows.map(row => {
      // This is a simplified mapping - in a real implementation, you'd use the full mapping logic
      // from the ProductRepositoryImpl
      return new Product(
        row.id,
        row.name,
        row.description,
        row.media_refs || [],
        parseFloat(row.price),
        parseInt(row.inventory_count),
        parseFloat(row.ai_moderation_score),
        row.category_id,
        row.seller_id,
        row.created_at,
        row.updated_at,
        row.product_type || 'community_feature',
        row.metadata ? JSON.parse(row.metadata || '{}') : undefined,
        row.is_community_driven || false,
        parseInt(row.community_votes) || 0,
        row.is_skill_room || false,
        row.skill_room_details ? JSON.parse(row.skill_room_details || '{}') : undefined
      );
    });
  }

  /**
   * Promote a community feature to a full product
   * @param productId The product ID to promote
   * @param promotionData Additional data for promotion
   */
  async promoteFeature(productId: string, promotionData: PromoteFeatureRequest): Promise<Product> {
    const product = await this.productRepository.findById(productId);
    if (!product) {
      throw new Error('Product not found');
    }

    // Update the product type and other details
    product.productType = 'physical' as any; // or another appropriate type
    product.price = promotionData.price;
    product.inventoryCount = promotionData.inventoryCount;
    product.isCommunityDriven = false; // No longer community-driven since it's promoted

    // Update any additional metadata
    if (promotionData.metadata) {
      if (!product.metadata) {
        product.metadata = {};
      }
      Object.assign(product.metadata, promotionData.metadata);
    }

    // Save the updated product
    await this.productRepository.save(product);

    return product;
  }

  /**
   * Get vote count for a feature
   * @param productId The product ID
   */
  async getVoteCount(productId: string): Promise<number> {
    const query = 'SELECT COUNT(*) as count FROM community_feature_votes WHERE product_id = $1';
    const result: QueryResult = await this.db.query(query, [productId]);
    
    return parseInt(result.rows[0].count) || 0;
  }

  /**
   * Get user's voting history
   * @param userId The user ID
   */
  async getUserVotingHistory(userId: string): Promise<CommunityFeatureVote[]> {
    const query = `
      SELECT * FROM community_feature_votes 
      WHERE user_id = $1 
      ORDER BY created_at DESC
    `;
    const result: QueryResult = await this.db.query(query, [userId]);
    
    return result.rows.map(row => this.mapRowToVote(row));
  }

  /**
   * Map database row to CommunityFeatureVote
   * @param row Database row
   */
  private mapRowToVote(row: any): CommunityFeatureVote {
    return {
      id: row.id,
      productId: row.product_id,
      userId: row.user_id,
      createdAt: row.created_at
    };
  }
}

export interface SubmitCommunityFeatureRequest {
  name: string;
  description: string;
  mediaRefs?: string[];
  price?: number;
  inventoryCount?: number;
  categoryId: string;
  submitterId: string;
  metadata?: Record<string, any>;
}

export interface PromoteFeatureRequest {
  price: number;
  inventoryCount: number;
  metadata?: Record<string, any>;
}

export interface CommunityFeatureVote {
  id: string;
  productId: string;
  userId: string;
  createdAt: Date;
}