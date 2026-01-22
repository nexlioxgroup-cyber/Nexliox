import { InventoryLock } from '../models/InventoryLock';

/**
 * Repository interface for InventoryLock domain model
 */
export interface InventoryLockRepository {
  /**
   * Save an inventory lock
   * @param inventoryLock The inventory lock to save
   */
  save(inventoryLock: InventoryLock): Promise<void>;

  /**
   * Find an inventory lock by ID
   * @param id The inventory lock ID
   */
  findById(id: string): Promise<InventoryLock | null>;

  /**
   * Find inventory locks by product ID
   * @param productId The product ID
   */
  findByProductId(productId: string): Promise<InventoryLock[]>;

  /**
   * Find expired inventory locks
   */
  findExpired(): Promise<InventoryLock[]>;

  /**
   * Delete an inventory lock by ID
   * @param id The inventory lock ID
   */
  delete(id: string): Promise<void>;

  /**
   * Delete expired inventory locks
   */
  deleteExpired(): Promise<number>;
}