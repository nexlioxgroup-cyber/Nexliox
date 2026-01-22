import { Order, OrderStatus } from '../../domain/models/Order';
import { Product } from '../../domain/models/Product';
import { InventoryLock } from '../../domain/models/InventoryLock';
import { OrderRepository } from '../../domain/repositories/OrderRepository';
import { ProductRepository } from '../../domain/repositories/ProductRepository';
import { InventoryLockRepository } from '../../domain/repositories/InventoryLockRepository';
import { OrderEventRepository } from '../../domain/repositories/OrderEventRepository';
import { OrderEvent, OrderEventType } from '../../domain/models/OrderEvent';
import { InventoryService } from './InventoryService';

/**
 * Application service for order management
 */
export class OrderService {
  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly productRepository: ProductRepository,
    private readonly inventoryLockRepository: InventoryLockRepository,
    private readonly orderEventRepository: OrderEventRepository,
    private readonly inventoryService: InventoryService
  ) {}

  /**
   * Create a new order
   * @param orderData The order data
   */
  async createOrder(orderData: { userId: string; productId: string; qty: number; amount: number }): Promise<Order> {
    // Verify product exists and has sufficient inventory
    const product = await this.productRepository.findById(orderData.productId);
    if (!product) {
      throw new Error('Product not found');
    }

    // Create inventory lock using inventory service which handles inventory checking
    const inventoryLock = await this.inventoryService.createInventoryLock(
      orderData.productId,
      orderData.qty
    );

    // Create order
    const order = new Order(
      this.generateId(),
      orderData.userId,
      orderData.productId,
      orderData.qty,
      orderData.amount,
      OrderStatus.Placed,
      null,
      null,
      new Date(),
      new Date()
    );

    // Save order
    await this.orderRepository.save(order);

    // Update inventory lock with order ID
    inventoryLock.orderId = order.id;
    await this.inventoryLockRepository.save(inventoryLock);

    // Create order event
    const orderEvent = new OrderEvent(
      this.generateId(),
      order.id,
      OrderEventType.Created,
      { inventoryLockId: inventoryLock.id },
      new Date()
    );
    await this.orderEventRepository.save(orderEvent);

    return order;
  }

  /**
   * Confirm an order (process payment)
   * @param orderId The order ID
   * @param paymentRef The payment reference
   */
  async confirmOrder(orderId: string, paymentRef: string): Promise<Order> {
    const order = await this.orderRepository.findById(orderId);
    if (!order) {
      throw new Error('Order not found');
    }

    if (order.status !== OrderStatus.Placed) {
      throw new Error('Order cannot be confirmed in current status');
    }

    // Update order
    order.status = OrderStatus.Confirmed;
    order.paymentRef = paymentRef;
    order.updatedAt = new Date();

    // Save order
    await this.orderRepository.save(order);

    // Update inventory lock with order ID
    const inventoryLocks = await this.inventoryLockRepository.findByProductId(order.productId);
    if (inventoryLocks && inventoryLocks.length > 0) {
      const lock = inventoryLocks.find(l => !l.orderId);
      if (lock) {
        lock.orderId = order.id;
        await this.inventoryLockRepository.save(lock);
      }
    }

    // Create order event
    const orderEvent = new OrderEvent(
      this.generateId(),
      order.id,
      OrderEventType.PaymentProcessed,
      { paymentRef },
      new Date()
    );
    await this.orderEventRepository.save(orderEvent);

    return order;
  }

  /**
   * Cancel an order
   * @param orderId The order ID
   * @param reason The cancellation reason
   */
  async cancelOrder(orderId: string, reason: string = 'USER_CANCELLED'): Promise<Order> {
    const order = await this.orderRepository.findById(orderId);
    if (!order) {
      throw new Error('Order not found');
    }

    if (order.status !== OrderStatus.Placed && order.status !== OrderStatus.Confirmed) {
      throw new Error('Order cannot be cancelled in current status');
    }

    // Update order
    order.status = OrderStatus.Cancelled;
    order.updatedAt = new Date();

    // Save order
    await this.orderRepository.save(order);

    // Release inventory lock
    const inventoryLocks = await this.inventoryLockRepository.findByProductId(order.productId);
    if (inventoryLocks && inventoryLocks.length > 0) {
      const lock = inventoryLocks.find(l => l.orderId === order.id);
      if (lock) {
        await this.inventoryLockRepository.delete(lock.id);
        
        // Restore product inventory
        const product = await this.productRepository.findById(order.productId);
        if (product) {
          await this.productRepository.updateInventory(product.id, product.inventoryCount + order.qty);
        }
      }
    }

    // Create order event
    const orderEvent = new OrderEvent(
      this.generateId(),
      order.id,
      OrderEventType.Cancelled,
      { reason },
      new Date()
    );
    await this.orderEventRepository.save(orderEvent);

    return order;
  }

  /**
   * Mark order as shipped
   * @param orderId The order ID
   * @param deliveryRef The delivery reference
   */
  async shipOrder(orderId: string, deliveryRef: string): Promise<Order> {
    const order = await this.orderRepository.findById(orderId);
    if (!order) {
      throw new Error('Order not found');
    }

    if (order.status !== OrderStatus.Confirmed) {
      throw new Error('Order cannot be shipped in current status');
    }

    // Update order
    order.status = OrderStatus.Shipped;
    order.deliveryRef = deliveryRef;
    order.updatedAt = new Date();

    // Save order
    await this.orderRepository.save(order);

    // Create order event
    const orderEvent = new OrderEvent(
      this.generateId(),
      order.id,
      OrderEventType.Shipped,
      { deliveryRef },
      new Date()
    );
    await this.orderEventRepository.save(orderEvent);

    return order;
  }

  /**
   * Mark order as delivered
   * @param orderId The order ID
   */
  async deliverOrder(orderId: string): Promise<Order> {
    const order = await this.orderRepository.findById(orderId);
    if (!order) {
      throw new Error('Order not found');
    }

    if (order.status !== OrderStatus.Shipped) {
      throw new Error('Order cannot be delivered in current status');
    }

    // Update order
    order.status = OrderStatus.Delivered;
    order.updatedAt = new Date();

    // Save order
    await this.orderRepository.save(order);

    // Create order event
    const orderEvent = new OrderEvent(
      this.generateId(),
      order.id,
      OrderEventType.Delivered,
      {},
      new Date()
    );
    await this.orderEventRepository.save(orderEvent);

    return order;
  }

  /**
   * Get an order by ID
   * @param orderId The order ID
   */
  async getOrder(orderId: string): Promise<Order | null> {
    return await this.orderRepository.findById(orderId);
  }

  /**
   * Get orders by user ID
   * @param userId The user ID
   */
  async getOrdersByUser(userId: string): Promise<Order[]> {
    return await this.orderRepository.findByUserId(userId);
  }

  /**
   * Get orders by seller ID
   * @param sellerId The seller ID
   */
  async getOrdersBySeller(sellerId: string): Promise<Order[]> {
    return await this.orderRepository.findBySellerId(sellerId);
  }

  /**
   * Get orders by status
   * @param status The order status
   */
  async getOrdersByStatus(status: OrderStatus): Promise<Order[]> {
    return await this.orderRepository.findByStatus(status);
  }

  /**
   * Generate a unique ID
   * @private
   */
  private generateId(): string {
    return 'ord_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  /**
   * Create an order for a skill room booking
   * @param orderData The order data
   * @param scheduledTime The scheduled time for the skill room
   * @param duration The duration of the skill room session
   */
  async createSkillRoomOrder(
    orderData: { userId: string; productId: string; qty: number; amount: number },
    scheduledTime: Date,
    duration: number
  ): Promise<Order> {
    // Verify product exists and has sufficient inventory
    const product = await this.productRepository.findById(orderData.productId);
    if (!product) {
      throw new Error('Product not found');
    }

    // Verify this is a skill room product
    if (!product.isSkillRoomType()) {
      throw new Error('Product is not a skill room');
    }

    // Create inventory lock using inventory service which handles inventory checking
    const inventoryLock = await this.inventoryService.createInventoryLock(
      orderData.productId,
      orderData.qty
    );

    // Create order
    const order = new Order(
      this.generateId(),
      orderData.userId,
      orderData.productId,
      orderData.qty,
      orderData.amount,
      OrderStatus.Placed,
      null,
      null,
      new Date(),
      new Date()
    );

    // Save order
    await this.orderRepository.save(order);

    // Update inventory lock with order ID
    inventoryLock.orderId = order.id;
    await this.inventoryLockRepository.save(inventoryLock);

    // Create order event
    const orderEvent = new OrderEvent(
      this.generateId(),
      order.id,
      OrderEventType.Created,
      { inventoryLockId: inventoryLock.id, scheduledTime, duration },
      new Date()
    );
    await this.orderEventRepository.save(orderEvent);

    return order;
  }

  /**
   * Process a payout for a seller
   * @param orderId The order ID
   * @param payoutMethod The payout method
   */
  async processPayoutForOrder(orderId: string, payoutMethod: string): Promise<void> {
    const order = await this.orderRepository.findById(orderId);
    if (!order) {
      throw new Error('Order not found');
    }

    // Get the product to determine the seller
    const product = await this.productRepository.findById(order.productId);
    if (!product) {
      throw new Error('Product not found');
    }

    // Calculate payout amount (this would typically be the order amount minus fees)
    const payoutAmount = order.amount; // In a real implementation, this would subtract fees

    // In a real implementation, we would create a payout transaction
    // For now, we'll just return
    return;
  }
}

// Request interfaces
export interface CreateOrderRequest {
  userId: string;
  productId: string;
  qty: number;
  amount: number;
}