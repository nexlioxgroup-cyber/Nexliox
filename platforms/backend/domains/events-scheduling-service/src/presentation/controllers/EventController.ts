import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { EventService } from '../../application/services/EventService';
import { Event, EventStatus, EventType } from '../../domain/models/Event';
import { validateRequest } from '../../infrastructure/middleware/ValidationMiddleware';
import { validateJoiRequest } from '../../infrastructure/middleware/JoiValidationMiddleware';
import { requireAuth } from '../../infrastructure/middleware/AuthMiddleware';
import { ValidationError, EventNotFoundError } from '../../infrastructure/errors/CustomErrors';
import { createEventSchema, updateEventSchema } from '../../infrastructure/validation/schemas';

interface CreateEventRequest {
  title: string;
  description?: string;
  isPaid: boolean;
  recurrenceSpec?: string;
  hostId: string;
  eventType: EventType;
  location?: string;
  latitude?: number;
  longitude?: number;
  startTime: string; // ISO string
  endTime: string; // ISO string
}

interface UpdateEventRequest {
  title?: string;
  description?: string;
  isPaid?: boolean;
  recurrenceSpec?: string;
  hostId?: string;
  status?: EventStatus;
  eventType?: EventType;
  location?: string;
  latitude?: number;
  longitude?: number;
  startTime?: string; // ISO string
  endTime?: string; // ISO string
}

export class EventController {
  constructor(private eventService: EventService) {}

