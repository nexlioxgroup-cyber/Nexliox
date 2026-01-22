import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { RSVPService } from '../../application/services/RSVPService';
import { RSVP, RSVPStatus } from '../../domain/models/RSVP';
import { validateRequest } from '../../infrastructure/middleware/ValidationMiddleware';
import { validateJoiRequest } from '../../infrastructure/middleware/JoiValidationMiddleware';
import { requireAuth } from '../../infrastructure/middleware/AuthMiddleware';
import { ValidationError } from '../../infrastructure/errors/CustomErrors';
import { createRSVPSchema, updateRSVPSchema } from '../../infrastructure/validation/schemas';

interface CreateRSVPRequest {
  eventId: string;
  userId: string;
  expiresAt: string; // ISO string
}

interface UpdateRSVPRequest {
  eventId?: string;
  userId?: string;
  status?: RSVPStatus;
  expiresAt?: string; // ISO string
}

/**
 * RSVP Controller
 * 
 * This controller handles HTTP requests related to RSVP management.
 * It provides RESTful endpoints for creating, retrieving, updating, and deleting RSVPs.
 * 
 * Key responsibilities:
 * - Handling HTTP requests and responses for RSVP operations
 * - Request validation and error handling
 * - Authentication and authorization
 * - Data transformation between HTTP and domain models
 */
export class RSVPController {
  /**
   * Constructor
   * @param rsvpService - The service for RSVP business logic
   */
  constructor(private rsvpService: RSVPService) {}

  /**
   * Registers all RSVP-related routes with the Fastify application
   * 
   * @param fastify - The Fastify instance to register routes with
   */
  async registerRoutes(fastify: FastifyInstance<any, any, any, any, any, any, any, any>) {
    // Create RSVP
    fastify.post('/events/:eventId/rsvp', {
      preHandler: [
        validateRequest({
          params: {
            eventId: { required: true }
          }
        }),
        ...requireAuth(),
        validateJoiRequest({
          body: createRSVPSchema
        })
      ]
    }, async (request: FastifyRequest<{ Params: { eventId: string }, Body: CreateRSVPRequest }, any, any, any, any, any, any, any, any>, reply: FastifyReply<any, any, any, any, any, any, any, any, any>) => {
      try {
        const rsvp = await this.rsvpService.createRSVP({
          eventId: request.params.eventId,
          userId: request.body.userId,
          status: RSVPStatus.PENDING,
          expiresAt: new Date(request.body.expiresAt)
        });
        return reply.status(201).send(rsvp);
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

    // Get RSVP by ID
    fastify.get('/rsvps/:id', {
      preHandler: requireAuth()
    }, async (request: FastifyRequest<{ Params: { id: string } }, any, any, any, any, any, any, any, any>, reply: FastifyReply<any, any, any, any, any, any, any, any, any>) => {
      try {
        const rsvp = await this.rsvpService.getRSVP(request.params.id);
        if (!rsvp) {
          return reply.status(404).send({ error: 'RSVP not found' });
        }
        return reply.send(rsvp);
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

    // Update RSVP
    fastify.patch('/rsvps/:id', {
      preHandler: [
        validateRequest({
          params: {
            id: { required: true }
          }
        }),
        ...requireAuth(),
        validateJoiRequest({
          body: updateRSVPSchema
        })
      ]
    }, async (request: FastifyRequest<{ Params: { id: string }, Body: UpdateRSVPRequest }, any, any, any, any, any, any, any, any>, reply: FastifyReply<any, any, any, any, any, any, any, any, any>) => {
      try {
        const rsvp = await this.rsvpService.updateRSVP(request.params.id, {
          eventId: request.body.eventId,
          userId: request.body.userId,
          status: request.body.status,
          expiresAt: request.body.expiresAt ? new Date(request.body.expiresAt) : undefined
        });
        return reply.send(rsvp);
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

    // Delete RSVP
    fastify.delete('/rsvps/:id', {
      preHandler: requireAuth()
    }, async (request: FastifyRequest<{ Params: { id: string } }, any, any, any, any, any, any, any, any>, reply: FastifyReply<any, any, any, any, any, any, any, any, any>) => {
      try {
        const result = await this.rsvpService.deleteRSVP(request.params.id);
        if (!result) {
          return reply.status(404).send({ error: 'RSVP not found' });
        }
        return reply.send({ message: 'RSVP deleted successfully' });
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

    // Confirm RSVP
    fastify.post('/rsvps/:id/confirm', {
      preHandler: requireAuth()
    }, async (request: FastifyRequest<{ Params: { id: string } }, any, any, any, any, any, any, any, any>, reply: FastifyReply<any, any, any, any, any, any, any, any, any>) => {
      try {
        const rsvp = await this.rsvpService.confirmRSVP(request.params.id);
        return reply.send(rsvp);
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

    // Cancel RSVP
    fastify.post('/rsvps/:id/cancel', {
      preHandler: requireAuth()
    }, async (request: FastifyRequest<{ Params: { id: string } }, any, any, any, any, any, any, any, any>, reply: FastifyReply<any, any, any, any, any, any, any, any, any>) => {
      try {
        const rsvp = await this.rsvpService.cancelRSVP(request.params.id);
        return reply.send(rsvp);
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

    // Get RSVPs by event
    fastify.get('/events/:eventId/rsvps', {
      preHandler: requireAuth()
    }, async (request: FastifyRequest<{ Params: { eventId: string } }, any, any, any, any, any, any, any, any>, reply: FastifyReply<any, any, any, any, any, any, any, any, any>) => {
      try {
        const rsvps = await this.rsvpService.getRSVPsByEvent(request.params.eventId);
        return reply.send(rsvps);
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

    // Get RSVPs by user
    fastify.get('/users/:userId/rsvps', {
      preHandler: requireAuth()
    }, async (request: FastifyRequest<{ Params: { userId: string } }, any, any, any, any, any, any, any, any>, reply: FastifyReply<any, any, any, any, any, any, any, any, any>) => {
      try {
        const rsvps = await this.rsvpService.getRSVPsByUser(request.params.userId);
        return reply.send(rsvps);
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