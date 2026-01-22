import { Order } from '../models/Order';

/**
 * Repository interface for Order domain model
 */
export interface OrderRepository {
  /**
   * Save an order
   * @param order The order to save
   */
  save(order: Order): Promise<void>;

  /**
   * Find an order by ID
   * @param id The order ID
   */
  findById(id: string): Promise<Order | null>;

  /**
   * Find orders by user ID
   * @param userId The user ID
   */
  findByUserId(userId: string): Promise<Order[]>;

  /**
   * Find orders by product ID
   * @param productId The product ID
   */
  findByProductId(productId: string): Promise<Order[]>;

  /**
   * Find orders by seller ID
   * @param sellerId The seller ID
   */
  findBySellerId(sellerId: string): Promise<Order[]>;

  /**
   * Find orders by status
   * @param status The order status
   */
  findByStatus(status: string): Promise<Order[]>;

  /**
   * Update order status
   * @param orderId The order ID
   * @param status The new status
   */
  updateStatus(orderId: string, status: string): Promise<void>;

  /**
   * Delete an order by ID
   * @param id The order ID
   */
  delete(id: string): Promise<void>;
}