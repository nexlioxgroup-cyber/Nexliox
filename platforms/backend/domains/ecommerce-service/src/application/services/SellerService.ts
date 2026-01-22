import { SellerProfile, KycLevel, SellerStatus } from '../../domain/models/SellerProfile';
import { SellerProfileRepository } from '../../domain/repositories/SellerProfileRepository';

/**
 * Application service for seller-related operations
 */
export class SellerService {
  constructor(
    private readonly sellerProfileRepository: SellerProfileRepository
  ) {}

  /**
   * Create a new seller profile
   * @param sellerData The seller data
   */
  async createSellerProfile(sellerData: CreateSellerRequest): Promise<SellerProfile> {
    // Check if a seller profile already exists for this user
    const existingProfile = await this.sellerProfileRepository.findByUserId(sellerData.userId);
    if (existingProfile) {
      throw new Error('Seller profile already exists for this user');
    }

    // Create new seller profile
    const sellerProfile = new SellerProfile(
      this.generateId(),
      sellerData.userId,
      sellerData.kycLevel || KycLevel.Level1,
      sellerData.rating || 0,
      sellerData.status || SellerStatus.Active,
      new Date(),
      new Date()
    );

    await this.sellerProfileRepository.save(sellerProfile);
    
    return sellerProfile;
  }

  /**
   * Update a seller profile
   * @param sellerId The seller ID
   * @param updateData The update data
   */
  async updateSellerProfile(sellerId: string, updateData: UpdateSellerRequest): Promise<SellerProfile> {
    const sellerProfile = await this.sellerProfileRepository.findById(sellerId);
    if (!sellerProfile) {
      throw new Error('Seller profile not found');
    }

    // Update seller profile fields
    if (updateData.kycLevel !== undefined) {
      sellerProfile.updateKycLevel(updateData.kycLevel);
    }
    
    if (updateData.rating !== undefined) {
      sellerProfile.updateRating(updateData.rating);
    }
    
    if (updateData.status !== undefined) {
      sellerProfile.updateStatus(updateData.status);
    }
    
    sellerProfile.updatedAt = new Date();

    await this.sellerProfileRepository.save(sellerProfile);
    
    return sellerProfile;
  }

  /**
   * Get a seller profile by ID
   * @param sellerId The seller ID
   */
  async getSellerProfile(sellerId: string): Promise<SellerProfile | null> {
    return await this.sellerProfileRepository.findById(sellerId);
  }

  /**
   * Get a seller profile by user ID
   * @param userId The user ID
   */
  async getSellerProfileByUserId(userId: string): Promise<SellerProfile | null> {
    return await this.sellerProfileRepository.findByUserId(userId);
  }

  /**
   * Update seller KYC level
   * @param sellerId The seller ID
   * @param kycLevel The new KYC level
   */
  async updateSellerKycLevel(sellerId: string, kycLevel: KycLevel): Promise<SellerProfile> {
    const sellerProfile = await this.sellerProfileRepository.findById(sellerId);
    if (!sellerProfile) {
      throw new Error('Seller profile not found');
    }

    sellerProfile.updateKycLevel(kycLevel);
    sellerProfile.updatedAt = new Date();
    
    await this.sellerProfileRepository.save(sellerProfile);
    
    return sellerProfile;
  }

  /**
   * Update seller status
   * @param sellerId The seller ID
   * @param status The new status
   */
  async updateSellerStatus(sellerId: string, status: SellerStatus): Promise<SellerProfile> {
    const sellerProfile = await this.sellerProfileRepository.findById(sellerId);
    if (!sellerProfile) {
      throw new Error('Seller profile not found');
    }

    sellerProfile.updateStatus(status);
    sellerProfile.updatedAt = new Date();
    
    await this.sellerProfileRepository.save(sellerProfile);
    
    return sellerProfile;
  }

  /**
   * Update seller rating
   * @param sellerId The seller ID
   * @param rating The new rating
   */
  async updateSellerRating(sellerId: string, rating: number): Promise<SellerProfile> {
    const sellerProfile = await this.sellerProfileRepository.findById(sellerId);
    if (!sellerProfile) {
      throw new Error('Seller profile not found');
    }

    sellerProfile.updateRating(rating);
    sellerProfile.updatedAt = new Date();
    
    await this.sellerProfileRepository.save(sellerProfile);
    
    return sellerProfile;
  }

  /**
   * Generate a unique ID
   * @private
   */
  private generateId(): string {
    return 'sell_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  /**
   * Get seller's total sales amount
   * @param sellerId The seller ID
   */
  async getSellerTotalSales(sellerId: string): Promise<number> {
    // This would require joining with orders table to calculate total sales
    // For now, returning 0 - in a real implementation, this would query the database
    return 0;
  }

  /**
   * Get seller's total payout amount
   * @param sellerId The seller ID
   */
  async getSellerTotalPayouts(sellerId: string): Promise<number> {
    // This would require joining with payout_transactions table to calculate total payouts
    // For now, returning 0 - in a real implementation, this would query the database
    return 0;
  }

  /**
   * Get seller's active products count
   * @param sellerId The seller ID
   */
  async getSellerActiveProductsCount(sellerId: string): Promise<number> {
    // This would require joining with products table to count active products
    // For now, returning 0 - in a real implementation, this would query the database
    return 0;
  }
}

// Request interfaces
export interface CreateSellerRequest {
  userId: string;
  kycLevel?: KycLevel;
  rating?: number;
  status?: SellerStatus;
}

export interface UpdateSellerRequest {
  kycLevel?: KycLevel;
  rating?: number;
  status?: SellerStatus;
}