import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { LocalStoryService } from '../../application/services/LocalStoryService';
import { LocalStory, LocalStoryStatus, LocalStoryType } from '../../domain/models/LocalStory';
import { validateRequest } from '../../infrastructure/middleware/ValidationMiddleware';
import { requireAuth } from '../../infrastructure/middleware/AuthMiddleware';
import { EventNotFoundError } from '../../infrastructure/errors/CustomErrors';

interface CreateLocalStoryRequest {
  title: string;
  content: string;
  storyType: LocalStoryType;
  latitude?: number;
  longitude?: number;
  locationRadiusKm?: number;
  tags?: string[];
  authorId: string;
  eventId?: string;
}

interface UpdateLocalStoryRequest {
  title?: string;
  content?: string;
  storyType?: LocalStoryType;
  status?: LocalStoryStatus;
  latitude?: number;
  longitude?: number;
  locationRadiusKm?: number;
  tags?: string[];
  authorId?: string;
  eventId?: string;
}

export class LocalStoryController {
  constructor(private localStoryService: LocalStoryService) {}

  async registerRoutes(fastify: FastifyInstance) {
    // Create local story
    fastify.post('/local-stories', {
      preHandler: [
        ...requireAuth()
      ]
    }, async (request: FastifyRequest<{ Body: CreateLocalStoryRequest }>, reply: FastifyReply) => {
      try {
        const story = await this.localStoryService.createStory({
          title: request.body.title,
          content: request.body.content,
          storyType: request.body.storyType,
          status: LocalStoryStatus.DRAFT, // Default to draft
          latitude: request.body.latitude,
          longitude: request.body.longitude,
          locationRadiusKm: request.body.locationRadiusKm,
          tags: request.body.tags || [],
          authorId: request.body.authorId,
          eventId: request.body.eventId
        });
        return reply.status(201).send(story);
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

    // Get local story by ID
    fastify.get('/local-stories/:id', {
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
        const story = await this.localStoryService.getStory(request.params.id);
        if (!story) {
          return reply.status(404).send({
            error: {
              code: 'NOT_FOUND',
              message: 'Local story not found'
            }
          });
        }
        return reply.send(story);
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

    // Get local stories by location
    fastify.get('/local-stories/nearby', {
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
        
        const stories = await this.localStoryService.getStoriesByLocation(latitude, longitude, radius);
        return reply.send(stories);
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

    // Update local story
    fastify.patch('/local-stories/:id', {
      preHandler: [
        validateRequest({
          params: {
            id: { required: true }
          }
        }),
        ...requireAuth()
      ]
    }, async (request: FastifyRequest<{ Params: { id: string }, Body: UpdateLocalStoryRequest }>, reply: FastifyReply) => {
      try {
        const story = await this.localStoryService.updateStory(request.params.id, {
          title: request.body.title,
          content: request.body.content,
          storyType: request.body.storyType,
          status: request.body.status,
          latitude: request.body.latitude,
          longitude: request.body.longitude,
          locationRadiusKm: request.body.locationRadiusKm,
          tags: request.body.tags,
          authorId: request.body.authorId,
          eventId: request.body.eventId
        });
        return reply.send(story);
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

    // Delete local story
    fastify.delete('/local-stories/:id', {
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
        const result = await this.localStoryService.deleteStory(request.params.id);
        if (!result) {
          return reply.status(404).send({
            error: {
              code: 'NOT_FOUND',
              message: 'Local story not found'
            }
          });
        }
        return reply.send({ message: 'Local story deleted successfully' });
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

    // Publish local story
    fastify.post('/local-stories/:id/publish', {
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
        const story = await this.localStoryService.publishStory(request.params.id);
        return reply.send(story);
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

    // Archive local story
    fastify.post('/local-stories/:id/archive', {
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
        const story = await this.localStoryService.archiveStory(request.params.id);
        return reply.send(story);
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