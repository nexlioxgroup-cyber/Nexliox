import { Dispute } from '../models/Dispute';

/**
 * Repository interface for Dispute domain model
 */
export interface DisputeRepository {
  /**
   * Save a dispute
   * @param dispute The dispute to save
   */
  save(dispute: Dispute): Promise<void>;

  /**
   * Find a dispute by ID
   * @param id The dispute ID
   */
  findById(id: string): Promise<Dispute | null>;

  /**
   * Find disputes by order ID
   * @param orderId The order ID
   */
  findByOrderId(orderId: string): Promise<Dispute[]>;

  /**
   * Find disputes by user ID
   * @param userId The user ID
   */
  findByUserId(userId: string): Promise<Dispute[]>;

  /**
   * Find disputes by type
   * @param type The dispute type
   */
  findByType(type: string): Promise<Dispute[]>;

  /**
   * Find unresolved disputes
   */
  findUnresolved(): Promise<Dispute[]>;

  /**
   * Update dispute resolution
   * @param disputeId The dispute ID
   * @param resolution The resolution
   */
  updateResolution(disputeId: string, resolution: string): Promise<void>;
}