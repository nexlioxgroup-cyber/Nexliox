import { Order } from '../../domain/models/Order';
import { OrderRepository } from '../../domain/repositories/OrderRepository';
import { DatabaseConnection } from '../database/DatabaseConnection';
import { DatabaseService } from '../database/DatabaseService';
import { QueryResult } from 'pg';

/**
 * PostgreSQL implementation of OrderRepository
 */
export class OrderRepositoryImpl implements OrderRepository {
  private db: DatabaseService;

  constructor() {
    const dbConnection = DatabaseConnection.getInstance();
    this.db = dbConnection.getDatabaseService();
  }

  /**
   * Save an order
   * @param order The order to save
   */
  async save(order: Order): Promise<void> {
    const query = `
      INSERT INTO orders (id, user_id, product_id, qty, amount, status, payment_ref, delivery_ref, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      ON CONFLICT (id) 
      DO UPDATE SET
        user_id = EXCLUDED.user_id,
        product_id = EXCLUDED.product_id,
        qty = EXCLUDED.qty,
        amount = EXCLUDED.amount,
        status = EXCLUDED.status,
        payment_ref = EXCLUDED.payment_ref,
        delivery_ref = EXCLUDED.delivery_ref,
        updated_at = EXCLUDED.updated_at
    `;
    
    const values = [
      order.id,
      order.userId,
      order.productId,
      order.qty,
      order.amount,
      order.status,
      order.paymentRef,
      order.deliveryRef,
      order.createdAt,
      order.updatedAt
    ];
    
    await this.db.query(query, values);
  }

  /**
   * Find an order by ID
   * @param id The order ID
   */
  async findById(id: string): Promise<Order | null> {
    const query = 'SELECT * FROM orders WHERE id = $1';
    const result: QueryResult = await this.db.query(query, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapRowToOrder(result.rows[0]);
  }

  /**
   * Find orders by user ID
   * @param userId The user ID
   */
  async findByUserId(userId: string): Promise<Order[]> {
    const query = 'SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC';
    const result: QueryResult = await this.db.query(query, [userId]);
    
    return result.rows.map((row: any) => this.mapRowToOrder(row));
  }

  /**
   * Find orders by product ID
   * @param productId The product ID
   */
  async findByProductId(productId: string): Promise<Order[]> {
    const query = 'SELECT * FROM orders WHERE product_id = $1 ORDER BY created_at DESC';
    const result: QueryResult = await this.db.query(query, [productId]);
    
    return result.rows.map((row: any) => this.mapRowToOrder(row));
  }

  /**
   * Find orders by seller ID
   */
  async findBySellerId(sellerId: string): Promise<Order[]> {
    // Join with products table to find orders for a specific seller
    const query = `
      SELECT o.* 
      FROM orders o
      JOIN products p ON o.product_id = p.id
      WHERE p.seller_id = $1
      ORDER BY o.created_at DESC
    `;
    const result: QueryResult = await this.db.query(query, [sellerId]);
    
    return result.rows.map((row: any) => this.mapRowToOrder(row));
  }

  /**
   * Find orders by status
   * @param status The order status
   */
  async findByStatus(status: string): Promise<Order[]> {
    const query = 'SELECT * FROM orders WHERE status = $1 ORDER BY created_at DESC';
    const result: QueryResult = await this.db.query(query, [status]);
    
    return result.rows.map((row: any) => this.mapRowToOrder(row));
  }

  /**
   * Update order status
   * @param orderId The order ID
   * @param status The new status
   */
  async updateStatus(orderId: string, status: string): Promise<void> {
    const query = `
      UPDATE orders 
      SET status = $1, updated_at = NOW()
      WHERE id = $2
    `;
    
    await this.db.query(query, [status, orderId]);
  }

  /**
   * Delete an order by ID
   * @param id The order ID
   */
  async delete(id: string): Promise<void> {
    const query = 'DELETE FROM orders WHERE id = $1';
    await this.db.query(query, [id]);
  }
  
  /**
   * Map database row to Order domain model
   * @param row Database row
   */
  private mapRowToOrder(row: any): Order {
    return new Order(
      row.id,
      row.user_id,
      row.product_id,
      parseInt(row.qty),
      parseFloat(row.amount),
      row.status,
      row.payment_ref,
      row.delivery_ref,
      row.created_at,
      row.updated_at
    );
  }
}