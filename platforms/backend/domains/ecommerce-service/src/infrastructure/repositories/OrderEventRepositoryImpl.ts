import { OrderEvent } from '../../domain/models/OrderEvent';
import { OrderEventRepository } from '../../domain/repositories/OrderEventRepository';
import { DatabaseConnection } from '../database/DatabaseConnection';
import { DatabaseService } from '../database/DatabaseService';
import { QueryResult } from 'pg';

/**
 * PostgreSQL implementation of OrderEventRepository
 */
export class OrderEventRepositoryImpl implements OrderEventRepository {
  private db: DatabaseService;

  constructor() {
    const dbConnection = DatabaseConnection.getInstance();
    this.db = dbConnection.getDatabaseService();
  }

  /**
   * Save an order event
   * @param orderEvent The order event to save
   */
  async save(orderEvent: OrderEvent): Promise<void> {
    const query = `
      INSERT INTO order_events (id, order_id, event_type, metadata, created_at)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (id) 
      DO UPDATE SET
        order_id = EXCLUDED.order_id,
        event_type = EXCLUDED.event_type,
        metadata = EXCLUDED.metadata,
        created_at = EXCLUDED.created_at
    `;
    
    const values = [
      orderEvent.id,
      orderEvent.orderId,
      orderEvent.eventType,
      JSON.stringify(orderEvent.metadata),
      orderEvent.createdAt
    ];
    
    await this.db.query(query, values);
  }

  /**
   * Find order events by order ID
   * @param orderId The order ID
   */
  async findByOrderId(orderId: string): Promise<OrderEvent[]> {
    const query = 'SELECT * FROM order_events WHERE order_id = $1 ORDER BY created_at DESC';
    const result: QueryResult = await this.db.query(query, [orderId]);
    
    return result.rows.map((row: any) => this.mapRowToOrderEvent(row));
  }

  /**
   * Find order events by event type
   * @param eventType The event type
   */
  async findByEventType(eventType: string): Promise<OrderEvent[]> {
    const query = 'SELECT * FROM order_events WHERE event_type = $1 ORDER BY created_at DESC';
    const result: QueryResult = await this.db.query(query, [eventType]);
    
    return result.rows.map((row: any) => this.mapRowToOrderEvent(row));
  }

  /**
   * Find order events within a date range
   * @param startDate The start date
   * @param endDate The end date
   */
  async findByDateRange(startDate: Date, endDate: Date): Promise<OrderEvent[]> {
    const query = 'SELECT * FROM order_events WHERE created_at BETWEEN $1 AND $2 ORDER BY created_at DESC';
    const result: QueryResult = await this.db.query(query, [startDate, endDate]);
    
    return result.rows.map((row: any) => this.mapRowToOrderEvent(row));
  }
  
  /**
   * Map database row to OrderEvent domain model
   * @param row Database row
   */
  private mapRowToOrderEvent(row: any): OrderEvent {
    // Handle both string and object metadata
    let metadata = row.metadata;
    if (typeof metadata === 'string') {
      try {
        metadata = JSON.parse(metadata);
      } catch (error) {
        // If parsing fails, keep the original value
        console.warn('Failed to parse metadata:', error);
      }
    }
    
    return new OrderEvent(
      row.id,
      row.order_id,
      row.event_type,
      metadata,
      row.created_at
    );
  }
}