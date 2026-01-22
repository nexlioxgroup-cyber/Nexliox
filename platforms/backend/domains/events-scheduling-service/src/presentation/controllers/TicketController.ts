import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { TicketService } from '../../application/services/TicketService';
import { Ticket, TicketStatus } from '../../domain/models/Ticket';
import { validateRequest } from '../../infrastructure/middleware/ValidationMiddleware';
import { validateJoiRequest } from '../../infrastructure/middleware/JoiValidationMiddleware';
import { requireAuth } from '../../infrastructure/middleware/AuthMiddleware';
import { ValidationError } from '../../infrastructure/errors/CustomErrors';
import { createTicketSchema, updateTicketSchema } from '../../infrastructure/validation/schemas';

interface CreateTicketRequest {
  eventId: string;
  ticketRef: string;
  ownerId: string;
  price: number;
  currency: string;
}

interface UpdateTicketRequest {
  eventId?: string;
  ticketRef?: string;
  status?: TicketStatus;
  ownerId?: string;
  price?: number;
  currency?: string;
}

/**
 * Ticket Controller
 * 
 * This controller handles HTTP requests related to ticket management.
 * It provides RESTful endpoints for creating, retrieving, updating, and deleting tickets.
 * 
 * Key responsibilities:
 * - Handling HTTP requests and responses for ticket operations
 * - Request validation and error handling
 * - Authentication and authorization
 * - Data transformation between HTTP and domain models
 */
export class TicketController {
  /**
   * Constructor
   * @param ticketService - The service for ticket business logic
   */
  constructor(private ticketService: TicketService) {}

