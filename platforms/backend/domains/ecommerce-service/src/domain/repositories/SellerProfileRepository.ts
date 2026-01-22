import { SellerProfile } from '../models/SellerProfile';

/**
 * Repository interface for SellerProfile domain model
 */
export interface SellerProfileRepository {
  /**
   * Save a seller profile
   * @param sellerProfile The seller profile to save
   */
  save(sellerProfile: SellerProfile): Promise<void>;

  /**
   * Find a seller profile by ID
   * @param id The seller profile ID
   */
  findById(id: string): Promise<SellerProfile | null>;

  /**
   * Find a seller profile by user ID
   * @param userId The user ID
   */
  findByUserId(userId: string): Promise<SellerProfile | null>;

  /**
   * Find seller profiles by KYC level
   * @param kycLevel The KYC level
   */
  findByKycLevel(kycLevel: string): Promise<SellerProfile[]>;

  /**
   * Find seller profiles by status
   * @param status The seller status
   */
  findByStatus(status: string): Promise<SellerProfile[]>;

  /**
   * Update seller KYC level
   * @param sellerId The seller ID
   * @param kycLevel The new KYC level
   */
  updateKycLevel(sellerId: string, kycLevel: string): Promise<void>;

  /**
   * Update seller status
   * @param sellerId The seller ID
   * @param status The new status
   */
  updateStatus(sellerId: string, status: string): Promise<void>;

  /**
   * Update seller rating
   * @param sellerId The seller ID
   * @param rating The new rating
   */
  updateRating(sellerId: string, rating: number): Promise<void>;
}