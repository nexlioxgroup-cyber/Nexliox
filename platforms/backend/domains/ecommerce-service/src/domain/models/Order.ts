/**
 * Order domain model representing a customer's purchase
 */
export class Order {
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public readonly productId: string,
    public readonly qty: number,
    public readonly amount: number,
    public status: OrderStatus,
    public paymentRef: string | null,
    public deliveryRef: string | null,
    public readonly createdAt: Date,
    public updatedAt: Date
  ) {
    // Validate required fields
    if (!id || !userId || !productId) {
      throw new Error('Order must have id, userId, and productId');
    }
    
    if (qty <= 0) {
      throw new Error('Order quantity must be positive');
    }
    
    if (amount < 0) {
      throw new Error('Order amount cannot be negative');
    }
    
    if (!status) {
      throw new Error('Order must have a status');
    }
  }

  /**
   * Update order status
   * @param newStatus The new status
   */
  updateStatus(newStatus: OrderStatus): void {
    this.status = newStatus;
  }

  /**
   * Check if order can be cancelled
   */
  canBeCancelled(): boolean {
    return this.status === OrderStatus.Placed || this.status === OrderStatus.Confirmed;
  }

  /**
   * Check if order is completed
   */
  isCompleted(): boolean {
    return this.status === OrderStatus.Delivered || this.status === OrderStatus.Refunded;
  }
}

export enum OrderStatus {
  Placed = 'placed',
  Confirmed = 'confirmed',
  Shipped = 'shipped',
  Delivered = 'delivered',
  Cancelled = 'cancelled',
  Refunded = 'refunded',
  Disputed = 'disputed'
}