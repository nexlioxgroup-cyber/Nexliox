/**
 * Dispute domain model representing a dispute raised for an order
 */
export class Dispute {
  constructor(
    public readonly id: string,
    public readonly orderId: string,
    public readonly userId: string,
    public readonly type: DisputeType,
    public resolution: DisputeResolution | null,
    public readonly description: string,
    public readonly createdAt: Date,
    public resolvedAt: Date | null
  ) {
    // Validate required fields
    if (!id || !orderId || !userId || !type || !description) {
      throw new Error('Dispute must have id, orderId, userId, type, and description');
    }
  }

  /**
   * Resolve the dispute
   * @param resolution The resolution type
   */
  resolve(resolution: DisputeResolution): void {
    this.resolution = resolution;
    this.resolvedAt = new Date();
  }

  /**
   * Check if dispute is resolved
   */
  isResolved(): boolean {
    return this.resolution !== null && this.resolvedAt !== null;
  }
}

export enum DisputeType {
  Quality = 'quality',
  Delivery = 'delivery',
  Damaged = 'damaged',
  NotAsDescribed = 'not_as_described',
  Other = 'other'
}

export enum DisputeResolution {
  Refund = 'refund',
  Replacement = 'replacement',
  PartialRefund = 'partial_refund',
  Rejected = 'rejected'
}