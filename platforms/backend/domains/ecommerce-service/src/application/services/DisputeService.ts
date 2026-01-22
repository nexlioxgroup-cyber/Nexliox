import { Dispute, DisputeResolution, DisputeType } from '../../domain/models/Dispute';
import { DisputeRepository } from '../../domain/repositories/DisputeRepository';
import { OrderRepository } from '../../domain/repositories/OrderRepository';

/**
 * Application service for dispute management
 */
export class DisputeService {
  constructor(
    private readonly disputeRepository: DisputeRepository,
    private readonly orderRepository: OrderRepository
  ) {}

  /**
   * Create a new dispute
   * @param disputeData The dispute data
   */
  async createDispute(disputeData: CreateDisputeRequest): Promise<Dispute> {
    // Verify order exists
    const order = await this.orderRepository.findById(disputeData.orderId);
    if (!order) {
      throw new Error('Order not found');
    }

    // Create new dispute
    const dispute = new Dispute(
      this.generateId(),
      disputeData.orderId,
      disputeData.userId,
      disputeData.type,
      null, // No resolution yet
      disputeData.description,
      new Date(),
      null // Not resolved yet
    );

    await this.disputeRepository.save(dispute);
    
    return dispute;
  }

  /**
   * Resolve a dispute
   * @param disputeId The dispute ID
   * @param resolution The resolution
   */
  async resolveDispute(disputeId: string, resolution: DisputeResolution): Promise<Dispute> {
    const dispute = await this.disputeRepository.findById(disputeId);
    if (!dispute) {
      throw new Error('Dispute not found');
    }

    if (dispute.isResolved()) {
      throw new Error('Dispute is already resolved');
    }

    dispute.resolve(resolution);
    await this.disputeRepository.save(dispute);
    
    return dispute;
  }

  /**
   * Get a dispute by ID
   * @param disputeId The dispute ID
   */
  async getDispute(disputeId: string): Promise<Dispute | null> {
    return await this.disputeRepository.findById(disputeId);
  }

  /**
   * Get disputes by order ID
   * @param orderId The order ID
   */
  async getDisputesByOrder(orderId: string): Promise<Dispute[]> {
    return await this.disputeRepository.findByOrderId(orderId);
  }

  /**
   * Get disputes by user ID
   * @param userId The user ID
   */
  async getDisputesByUser(userId: string): Promise<Dispute[]> {
    return await this.disputeRepository.findByUserId(userId);
  }

  /**
   * Get unresolved disputes
   */
  async getUnresolvedDisputes(): Promise<Dispute[]> {
    return await this.disputeRepository.findUnresolved();
  }

  /**
   * Generate a unique ID
   * @private
   */
  private generateId(): string {
    return 'disp_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }
}

// Request interfaces
export interface CreateDisputeRequest {
  orderId: string;
  userId: string;
  type: DisputeType;
  description: string;
}