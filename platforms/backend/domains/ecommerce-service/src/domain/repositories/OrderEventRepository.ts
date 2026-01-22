import { OrderEvent } from '../models/OrderEvent';

/**
 * Repository interface for OrderEvent domain model
 */
export interface OrderEventRepository {
  /**
   * Save an order event
   * @param orderEvent The order event to save
   */
  save(orderEvent: OrderEvent): Promise<void>;

  /**
   * Find order events by order ID
   * @param orderId The order ID
   */
  findByOrderId(orderId: string): Promise<OrderEvent[]>;

  /**
   * Find order events by event type
   * @param eventType The event type
   */
  findByEventType(eventType: string): Promise<OrderEvent[]>;

  /**
   * Find order events within a date range
   * @param startDate The start date
   * @param endDate The end date
   */
  findByDateRange(startDate: Date, endDate: Date): Promise<OrderEvent[]>;
}