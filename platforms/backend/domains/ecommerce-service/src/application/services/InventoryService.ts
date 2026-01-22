import { InventoryLock } from '../../domain/models/InventoryLock';
import { InventoryLockRepository } from '../../domain/repositories/InventoryLockRepository';
import { ProductRepository } from '../../domain/repositories/ProductRepository';

/**
 * Application service for inventory management
 */
export class InventoryService {
  constructor(
    private readonly inventoryLockRepository: InventoryLockRepository,
    private readonly productRepository: ProductRepository
  ) {}

  /**
   * Create an inventory lock for a product
   * @param productId The product ID
   * @param qty The quantity to lock
   * @param orderId Optional order ID to associate with the lock
   */
  async createInventoryLock(productId: string, qty: number, orderId?: string): Promise<InventoryLock> {
    // Verify product exists and has sufficient inventory
    const product = await this.productRepository.findById(productId);
    if (!product) {
      throw new Error('Product not found');
    }

    if (product.inventoryCount < qty) {
      throw new Error('Insufficient inventory');
    }

    // Create inventory lock
    const inventoryLock = new InventoryLock(
      this.generateId(),
      productId,
      qty,
      orderId || null,
      new Date(Date.now() + 15 * 60 * 1000), // 15 minutes expiration by default
      new Date()
    );

    await this.inventoryLockRepository.save(inventoryLock);
    
    return inventoryLock;
  }

  /**
   * Release an inventory lock
   * @param lockId The inventory lock ID
   */
  async releaseInventoryLock(lockId: string): Promise<void> {
    const lock = await this.inventoryLockRepository.findById(lockId);
    if (!lock) {
      throw new Error('Inventory lock not found');
    }

    await this.inventoryLockRepository.delete(lockId);
  }

  /**
   * Check if an inventory lock has expired
   * @param lockId The inventory lock ID
   */
  async isInventoryLockExpired(lockId: string): Promise<boolean> {
    const lock = await this.inventoryLockRepository.findById(lockId);
    if (!lock) {
      throw new Error('Inventory lock not found');
    }

    return lock.isExpired();
  }

  /**
   * Renew an inventory lock
   * @param lockId The inventory lock ID
   * @param minutes Additional minutes to extend the lock
   */
  async renewInventoryLock(lockId: string, minutes: number): Promise<InventoryLock> {
    const lock = await this.inventoryLockRepository.findById(lockId);
    if (!lock) {
      throw new Error('Inventory lock not found');
    }

    lock.renew(minutes);
    await this.inventoryLockRepository.save(lock);
    
    return lock;
  }

  /**
   * Get expired inventory locks
   */
  async getExpiredInventoryLocks(): Promise<InventoryLock[]> {
    return await this.inventoryLockRepository.findExpired();
  }

  /**
   * Clean up expired inventory locks
   */
  async cleanupExpiredInventoryLocks(): Promise<number> {
    return await this.inventoryLockRepository.deleteExpired();
  }

  /**
   * Generate a unique ID
   * @private
   */
  private generateId(): string {
    return 'inv_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }
}