  /**
   * Registers all ticket-related routes with the Fastify application
   * 
   * @param fastify - The Fastify instance to register routes with
   */
  async registerRoutes(fastify: FastifyInstance<any, any, any, any, any, any, any, any>) {
    // Create ticket
    fastify.post('/events/:eventId/tickets', {
      preHandler: [
        validateRequest({
          params: {
            eventId: { required: true }
          }
        }),
        ...requireAuth(),
        validateJoiRequest({
          body: createTicketSchema
        })
      ]
    }, async (request: FastifyRequest<{ Params: { eventId: string }, Body: CreateTicketRequest }, any, any, any, any, any, any, any, any>, reply: FastifyReply<any, any, any, any, any, any, any, any, any>) => {
      try {
        const ticket = await this.ticketService.createTicket({
          eventId: request.params.eventId,
          ticketRef: request.body.ticketRef,
          status: TicketStatus.PENDING,
          ownerId: request.body.ownerId,
          price: request.body.price,
          currency: request.body.currency
        });
        return reply.status(201).send(ticket);
      } catch (error: any) {
        if (error instanceof ValidationError) {
          return reply.status(400).send({
            error: {
              code: error.code,
              message: error.message,
              details: error.details
            }
          });
        }
        request.log.error(error);
        return reply.status(500).send({
          error: {
            code: 'INTERNAL_ERROR',
            message: 'Internal Server Error'
          }
        });
      }
    });

    // Get ticket by ID
    fastify.get('/tickets/:id', {
      preHandler: requireAuth()
    }, async (request: FastifyRequest<{ Params: { id: string } }, any, any, any, any, any, any, any, any>, reply: FastifyReply<any, any, any, any, any, any, any, any, any>) => {
      try {
        const ticket = await this.ticketService.getTicket(request.params.id);
        if (!ticket) {
          return reply.status(404).send({ error: 'Ticket not found' });
        }
        return reply.send(ticket);
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({
          error: {
            code: 'INTERNAL_ERROR',
            message: 'Internal Server Error'
          }
        });
      }
    });

    // Update ticket
    fastify.patch('/tickets/:id', {
      preHandler: [
        validateRequest({
          params: {
            id: { required: true }
          }
        }),
        ...requireAuth(),
        validateJoiRequest({
          body: updateTicketSchema
        })
      ]
    }, async (request: FastifyRequest<{ Params: { id: string }, Body: UpdateTicketRequest }, any, any, any, any, any, any, any, any>, reply: FastifyReply<any, any, any, any, any, any, any, any, any>) => {
      try {
        const ticket = await this.ticketService.updateTicket(request.params.id, {
          eventId: request.body.eventId,
          ticketRef: request.body.ticketRef,
          status: request.body.status,
          ownerId: request.body.ownerId,
          price: request.body.price,
          currency: request.body.currency
        });
        return reply.send(ticket);
      } catch (error: any) {
        if (error instanceof ValidationError) {
          return reply.status(400).send({
            error: {
              code: error.code,
              message: error.message,
              details: error.details
            }
          });
        }
        request.log.error(error);
        return reply.status(500).send({
          error: {
            code: 'INTERNAL_ERROR',
            message: 'Internal Server Error'
          }
        });
      }
    });

    // Delete ticket
    fastify.delete('/tickets/:id', {
      preHandler: requireAuth()
    }, async (request: FastifyRequest<{ Params: { id: string } }, any, any, any, any, any, any, any, any>, reply: FastifyReply<any, any, any, any, any, any, any, any, any>) => {
      try {
        const result = await this.ticketService.deleteTicket(request.params.id);
        if (!result) {
          return reply.status(404).send({ error: 'Ticket not found' });
        }
        return reply.send({ message: 'Ticket deleted successfully' });
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({
          error: {
            code: 'INTERNAL_ERROR',
            message: 'Internal Server Error'
          }
        });
      }
    });

    // Pay ticket
    fastify.post('/tickets/:id/pay', {
      preHandler: requireAuth()
    }, async (request: FastifyRequest<{ Params: { id: string } }, any, any, any, any, any, any, any, any>, reply: FastifyReply<any, any, any, any, any, any, any, any, any>) => {
      try {
        const ticket = await this.ticketService.payTicket(request.params.id);
        return reply.send(ticket);
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({
          error: {
            code: 'INTERNAL_ERROR',
            message: 'Internal Server Error'
          }
        });
      }
    });

    // Refund ticket
    fastify.post('/tickets/:id/refund', {
      preHandler: requireAuth()
    }, async (request: FastifyRequest<{ Params: { id: string } }, any, any, any, any, any, any, any, any>, reply: FastifyReply<any, any, any, any, any, any, any, any, any>) => {
      try {
        const ticket = await this.ticketService.refundTicket(request.params.id);
        return reply.send(ticket);
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({
          error: {
            code: 'INTERNAL_ERROR',
            message: 'Internal Server Error'
          }
        });
      }
    });

    // Cancel ticket
    fastify.post('/tickets/:id/cancel', {
      preHandler: requireAuth()
    }, async (request: FastifyRequest<{ Params: { id: string } }, any, any, any, any, any, any, any, any>, reply: FastifyReply<any, any, any, any, any, any, any, any, any>) => {
      try {
        const ticket = await this.ticketService.cancelTicket(request.params.id);
        return reply.send(ticket);
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({
          error: {
            code: 'INTERNAL_ERROR',
            message: 'Internal Server Error'
          }
        });
      }
    });

    // Get tickets by event
    fastify.get('/events/:eventId/tickets', {
      preHandler: requireAuth()
    }, async (request: FastifyRequest<{ Params: { eventId: string } }, any, any, any, any, any, any, any, any>, reply: FastifyReply<any, any, any, any, any, any, any, any, any>) => {
      try {
        const tickets = await this.ticketService.getTicketsByEvent(request.params.eventId);
        return reply.send(tickets);
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({
          error: {
            code: 'INTERNAL_ERROR',
            message: 'Internal Server Error'
          }
        });
      }
    });

    // Get tickets by owner
    fastify.get('/users/:userId/tickets', {
      preHandler: requireAuth()
    }, async (request: FastifyRequest<{ Params: { userId: string } }, any, any, any, any, any, any, any, any>, reply: FastifyReply<any, any, any, any, any, any, any, any, any>) => {
      try {
        const tickets = await this.ticketService.getTicketsByOwner(request.params.userId);
        return reply.send(tickets);
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({
          error: {
            code: 'INTERNAL_ERROR',
            message: 'Internal Server Error'
          }
        });
      }
    });
  }
}