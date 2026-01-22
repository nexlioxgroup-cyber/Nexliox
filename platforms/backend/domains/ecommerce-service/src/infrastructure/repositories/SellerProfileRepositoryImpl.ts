import { SellerProfile } from '../../domain/models/SellerProfile';
import { SellerProfileRepository } from '../../domain/repositories/SellerProfileRepository';
import { DatabaseConnection } from '../database/DatabaseConnection';
import { DatabaseService } from '../database/DatabaseService';
import { QueryResult } from 'pg';

/**
 * PostgreSQL implementation of SellerProfileRepository
 */
export class SellerProfileRepositoryImpl implements SellerProfileRepository {
  private db: DatabaseService;

  constructor() {
    const dbConnection = DatabaseConnection.getInstance();
    this.db = dbConnection.getDatabaseService();
  }

  /**
   * Save a seller profile
   * @param sellerProfile The seller profile to save
   */
  async save(sellerProfile: SellerProfile): Promise<void> {
    const query = `
      INSERT INTO seller_profiles (id, user_id, kyc_level, rating, status, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      ON CONFLICT (id) 
      DO UPDATE SET
        user_id = EXCLUDED.user_id,
        kyc_level = EXCLUDED.kyc_level,
        rating = EXCLUDED.rating,
        status = EXCLUDED.status,
        updated_at = EXCLUDED.updated_at
    `;
    
    const values = [
      sellerProfile.id,
      sellerProfile.userId,
      sellerProfile.kycLevel,
      sellerProfile.rating,
      sellerProfile.status,
      sellerProfile.createdAt,
      sellerProfile.updatedAt
    ];
    
    await this.db.query(query, values);
  }

  /**
   * Find a seller profile by ID
   * @param id The seller profile ID
   */
  async findById(id: string): Promise<SellerProfile | null> {
    const query = 'SELECT * FROM seller_profiles WHERE id = $1';
    const result: QueryResult = await this.db.query(query, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapRowToSellerProfile(result.rows[0]);
  }

  /**
   * Find a seller profile by user ID
   * @param userId The user ID
   */
  async findByUserId(userId: string): Promise<SellerProfile | null> {
    const query = 'SELECT * FROM seller_profiles WHERE user_id = $1';
    const result: QueryResult = await this.db.query(query, [userId]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapRowToSellerProfile(result.rows[0]);
  }

  /**
   * Find seller profiles by KYC level
   * @param kycLevel The KYC level
   */
  async findByKycLevel(kycLevel: string): Promise<SellerProfile[]> {
    const query = 'SELECT * FROM seller_profiles WHERE kyc_level = $1 ORDER BY created_at DESC';
    const result: QueryResult = await this.db.query(query, [kycLevel]);
    
    return result.rows.map((row: any) => this.mapRowToSellerProfile(row));
  }

  /**
   * Find seller profiles by status
   * @param status The seller status
   */
  async findByStatus(status: string): Promise<SellerProfile[]> {
    const query = 'SELECT * FROM seller_profiles WHERE status = $1 ORDER BY created_at DESC';
    const result: QueryResult = await this.db.query(query, [status]);
    
    return result.rows.map((row: any) => this.mapRowToSellerProfile(row));
  }

  /**
   * Update seller KYC level
   * @param sellerId The seller ID
   * @param kycLevel The new KYC level
   */
  async updateKycLevel(sellerId: string, kycLevel: string): Promise<void> {
    const query = `
      UPDATE seller_profiles 
      SET kyc_level = $1, updated_at = NOW()
      WHERE id = $2
    `;
    
    await this.db.query(query, [kycLevel, sellerId]);
  }

  /**
   * Update seller status
   * @param sellerId The seller ID
   * @param status The new status
   */
  async updateStatus(sellerId: string, status: string): Promise<void> {
    const query = `
      UPDATE seller_profiles 
      SET status = $1, updated_at = NOW()
      WHERE id = $2
    `;
    
    await this.db.query(query, [status, sellerId]);
  }

  /**
   * Update seller rating
   * @param sellerId The seller ID
   * @param rating The new rating
   */
  async updateRating(sellerId: string, rating: number): Promise<void> {
    const query = `
      UPDATE seller_profiles 
      SET rating = $1, updated_at = NOW()
      WHERE id = $2
    `;
    
    await this.db.query(query, [rating, sellerId]);
  }
  
  /**
   * Map database row to SellerProfile domain model
   * @param row Database row
   */
  private mapRowToSellerProfile(row: any): SellerProfile {
    return new SellerProfile(
      row.id,
      row.user_id,
      row.kyc_level,
      parseFloat(row.rating),
      row.status,
      row.created_at,
      row.updated_at
    );
  }
}