import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { VideoService } from '../../application/services/VideoService';
import { withSpan, addSpanAttributes } from '../../infrastructure/observability/tracing';
import { ResponseMetadataMiddleware } from '../middleware/ResponseMetadataMiddleware';

// Define the authenticated request type
interface AuthenticatedRequest extends FastifyRequest {
  user?: {
    id: string;
    [key: string]: any;
  };
}

interface EnableDRMRequest {
  videoId: string;
}

interface RequestDRMLicenseRequest {
  videoId: string;
  deviceId: string;
}

export class DRMController {
  constructor(private videoService: VideoService) {}

  async registerRoutes(fastify: FastifyInstance) {
    // Enable DRM for a video
    fastify.post('/drm/enable', {
      schema: {
        body: {
          type: 'object',
          required: ['videoId'],
          properties: {
            videoId: { type: 'string', format: 'uuid' }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              id: { type: 'string', format: 'uuid' },
              drm: {
                type: 'object',
                properties: {
                  enabled: { type: 'boolean' },
                  provider: { type: 'string' },
                  licenseUrl: { type: 'string' },
                  keyId: { type: 'string' }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Body: EnableDRMRequest, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const userId = (request as AuthenticatedRequest).user?.id;
        if (!userId) {
          return reply.status(401).send({ error: 'Unauthorized', message: 'User ID not found in token' });
        }

        const result = await withSpan('DRMController.enableDRM', async () => {
          addSpanAttributes({
            'video.id': request.body.videoId,
            'user.id': userId
          });

          return await this.videoService.enableDRMForVideo(request.body.videoId);
        });

        return ResponseMetadataMiddleware.sendWithMetadata(reply, result);
      } catch (error: any) {
        request.log.error(error);
        const message = error.message || 'Internal Server Error';
        const statusCode = error.statusCode || 500;
        return ResponseMetadataMiddleware.sendErrorWithMetadata(reply, message, statusCode);
      }
    });

    // Disable DRM for a video
    fastify.post('/drm/disable', {
      schema: {
        body: {
          type: 'object',
          required: ['videoId'],
          properties: {
            videoId: { type: 'string', format: 'uuid' }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              id: { type: 'string', format: 'uuid' },
              drm: {
                type: 'object',
                properties: {
                  enabled: { type: 'boolean' }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Body: EnableDRMRequest, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const userId = (request as AuthenticatedRequest).user?.id;
        if (!userId) {
          return reply.status(401).send({ error: 'Unauthorized', message: 'User ID not found in token' });
        }

        const result = await withSpan('DRMController.disableDRM', async () => {
          addSpanAttributes({
            'video.id': request.body.videoId,
            'user.id': userId
          });

          return await this.videoService.disableDRMForVideo(request.body.videoId);
        });

        return ResponseMetadataMiddleware.sendWithMetadata(reply, result);
      } catch (error: any) {
        request.log.error(error);
        const message = error.message || 'Internal Server Error';
        const statusCode = error.statusCode || 500;
        return ResponseMetadataMiddleware.sendErrorWithMetadata(reply, message, statusCode);
      }
    });

    // Request DRM license
    fastify.post('/drm/license-request', {
      schema: {
        body: {
          type: 'object',
          required: ['videoId', 'deviceId'],
          properties: {
            videoId: { type: 'string', format: 'uuid' },
            deviceId: { type: 'string' }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              licenseToken: { type: 'string' },
              expiresAt: { type: 'string', format: 'date-time' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Body: RequestDRMLicenseRequest, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const userId = (request as AuthenticatedRequest).user?.id;
        if (!userId) {
          return reply.status(401).send({ error: 'Unauthorized', message: 'User ID not found in token' });
        }

        // Validate device ID
        if (!request.body.deviceId || request.body.deviceId.length < 10) {
          return reply.status(400).send({ error: 'Bad Request', message: 'Invalid device ID' });
        }

        const result = await withSpan('DRMController.requestDRMLicense', async () => {
          addSpanAttributes({
            'video.id': request.body.videoId,
            'user.id': userId,
            'device.id': request.body.deviceId
          });

          return await this.videoService.requestDRMLicense(
            request.body.videoId,
            userId,
            request.body.deviceId
          );
        });

        return ResponseMetadataMiddleware.sendWithMetadata(reply, result);
      } catch (error: any) {
        request.log.error(error);
        const message = error.message || 'Internal Server Error';
        const statusCode = error.statusCode || 500;
        return ResponseMetadataMiddleware.sendErrorWithMetadata(reply, message, statusCode);
      }
    });

    // Validate DRM license
    fastify.post('/drm/license-validate', {
      schema: {
        body: {
          type: 'object',
          required: ['licenseToken'],
          properties: {
            licenseToken: { type: 'string' }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              isValid: { type: 'boolean' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Body: { licenseToken: string }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        const result = await withSpan('DRMController.validateDRMLicense', async () => {
          addSpanAttributes({
            'license.token': request.body.licenseToken.substring(0, 10) + '...'
          });

          const isValid = await this.videoService.validateDRMLicense(request.body.licenseToken);
          return { isValid };
        });

        return ResponseMetadataMiddleware.sendWithMetadata(reply, result);
      } catch (error: any) {
        request.log.error(error);
        const message = error.message || 'Internal Server Error';
        const statusCode = error.statusCode || 500;
        return ResponseMetadataMiddleware.sendErrorWithMetadata(reply, message, statusCode);
      }
    });
  }
}