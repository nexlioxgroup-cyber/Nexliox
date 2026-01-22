import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { VideoService } from '../../application/services/VideoService';
import { ScheduledVideo } from '../../domain/models/ScheduledVideo';

// Define the authenticated request type
interface AuthenticatedRequest extends FastifyRequest {
  user?: {
    id: string;
    [key: string]: any;
  };
}

interface CreateScheduledVideoRequest {
  title: string;
  description: string;
  originalUrl: string;
  scheduledAt: string; // ISO 8601 date string
  idempotencyToken: string;
}

interface UpdateScheduledVideoRequest {
  title?: string;
  description?: string;
  visibility?: 'public' | 'followers_only' | 'private';
  scheduledAt?: string; // ISO 8601 date string
}

export class ScheduledVideoController {
  constructor(private videoService: VideoService) {}

  async registerRoutes(fastify: FastifyInstance) {
    // Create a scheduled video
    fastify.post('/scheduled-videos', {
      schema: {
        body: {
          type: 'object',
          required: ['title', 'originalUrl', 'scheduledAt', 'idempotencyToken'],
          properties: {
            title: { type: 'string', minLength: 1, maxLength: 255 },
            description: { type: 'string', maxLength: 1000 },
            originalUrl: { type: 'string', format: 'uri' },
            scheduledAt: { type: 'string', format: 'date-time' },
            idempotencyToken: { type: 'string', minLength: 1 }
          }
        },
        response: {
          201: {
            type: 'object',
            properties: {
              scheduledVideo: {
                type: 'object',
                properties: {
                  id: { type: 'string', format: 'uuid' },
                  userId: { type: 'string', format: 'uuid' },
                  title: { type: 'string' },
                  description: { type: 'string' },
                  duration: { type: 'number' },
                  storageRefs: {
                    type: 'object',
                    properties: {
                      original: { type: 'string' },
                      transcoded: { type: 'object' },
                      thumbnail: { type: 'string' }
                    }
                  },
                  captionsRef: { type: 'string' },
                  viewCounts: {
                    type: 'object',
                    properties: {
                      total: { type: 'number' },
                      credited: { type: 'number' }
                    }
                  },
                  status: { type: 'string', enum: ['scheduled', 'published', 'cancelled'] },
                  visibility: { type: 'string', enum: ['public', 'followers_only', 'private'] },
                  scheduledAt: { type: 'string', format: 'date-time' },
                  idempotencyToken: { type: 'string' },
                  createdAt: { type: 'string', format: 'date-time' },
                  updatedAt: { type: 'string', format: 'date-time' }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Body: CreateScheduledVideoRequest, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const userId = (request as AuthenticatedRequest).user?.id;
        if (!userId) {
          return reply.status(401).send({ error: 'Unauthorized', message: 'User ID not found in token' });
        }

        const scheduledVideo = await this.videoService.createScheduledVideo(
          userId,
          request.body.title,
          request.body.description,
          request.body.originalUrl,
          new Date(request.body.scheduledAt),
          request.body.idempotencyToken
        );

        return reply.status(201).send({ scheduledVideo });
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get a scheduled video by ID
    fastify.get('/scheduled-videos/:id', {
      schema: {
        params: {
          type: 'object',
          required: ['id'],
          properties: {
            id: { type: 'string', format: 'uuid' }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              scheduledVideo: {
                type: 'object',
                properties: {
                  id: { type: 'string', format: 'uuid' },
                  userId: { type: 'string', format: 'uuid' },
                  title: { type: 'string' },
                  description: { type: 'string' },
                  duration: { type: 'number' },
                  storageRefs: {
                    type: 'object',
                    properties: {
                      original: { type: 'string' },
                      transcoded: { type: 'object' },
                      thumbnail: { type: 'string' }
                    }
                  },
                  captionsRef: { type: 'string' },
                  viewCounts: {
                    type: 'object',
                    properties: {
                      total: { type: 'number' },
                      credited: { type: 'number' }
                    }
                  },
                  status: { type: 'string', enum: ['scheduled', 'published', 'cancelled'] },
                  visibility: { type: 'string', enum: ['public', 'followers_only', 'private'] },
                  scheduledAt: { type: 'string', format: 'date-time' },
                  idempotencyToken: { type: 'string' },
                  createdAt: { type: 'string', format: 'date-time' },
                  updatedAt: { type: 'string', format: 'date-time' }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { id: string }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const userId = (request as AuthenticatedRequest).user?.id;
        if (!userId) {
          return reply.status(401).send({ error: 'Unauthorized', message: 'User ID not found in token' });
        }

        const scheduledVideo = await this.videoService.getScheduledVideoById(request.params.id);
        if (!scheduledVideo) {
          return reply.status(404).send({ error: 'Not Found', message: 'Scheduled video not found' });
        }

        // Check if user has permission to access this scheduled video
        if (scheduledVideo.userId !== userId) {
          return reply.status(403).send({ error: 'Forbidden', message: 'You do not have permission to access this scheduled video' });
        }

        return reply.send({ scheduledVideo });
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get scheduled videos for the current user
    fastify.get('/scheduled-videos', {
      schema: {
        querystring: {
          type: 'object',
          properties: {
            limit: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
            offset: { type: 'integer', minimum: 0, default: 0 }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              scheduledVideos: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string', format: 'uuid' },
                    userId: { type: 'string', format: 'uuid' },
                    title: { type: 'string' },
                    description: { type: 'string' },
                    duration: { type: 'number' },
                    storageRefs: {
                      type: 'object',
                      properties: {
                        original: { type: 'string' },
                        transcoded: { type: 'object' },
                        thumbnail: { type: 'string' }
                      }
                    },
                    captionsRef: { type: 'string' },
                    viewCounts: {
                      type: 'object',
                      properties: {
                        total: { type: 'number' },
                        credited: { type: 'number' }
                      }
                    },
                    status: { type: 'string', enum: ['scheduled', 'published', 'cancelled'] },
                    visibility: { type: 'string', enum: ['public', 'followers_only', 'private'] },
                    scheduledAt: { type: 'string', format: 'date-time' },
                    idempotencyToken: { type: 'string' },
                    createdAt: { type: 'string', format: 'date-time' },
                    updatedAt: { type: 'string', format: 'date-time' }
                  }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Querystring: { limit?: number, offset?: number }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const userId = (request as AuthenticatedRequest).user?.id;
        if (!userId) {
          return reply.status(401).send({ error: 'Unauthorized', message: 'User ID not found in token' });
        }

        const limit = request.query.limit || 20;
        const offset = request.query.offset || 0;

        const scheduledVideos = await this.videoService.getScheduledVideosByUserId(userId, limit, offset);
        return reply.send({ scheduledVideos });
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Update a scheduled video
    fastify.patch('/scheduled-videos/:id', {
      schema: {
        params: {
          type: 'object',
          required: ['id'],
          properties: {
            id: { type: 'string', format: 'uuid' }
          }
        },
        body: {
          type: 'object',
          properties: {
            title: { type: 'string', minLength: 1, maxLength: 255 },
            description: { type: 'string', maxLength: 1000 },
            visibility: { type: 'string', enum: ['public', 'followers_only', 'private'] },
            scheduledAt: { type: 'string', format: 'date-time' }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              scheduledVideo: {
                type: 'object',
                properties: {
                  id: { type: 'string', format: 'uuid' },
                  userId: { type: 'string', format: 'uuid' },
                  title: { type: 'string' },
                  description: { type: 'string' },
                  duration: { type: 'number' },
                  storageRefs: {
                    type: 'object',
                    properties: {
                      original: { type: 'string' },
                      transcoded: { type: 'object' },
                      thumbnail: { type: 'string' }
                    }
                  },
                  captionsRef: { type: 'string' },
                  viewCounts: {
                    type: 'object',
                    properties: {
                      total: { type: 'number' },
                      credited: { type: 'number' }
                    }
                  },
                  status: { type: 'string', enum: ['scheduled', 'published', 'cancelled'] },
                  visibility: { type: 'string', enum: ['public', 'followers_only', 'private'] },
                  scheduledAt: { type: 'string', format: 'date-time' },
                  idempotencyToken: { type: 'string' },
                  createdAt: { type: 'string', format: 'date-time' },
                  updatedAt: { type: 'string', format: 'date-time' }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { id: string }, Body: UpdateScheduledVideoRequest, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const userId = (request as AuthenticatedRequest).user?.id;
        if (!userId) {
          return reply.status(401).send({ error: 'Unauthorized', message: 'User ID not found in token' });
        }

        // First, get the scheduled video to check ownership
        const existingScheduledVideo = await this.videoService.getScheduledVideoById(request.params.id);
        if (!existingScheduledVideo) {
          return reply.status(404).send({ error: 'Not Found', message: 'Scheduled video not found' });
        }

        // Check if user has permission to update this scheduled video
        if (existingScheduledVideo.userId !== userId) {
          return reply.status(403).send({ error: 'Forbidden', message: 'You do not have permission to update this scheduled video' });
        }

        // Prepare updates
        const updates: Partial<ScheduledVideo> = {};
        if (request.body.title !== undefined) {
          updates.title = request.body.title;
        }
        if (request.body.description !== undefined) {
          updates.description = request.body.description;
        }
        if (request.body.visibility !== undefined) {
          updates.visibility = request.body.visibility;
        }
        if (request.body.scheduledAt !== undefined) {
          updates.scheduledAt = new Date(request.body.scheduledAt);
        }

        const scheduledVideo = await this.videoService.updateScheduledVideo(request.params.id, updates);
        return reply.send({ scheduledVideo });
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Cancel a scheduled video
    fastify.delete('/scheduled-videos/:id', {
      schema: {
        params: {
          type: 'object',
          required: ['id'],
          properties: {
            id: { type: 'string', format: 'uuid' }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              scheduledVideo: {
                type: 'object',
                properties: {
                  id: { type: 'string', format: 'uuid' },
                  userId: { type: 'string', format: 'uuid' },
                  title: { type: 'string' },
                  description: { type: 'string' },
                  duration: { type: 'number' },
                  storageRefs: {
                    type: 'object',
                    properties: {
                      original: { type: 'string' },
                      transcoded: { type: 'object' },
                      thumbnail: { type: 'string' }
                    }
                  },
                  captionsRef: { type: 'string' },
                  viewCounts: {
                    type: 'object',
                    properties: {
                      total: { type: 'number' },
                      credited: { type: 'number' }
                    }
                  },
                  status: { type: 'string', enum: ['scheduled', 'published', 'cancelled'] },
                  visibility: { type: 'string', enum: ['public', 'followers_only', 'private'] },
                  scheduledAt: { type: 'string', format: 'date-time' },
                  idempotencyToken: { type: 'string' },
                  createdAt: { type: 'string', format: 'date-time' },
                  updatedAt: { type: 'string', format: 'date-time' }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { id: string }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const userId = (request as AuthenticatedRequest).user?.id;
        if (!userId) {
          return reply.status(401).send({ error: 'Unauthorized', message: 'User ID not found in token' });
        }

        // First, get the scheduled video to check ownership
        const existingScheduledVideo = await this.videoService.getScheduledVideoById(request.params.id);
        if (!existingScheduledVideo) {
          return reply.status(404).send({ error: 'Not Found', message: 'Scheduled video not found' });
        }

        // Check if user has permission to cancel this scheduled video
        if (existingScheduledVideo.userId !== userId) {
          return reply.status(403).send({ error: 'Forbidden', message: 'You do not have permission to cancel this scheduled video' });
        }

        const scheduledVideo = await this.videoService.cancelScheduledVideo(request.params.id);
        return reply.send({ scheduledVideo });
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });
  }
}