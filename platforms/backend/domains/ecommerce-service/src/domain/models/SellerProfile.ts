/**
 * SellerProfile domain model representing a seller's information and status
 */
export class SellerProfile {
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public kycLevel: KycLevel,
    public rating: number,
    public status: SellerStatus,
    public readonly createdAt: Date,
    public updatedAt: Date
  ) {
    // Validate required fields
    if (!id || !userId) {
      throw new Error('SellerProfile must have id and userId');
    }
    
    if (rating < 0 || rating > 5) {
      throw new Error('Seller rating must be between 0 and 5');
    }
  }

  /**
   * Update seller KYC level
   * @param newKycLevel The new KYC level
   */
  updateKycLevel(newKycLevel: KycLevel): void {
    this.kycLevel = newKycLevel;
  }

  /**
   * Update seller rating
   * @param newRating The new rating
   */
  updateRating(newRating: number): void {
    if (newRating < 0 || newRating > 5) {
      throw new Error('Seller rating must be between 0 and 5');
    }
    this.rating = newRating;
  }

  /**
   * Update seller status
   * @param newStatus The new status
   */
  updateStatus(newStatus: SellerStatus): void {
    this.status = newStatus;
  }

  /**
   * Check if seller is verified (KYC level 2 or higher)
   */
  isVerified(): boolean {
    return this.kycLevel === KycLevel.Level2 || this.kycLevel === KycLevel.Level3;
  }

  /**
   * Check if seller can create premium products
   */
  canCreatePremiumProducts(): boolean {
    return this.kycLevel === KycLevel.Level2 || this.kycLevel === KycLevel.Level3;
  }
}

export enum KycLevel {
  Level1 = 'level_1', // Email and phone verification
  Level2 = 'level_2', // ID verification
  Level3 = 'level_3'  // ID + face match + address verification
}

export enum SellerStatus {
  Active = 'active',
  Suspended = 'suspended',
  Banned = 'banned'
}