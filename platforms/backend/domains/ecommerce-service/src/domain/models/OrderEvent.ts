/**
 * OrderEvent domain model representing events in the order lifecycle
 */
export class OrderEvent {
  constructor(
    public readonly id: string,
    public readonly orderId: string,
    public readonly eventType: OrderEventType,
    public readonly metadata: Record<string, any>, // JSONB in database
    public readonly createdAt: Date
  ) {
    // Validate required fields
    if (!id || !orderId || !eventType) {
      throw new Error('OrderEvent must have id, orderId, and eventType');
    }
  }
}

export enum OrderEventType {
  Created = 'order.created',
  Updated = 'order.updated',
  StatusChanged = 'order.status.changed',
  PaymentProcessed = 'order.payment.processed',
  Shipped = 'order.shipped',
  Delivered = 'order.delivered',
  Cancelled = 'order.cancelled',
  Refunded = 'order.refunded',
  Disputed = 'order.disputed'
}