import { FastifyRequest, FastifyReply } from 'fastify';
import { OrderService } from '../../application/services/OrderService';

/**
 * REST controller for order-related endpoints
 */
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  /**
   * Create a new order (checkout)
   * POST /orders/checkout
   */
  async createOrder(request: FastifyRequest, reply: FastifyReply) {
    try {
      const orderData = request.body as any;
      const order = await this.orderService.createOrder(orderData);
      return reply.status(201).send(order);
    } catch (error: any) {
      return reply.status(400).send({ error: error.message });
    }
  }

  /**
   * Confirm an order (after payment)
   * POST /orders/:id/confirm
   */
  async confirmOrder(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as any;
      const { paymentRef } = request.body as any;
      const order = await this.orderService.confirmOrder(id, paymentRef);
      return reply.send(order);
    } catch (error: any) {
      if (error.message === 'Order not found') {
        return reply.status(404).send({ error: error.message });
      }
      return reply.status(400).send({ error: error.message });
    }
  }

  /**
   * Cancel an order
   * POST /orders/:id/cancel
   */
  async cancelOrder(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as any;
      const order = await this.orderService.cancelOrder(id);
      return reply.send(order);
    } catch (error: any) {
      if (error.message === 'Order not found') {
        return reply.status(404).send({ error: error.message });
      }
      return reply.status(400).send({ error: error.message });
    }
  }

  /**
   * Mark order as shipped
   * POST /orders/:id/ship
   */
  async shipOrder(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as any;
      const { deliveryRef } = request.body as any;
      const order = await this.orderService.shipOrder(id, deliveryRef);
      return reply.send(order);
    } catch (error: any) {
      if (error.message === 'Order not found') {
        return reply.status(404).send({ error: error.message });
      }
      return reply.status(400).send({ error: error.message });
    }
  }

  /**
   * Mark order as delivered
   * POST /orders/:id/deliver
   */
  async deliverOrder(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as any;
      const order = await this.orderService.deliverOrder(id);
      return reply.send(order);
    } catch (error: any) {
      if (error.message === 'Order not found') {
        return reply.status(404).send({ error: error.message });
      }
      return reply.status(400).send({ error: error.message });
    }
  }

  /**
   * Get an order by ID
   * GET /orders/:id
   */
  async getOrder(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as any;
      const order = await this.orderService.getOrder(id);
      
      if (!order) {
        return reply.status(404).send({ error: 'Order not found' });
      }
      
      return reply.send(order);
    } catch (error: any) {
      return reply.status(500).send({ error: error.message });
    }
  }

  /**
   * Get orders by user
   * GET /orders/user/:userId
   */
  async getOrdersByUser(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { userId } = request.params as any;
      const orders = await this.orderService.getOrdersByUser(userId);
      return reply.send(orders);
    } catch (error: any) {
      return reply.status(500).send({ error: error.message });
    }
  }

  /**
   * Get orders by seller
   * GET /seller/:sellerId/orders
   */
  async getOrdersBySeller(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { sellerId } = request.params as any;
      const orders = await this.orderService.getOrdersBySeller(sellerId);
      return reply.send(orders);
    } catch (error: any) {
      return reply.status(500).send({ error: error.message });
    }
  }

  /**
   * Create a skill room order
   * POST /orders/skill-room
   */
  async createSkillRoomOrder(request: FastifyRequest, reply: FastifyReply) {
    try {
      const orderData = request.body as any;
      const { scheduledTime, duration } = request.body as any;
      const order = await this.orderService.createSkillRoomOrder(
        orderData,
        new Date(scheduledTime),
        duration
      );
      return reply.status(201).send(order);
    } catch (error: any) {
      return reply.status(400).send({ error: error.message });
    }
  }

  /**
   * Process payout for an order
   * POST /orders/:id/process-payout
   */
  async processPayoutForOrder(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as any;
      const { payoutMethod } = request.body as any;
      await this.orderService.processPayoutForOrder(id, payoutMethod);
      return reply.status(200).send({ message: 'Payout processed successfully' });
    } catch (error: any) {
      return reply.status(400).send({ error: error.message });
    }
  }
}