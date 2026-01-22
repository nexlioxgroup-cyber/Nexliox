import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { HangoutRoomService } from '../../application/services/HangoutRoomService';
import { HangoutRoom, HangoutRoomStatus, HangoutRoomType } from '../../domain/models/HangoutRoom';
import { validateRequest } from '../../infrastructure/middleware/ValidationMiddleware';
import { requireAuth } from '../../infrastructure/middleware/AuthMiddleware';
import { EventNotFoundError } from '../../infrastructure/errors/CustomErrors';

interface CreateHangoutRoomRequest {
  name: string;
  description: string;
  roomType: HangoutRoomType;
  latitude?: number;
  longitude?: number;
  neighborhoodRadiusKm?: number;
  maxParticipants: number;
  hostId: string;
  eventId?: string;
  tags?: string[];
  scheduledStartTime?: string; // ISO string
  scheduledEndTime?: string; // ISO string
}

interface UpdateHangoutRoomRequest {
  name?: string;
  description?: string;
  roomType?: HangoutRoomType;
  status?: HangoutRoomStatus;
  latitude?: number;
  longitude?: number;
  neighborhoodRadiusKm?: number;
  maxParticipants?: number;
  hostId?: string;
  eventId?: string;
  tags?: string[];
  scheduledStartTime?: string; // ISO string
  scheduledEndTime?: string; // ISO string
}

interface JoinRoomRequest {
  userId: string;
}

export class HangoutRoomController {
  constructor(private hangoutRoomService: HangoutRoomService) {}

  async registerRoutes(fastify: FastifyInstance) {
    // Create hangout room
    fastify.post('/hangout-rooms', {
      preHandler: [
        ...requireAuth()
      ]
    }, async (request: FastifyRequest<{ Body: CreateHangoutRoomRequest }>, reply: FastifyReply) => {
      try {
        const room = await this.hangoutRoomService.createRoom({
          name: request.body.name,
          description: request.body.description,
          roomType: request.body.roomType,
          status: HangoutRoomStatus.DRAFT, // Default to draft
          latitude: request.body.latitude,
          longitude: request.body.longitude,
          neighborhoodRadiusKm: request.body.neighborhoodRadiusKm,
          maxParticipants: request.body.maxParticipants,
          currentParticipants: 0, // Default to 0
          hostId: request.body.hostId,
          eventId: request.body.eventId,
          tags: request.body.tags || [],
          scheduledStartTime: request.body.scheduledStartTime ? new Date(request.body.scheduledStartTime) : undefined,
          scheduledEndTime: request.body.scheduledEndTime ? new Date(request.body.scheduledEndTime) : undefined
        });
        return reply.status(201).send(room);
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

    // Get hangout room by ID
    fastify.get('/hangout-rooms/:id', {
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
        const room = await this.hangoutRoomService.getRoom(request.params.id);
        if (!room) {
          return reply.status(404).send({
            error: {
              code: 'NOT_FOUND',
              message: 'Hangout room not found'
            }
          });
        }
        return reply.send(room);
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

    // Get hangout rooms by location
    fastify.get('/hangout-rooms/nearby', {
      preHandler: [
        ...requireAuth()
      ]
    }, async (request: FastifyRequest<{ Querystring: { latitude: string, longitude: string, radius?: string } }>, reply: FastifyReply) => {
      try {
        const latitude = parseFloat(request.query.latitude);
        const longitude = parseFloat(request.query.longitude);
        const radius = request.query.radius ? parseFloat(request.query.radius) : 5; // Default to 5km
        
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
        if (isNaN(radius) || radius <= 0 || radius > 50) { // Max 50km radius
          return reply.status(400).send({
            error: {
              code: 'INVALID_RADIUS',
              message: 'Radius must be a positive number between 1 and 50 km'
            }
          });
        }
        
        const rooms = await this.hangoutRoomService.getRoomsByLocation(latitude, longitude, radius);
        return reply.send(rooms);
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

    // Update hangout room
    fastify.patch('/hangout-rooms/:id', {
      preHandler: [
        validateRequest({
          params: {
            id: { required: true }
          }
        }),
        ...requireAuth()
      ]
    }, async (request: FastifyRequest<{ Params: { id: string }, Body: UpdateHangoutRoomRequest }>, reply: FastifyReply) => {
      try {
        const room = await this.hangoutRoomService.updateRoom(request.params.id, {
          name: request.body.name,
          description: request.body.description,
          roomType: request.body.roomType,
          status: request.body.status,
          latitude: request.body.latitude,
          longitude: request.body.longitude,
          neighborhoodRadiusKm: request.body.neighborhoodRadiusKm,
          maxParticipants: request.body.maxParticipants,
          hostId: request.body.hostId,
          eventId: request.body.eventId,
          tags: request.body.tags,
          scheduledStartTime: request.body.scheduledStartTime ? new Date(request.body.scheduledStartTime) : undefined,
          scheduledEndTime: request.body.scheduledEndTime ? new Date(request.body.scheduledEndTime) : undefined
        });
        return reply.send(room);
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

    // Delete hangout room
    fastify.delete('/hangout-rooms/:id', {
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
        const result = await this.hangoutRoomService.deleteRoom(request.params.id);
        if (!result) {
          return reply.status(404).send({
            error: {
              code: 'NOT_FOUND',
              message: 'Hangout room not found'
            }
          });
        }
        return reply.send({ message: 'Hangout room deleted successfully' });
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

    // Activate hangout room
    fastify.post('/hangout-rooms/:id/activate', {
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
        const room = await this.hangoutRoomService.activateRoom(request.params.id);
        return reply.send(room);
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

    // Close hangout room
    fastify.post('/hangout-rooms/:id/close', {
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
        const room = await this.hangoutRoomService.closeRoom(request.params.id);
        return reply.send(room);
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

    // Join hangout room
    fastify.post('/hangout-rooms/:id/join', {
      preHandler: [
        validateRequest({
          params: {
            id: { required: true }
          }
        }),
        ...requireAuth()
      ]
    }, async (request: FastifyRequest<{ Params: { id: string }, Body: JoinRoomRequest }>, reply: FastifyReply) => {
      try {
        const room = await this.hangoutRoomService.joinRoom(request.params.id, request.body.userId);
        return reply.send(room);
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

    // Leave hangout room
    fastify.post('/hangout-rooms/:id/leave', {
      preHandler: [
        validateRequest({
          params: {
            id: { required: true }
          }
        }),
        ...requireAuth()
      ]
    }, async (request: FastifyRequest<{ Params: { id: string }, Body: JoinRoomRequest }>, reply: FastifyReply) => {
      try {
        const room = await this.hangoutRoomService.leaveRoom(request.params.id, request.body.userId);
        return reply.send(room);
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
  }
}