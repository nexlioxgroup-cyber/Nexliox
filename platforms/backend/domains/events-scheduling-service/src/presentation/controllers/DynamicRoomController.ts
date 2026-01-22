import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { DynamicRoomService } from '../../application/services/DynamicRoomService';
import { HangoutRoomType } from '../../domain/models/HangoutRoom';
import { validateRequest } from '../../infrastructure/middleware/ValidationMiddleware';
import { requireAuth } from '../../infrastructure/middleware/AuthMiddleware';

interface CreateDynamicRoomRequest {
  name: string;
  description: string;
  roomType: HangoutRoomType;
  latitude: number;
  longitude: number;
  neighborhoodRadiusKm: number;
  maxParticipants: number;
  hostId: string;
  tags: string[];
  activityThreshold?: number;
  trendKeywords?: string[];
}

interface EvaluateDynamicRoomRequest {
  latitude: number;
  longitude: number;
  activityLevel: number;
  trendKeywords: string[];
}

export class DynamicRoomController {
  constructor(private dynamicRoomService: DynamicRoomService) {}

  async registerRoutes(fastify: FastifyInstance) {
    // Create a dynamic room
    fastify.post('/dynamic-rooms', {
      preHandler: [
        ...requireAuth()
      ]
    }, async (request: FastifyRequest<{ Body: CreateDynamicRoomRequest }>, reply: FastifyReply) => {
      try {
        const room = await this.dynamicRoomService.createDynamicRoom({
          name: request.body.name,
          description: request.body.description,
          roomType: request.body.roomType,
          latitude: request.body.latitude,
          longitude: request.body.longitude,
          neighborhoodRadiusKm: request.body.neighborhoodRadiusKm,
          maxParticipants: request.body.maxParticipants,
          hostId: request.body.hostId,
          tags: request.body.tags,
          activityThreshold: request.body.activityThreshold,
          trendKeywords: request.body.trendKeywords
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

    // Evaluate if a dynamic room should be created
    fastify.post('/dynamic-rooms/evaluate', {
      preHandler: [
        ...requireAuth()
      ]
    }, async (request: FastifyRequest<{ Body: EvaluateDynamicRoomRequest }>, reply: FastifyReply) => {
      try {
        // For now, we'll just return a basic evaluation
        // In a real implementation, this would check against actual data
        const shouldCreate = await this.dynamicRoomService.shouldCreateDynamicRoom({
          latitude: request.body.latitude,
          longitude: request.body.longitude,
          activityLevel: request.body.activityLevel,
          trendKeywords: request.body.trendKeywords,
          existingRooms: [] // In a real implementation, we would fetch existing rooms
        });
        
        return reply.send({ shouldCreate });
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

    // Get dynamic rooms by location
    fastify.get('/dynamic-rooms/nearby', {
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
        
        const rooms = await this.dynamicRoomService.getDynamicRoomsByLocation(latitude, longitude, radius);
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
  }
}