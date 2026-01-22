import { Dispute } from '../../domain/models/Dispute';
import { DisputeRepository } from '../../domain/repositories/DisputeRepository';
import { DatabaseConnection } from '../database/DatabaseConnection';
import { DatabaseService } from '../database/DatabaseService';
import { QueryResult } from 'pg';

/**
 * PostgreSQL implementation of DisputeRepository
 */
export class DisputeRepositoryImpl implements DisputeRepository {
  private db: DatabaseService;

  constructor() {
    const dbConnection = DatabaseConnection.getInstance();
    this.db = dbConnection.getDatabaseService();
  }

  /**
   * Save a dispute
   * @param dispute The dispute to save
   */
  async save(dispute: Dispute): Promise<void> {
    const query = `
      INSERT INTO disputes (id, order_id, user_id, type, resolution, description, created_at, resolved_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      ON CONFLICT (id) 
      DO UPDATE SET
        order_id = EXCLUDED.order_id,
        user_id = EXCLUDED.user_id,
        type = EXCLUDED.type,
        resolution = EXCLUDED.resolution,
        description = EXCLUDED.description,
        created_at = EXCLUDED.created_at,
        resolved_at = EXCLUDED.resolved_at
    `;
    
    const values = [
      dispute.id,
      dispute.orderId,
      dispute.userId,
      dispute.type,
      dispute.resolution,
      dispute.description,
      dispute.createdAt,
      dispute.resolvedAt
    ];
    
    await this.db.query(query, values);
  }

  /**
   * Find a dispute by ID
   * @param id The dispute ID
   */
  async findById(id: string): Promise<Dispute | null> {
    const query = 'SELECT * FROM disputes WHERE id = $1';
    const result: QueryResult = await this.db.query(query, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapRowToDispute(result.rows[0]);
  }

  /**
   * Find disputes by order ID
   * @param orderId The order ID
   */
  async findByOrderId(orderId: string): Promise<Dispute[]> {
    const query = 'SELECT * FROM disputes WHERE order_id = $1 ORDER BY created_at DESC';
    const result: QueryResult = await this.db.query(query, [orderId]);
    
    return result.rows.map((row: any) => this.mapRowToDispute(row));
  }

  /**
   * Find disputes by user ID
   * @param userId The user ID
   */
  async findByUserId(userId: string): Promise<Dispute[]> {
    const query = 'SELECT * FROM disputes WHERE user_id = $1 ORDER BY created_at DESC';
    const result: QueryResult = await this.db.query(query, [userId]);
    
    return result.rows.map((row: any) => this.mapRowToDispute(row));
  }

  /**
   * Find disputes by type
   * @param type The dispute type
   */
  async findByType(type: string): Promise<Dispute[]> {
    const query = 'SELECT * FROM disputes WHERE type = $1 ORDER BY created_at DESC';
    const result: QueryResult = await this.db.query(query, [type]);
    
    return result.rows.map((row: any) => this.mapRowToDispute(row));
  }

  /**
   * Find unresolved disputes
   */
  async findUnresolved(): Promise<Dispute[]> {
    const query = 'SELECT * FROM disputes WHERE resolution IS NULL ORDER BY created_at DESC';
    const result: QueryResult = await this.db.query(query);
    
    return result.rows.map((row: any) => this.mapRowToDispute(row));
  }

  /**
   * Update dispute resolution
   * @param disputeId The dispute ID
   * @param resolution The resolution
   */
  async updateResolution(disputeId: string, resolution: string): Promise<void> {
    const query = `
      UPDATE disputes 
      SET resolution = $1, resolved_at = NOW()
      WHERE id = $2
    `;
    
    await this.db.query(query, [resolution, disputeId]);
  }
  
  /**
   * Map database row to Dispute domain model
   * @param row Database row
   */
  private mapRowToDispute(row: any): Dispute {
    return new Dispute(
      row.id,
      row.order_id,
      row.user_id,
      row.type,
      row.resolution,
      row.description,
      row.created_at,
      row.resolved_at
    );
  }
}