  async registerRoutes(fastify: FastifyInstance) {
    // Create event
    fastify.post('/events', {
      preHandler: [
        ...requireAuth(),
        validateJoiRequest({
          body: createEventSchema
        })
      ]
    }, async (request: FastifyRequest<{ Body: CreateEventRequest }>, reply: FastifyReply) => {
      try {
        const event = await this.eventService.createEvent({
          title: request.body.title,
          description: request.body.description || '',
          isPaid: request.body.isPaid,
          recurrenceSpec: request.body.recurrenceSpec,
          hostId: request.body.hostId,
          status: EventStatus.DRAFT,
          eventType: request.body.eventType,
          location: request.body.location,
          latitude: request.body.latitude,
          longitude: request.body.longitude,
          startTime: new Date(request.body.startTime),
          endTime: new Date(request.body.endTime)
        });
        return reply.status(201).send(event);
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

    // Get event by ID
    fastify.get('/events/:id', {
      preHandler: [
        validateRequest({
          params: {
            id: { required: true }
          }
        }),
        ...requireAuth()
      ]
    }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      try {
        const event = await this.eventService.getEvent(request.params.id);
        // Event will be thrown as EventNotFoundError by service
        if (!event) {
          return reply.status(404).send({
            error: {
              code: 'NOT_FOUND',
              message: 'Event not found'
            }
          });
        }
        return reply.send(event);
      } catch (error: any) {
        if (error instanceof EventNotFoundError) {
          return reply.status(404).send({
            error: {
              code: error.code,
              message: error.message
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

    // Update event
    fastify.patch('/events/:id', {
      preHandler: [
        validateRequest({
          params: {
            id: { required: true }
          }
        }),
        ...requireAuth(),
        validateJoiRequest({
          body: updateEventSchema
        })
      ]
    }, async (request: FastifyRequest<{ Params: { id: string }, Body: UpdateEventRequest }>, reply: FastifyReply) => {
      try {
        const event = await this.eventService.updateEvent(request.params.id, {
          title: request.body.title,
          description: request.body.description,
          isPaid: request.body.isPaid,
          recurrenceSpec: request.body.recurrenceSpec,
          hostId: request.body.hostId,
          status: request.body.status,
          eventType: request.body.eventType,
          location: request.body.location,
          latitude: request.body.latitude,
          longitude: request.body.longitude,
          startTime: request.body.startTime ? new Date(request.body.startTime) : undefined,
          endTime: request.body.endTime ? new Date(request.body.endTime) : undefined
        });
        return reply.send(event);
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
        if (error instanceof EventNotFoundError) {
          return reply.status(404).send({
            error: {
              code: error.code,
              message: error.message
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

    // Delete event
    fastify.delete('/events/:id', {
      preHandler: [
        validateRequest({
          params: {
            id: { required: true }
          }
        }),
        ...requireAuth()
      ]
    }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      try {
        const result = await this.eventService.deleteEvent(request.params.id);
        if (!result) {
          return reply.status(404).send({
            error: {
              code: 'NOT_FOUND',
              message: 'Event not found'
            }
          });
        }
        return reply.send({ message: 'Event deleted successfully' });
      } catch (error: any) {
        if (error instanceof EventNotFoundError) {
          return reply.status(404).send({
            error: {
              code: error.code,
              message: error.message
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

    // Publish event
    fastify.post('/events/:id/publish', {
      preHandler: [
        validateRequest({
          params: {
            id: { required: true }
          }
        }),
        ...requireAuth()
      ]
    }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      try {
        const event = await this.eventService.publishEvent(request.params.id);
        return reply.send(event);
      } catch (error: any) {
        if (error instanceof EventNotFoundError) {
          return reply.status(404).send({
            error: {
              code: error.code,
              message: error.message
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

    // Cancel event
    fastify.post('/events/:id/cancel', {
      preHandler: [
        validateRequest({
          params: {
            id: { required: true }
          }
        }),
        ...requireAuth()
      ]
    }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      try {
        const event = await this.eventService.cancelEvent(request.params.id);
        return reply.send(event);
      } catch (error: any) {
        if (error instanceof EventNotFoundError) {
          return reply.status(404).send({
            error: {
              code: error.code,
              message: error.message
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

    // Complete event
    fastify.post('/events/:id/complete', {
      preHandler: [
        validateRequest({
          params: {
            id: { required: true }
          }
        }),
        ...requireAuth()
      ]
    }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      try {
        const event = await this.eventService.completeEvent(request.params.id);
        return reply.send(event);
      } catch (error: any) {
        if (error instanceof EventNotFoundError) {
          return reply.status(404).send({
            error: {
              code: error.code,
              message: error.message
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

    // Create surprise event
    fastify.post('/events/surprise', {
      preHandler: [
        ...requireAuth()
      ]
    }, async (request: FastifyRequest<{ Body: CreateEventRequest }>, reply: FastifyReply) => {
      try {
        const event = await this.eventService.createSurpriseEvent({
          title: request.body.title,
          description: request.body.description || '',
          isPaid: request.body.isPaid,
          recurrenceSpec: request.body.recurrenceSpec,
          hostId: request.body.hostId,
          status: EventStatus.DRAFT,
          eventType: EventType.SURPRISE, // This will be overridden in createSurpriseEvent
          location: request.body.location,
          latitude: request.body.latitude,
          longitude: request.body.longitude,
          startTime: new Date(request.body.startTime),
          endTime: new Date(request.body.endTime)
        });
        return reply.status(201).send(event);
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

    // Get nearby events
    fastify.get('/events/nearby', {
      preHandler: [
        ...requireAuth()
      ]
    }, async (request: FastifyRequest<{ Querystring: { latitude: string, longitude: string, radius?: string } }>, reply: FastifyReply) => {
      try {
        const latitude = parseFloat(request.query.latitude);
        const longitude = parseFloat(request.query.longitude);
        const radius = request.query.radius ? parseFloat(request.query.radius) : 10; // Default to 10km
        
        // Validate coordinates
        if (isNaN(latitude) || isNaN(longitude) || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
          return reply.status(400).send({
            error: {
              code: 'INVALID_COORDINATES',
              message: 'Invalid latitude or longitude values'
            }
          });
        }
        
        // Validate radius
        if (isNaN(radius) || radius <= 0 || radius > 100) { // Max 100km radius
          return reply.status(400).send({
            error: {
              code: 'INVALID_RADIUS',
              message: 'Radius must be a positive number between 1 and 100 km'
            }
          });
        }
        
        const events = await this.eventService.getEventsByLocation(latitude, longitude, radius);
        return reply.send(events);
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