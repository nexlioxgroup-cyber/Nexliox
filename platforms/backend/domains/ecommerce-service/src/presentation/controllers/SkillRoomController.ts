import { FastifyRequest, FastifyReply } from 'fastify';
import { SkillRoomService } from '../../application/services/SkillRoomService';

/**
 * REST controller for skill room-related endpoints
 */
export class SkillRoomController {
  constructor(private readonly skillRoomService: SkillRoomService) {}

  /**
   * Book a skill room session
   * POST /skill-rooms/book
   */
  async bookSkillRoom(request: FastifyRequest, reply: FastifyReply) {
    try {
      const bookingData = request.body as any;
      const booking = await this.skillRoomService.bookSkillRoom(bookingData);
      return reply.status(201).send(booking);
    } catch (error: any) {
      return reply.status(400).send({ error: error.message });
    }
  }

  /**
   * Cancel a skill room booking
   * POST /skill-rooms/:id/cancel
   */
  async cancelBooking(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as any;
      const { userId } = request.body as any;
      const booking = await this.skillRoomService.cancelBooking(id, userId);
      return reply.send(booking);
    } catch (error: any) {
      return reply.status(400).send({ error: error.message });
    }
  }

  /**
   * Get a booking by ID
   * GET /skill-rooms/bookings/:id
   */
  async getBookingById(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as any;
      const booking = await this.skillRoomService.getBookingById(id);
      
      if (!booking) {
        return reply.status(404).send({ error: 'Booking not found' });
      }
      
      return reply.send(booking);
    } catch (error: any) {
      return reply.status(500).send({ error: error.message });
    }
  }

  /**
   * Get bookings by user ID
   * GET /skill-rooms/user/:userId/bookings
   */
  async getBookingsByUser(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { userId } = request.params as any;
      const bookings = await this.skillRoomService.getBookingsByUser(userId);
      return reply.send(bookings);
    } catch (error: any) {
      return reply.status(500).send({ error: error.message });
    }
  }

  /**
   * Get bookings by product ID
   * GET /skill-rooms/product/:productId/bookings
   */
  async getBookingsByProduct(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { productId } = request.params as any;
      const bookings = await this.skillRoomService.getBookingsByProduct(productId);
      return reply.send(bookings);
    } catch (error: any) {
      return reply.status(500).send({ error: error.message });
    }
  }

  /**
   * Get bookings by status
   * GET /skill-rooms/status/:status
   */
  async getBookingsByStatus(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { status } = request.params as any;
      const bookings = await this.skillRoomService.getBookingsByStatus(status);
      return reply.send(bookings);
    } catch (error: any) {
      return reply.status(500).send({ error: error.message });
    }
  }

  /**
   * Get upcoming bookings for a user
   * GET /skill-rooms/user/:userId/bookings/upcoming
   */
  async getUpcomingBookings(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { userId } = request.params as any;
      const bookings = await this.skillRoomService.getUpcomingBookings(userId);
      return reply.send(bookings);
    } catch (error: any) {
      return reply.status(500).send({ error: error.message });
    }
  }

  /**
   * Get bookings by time range
   * GET /skill-rooms/product/:productId/bookings/time-range
   */
  async getBookingsByTimeRange(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { productId } = request.params as any;
      const { startTime, endTime } = request.query as any;
      const bookings = await this.skillRoomService.getBookingsByTimeRange(
        productId,
        new Date(startTime),
        new Date(endTime)
      );
      return reply.send(bookings);
    } catch (error: any) {
      return reply.status(500).send({ error: error.message });
    }
  }
}