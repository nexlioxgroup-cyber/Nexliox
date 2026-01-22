import { InventoryLock } from '../../domain/models/InventoryLock';
import { InventoryLockRepository } from '../../domain/repositories/InventoryLockRepository';
import { DatabaseConnection } from '../database/DatabaseConnection';
import { DatabaseService } from '../database/DatabaseService';
import { QueryResult } from 'pg';

/**
 * PostgreSQL implementation of InventoryLockRepository
 */
export class InventoryLockRepositoryImpl implements InventoryLockRepository {
  private db: DatabaseService;

  constructor() {
    const dbConnection = DatabaseConnection.getInstance();
    this.db = dbConnection.getDatabaseService();
  }

  /**
   * Save an inventory lock
   * @param inventoryLock The inventory lock to save
   */
  async save(inventoryLock: InventoryLock): Promise<void> {
    const query = `
      INSERT INTO inventory_locks (id, product_id, reserved_qty, order_id, expires_at, created_at)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (id) 
      DO UPDATE SET
        product_id = EXCLUDED.product_id,
        reserved_qty = EXCLUDED.reserved_qty,
        order_id = EXCLUDED.order_id,
        expires_at = EXCLUDED.expires_at,
        created_at = EXCLUDED.created_at
    `;
    
    const values = [
      inventoryLock.id,
      inventoryLock.productId,
      inventoryLock.reservedQty,
      inventoryLock.orderId,
      inventoryLock.expiresAt,
      inventoryLock.createdAt
    ];
    
    await this.db.query(query, values);
  }

  /**
   * Find an inventory lock by ID
   * @param id The inventory lock ID
   */
  async findById(id: string): Promise<InventoryLock | null> {
    const query = 'SELECT * FROM inventory_locks WHERE id = $1';
    const result: QueryResult = await this.db.query(query, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapRowToInventoryLock(result.rows[0]);
  }

  /**
   * Find inventory locks by product ID
   * @param productId The product ID
   */
  async findByProductId(productId: string): Promise<InventoryLock[]> {
    const query = 'SELECT * FROM inventory_locks WHERE product_id = $1 ORDER BY created_at DESC';
    const result: QueryResult = await this.db.query(query, [productId]);
    
    return result.rows.map((row: any) => this.mapRowToInventoryLock(row));
  }

  /**
   * Find expired inventory locks
   */
  async findExpired(): Promise<InventoryLock[]> {
    const query = 'SELECT * FROM inventory_locks WHERE expires_at <= NOW() ORDER BY created_at DESC';
    const result: QueryResult = await this.db.query(query);
    
    return result.rows.map((row: any) => this.mapRowToInventoryLock(row));
  }

  /**
   * Delete an inventory lock by ID
   * @param id The inventory lock ID
   */
  async delete(id: string): Promise<void> {
    const query = 'DELETE FROM inventory_locks WHERE id = $1';
    await this.db.query(query, [id]);
  }

  /**
   * Delete expired inventory locks
   */
  async deleteExpired(): Promise<number> {
    const query = 'DELETE FROM inventory_locks WHERE expires_at <= NOW() RETURNING id';
    const result: QueryResult = await this.db.query(query);
    return result.rowCount || 0;
  }
  
  /**
   * Map database row to InventoryLock domain model
   * @param row Database row
   */
  private mapRowToInventoryLock(row: any): InventoryLock {
    return new InventoryLock(
      row.id,
      row.product_id,
      parseInt(row.reserved_qty),
      row.order_id,
      row.expires_at,
      row.created_at
    );
  }
}