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

interface SetGeoRestrictionRequest {
  videoId: string;
  allowedRegions?: string[];
  blockedRegions?: string[];
  whitelistMode?: boolean;
}

interface CheckGeoAccessRequest {
  videoId: string;
  userRegion: string;
}

export class GeoRestrictionController {
  constructor(private videoService: VideoService) {}

  async registerRoutes(fastify: FastifyInstance) {
    // Set geo-restrictions for a video
    fastify.post('/geo-restrictions', {
      schema: {
        body: {
          type: 'object',
          required: ['videoId'],
          properties: {
            videoId: { type: 'string', format: 'uuid' },
            allowedRegions: {
              type: 'array',
              items: { type: 'string' }
            },
            blockedRegions: {
              type: 'array',
              items: { type: 'string' }
            },
            whitelistMode: { type: 'boolean' }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              id: { type: 'string', format: 'uuid' },
              geoRestrictions: {
                type: 'object',
                properties: {
                  allowedRegions: {
                    type: 'array',
                    items: { type: 'string' }
                  },
                  blockedRegions: {
                    type: 'array',
                    items: { type: 'string' }
                  },
                  whitelistMode: { type: 'boolean' }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Body: SetGeoRestrictionRequest, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const userId = (request as AuthenticatedRequest).user?.id;
        if (!userId) {
          return reply.status(401).send({ error: 'Unauthorized', message: 'User ID not found in token' });
        }

        const result = await withSpan('GeoRestrictionController.setGeoRestrictions', async () => {
          addSpanAttributes({
            'video.id': request.body.videoId,
            'user.id': userId
          });

          return await this.videoService.setVideoGeoRestrictions(
            request.body.videoId,
            request.body.allowedRegions || [],
            request.body.blockedRegions || [],
            request.body.whitelistMode !== undefined ? request.body.whitelistMode : true
          );
        });

        return ResponseMetadataMiddleware.sendWithMetadata(reply, result);
      } catch (error) {
        request.log.error(error);
        return ResponseMetadataMiddleware.sendErrorWithMetadata(reply, 'Internal Server Error', 500);
      }
    });

    // Get geo-restrictions for a video
    fastify.get('/geo-restrictions/:videoId', {
      schema: {
        params: {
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
              allowedRegions: {
                type: 'array',
                items: { type: 'string' }
              },
              blockedRegions: {
                type: 'array',
                items: { type: 'string' }
              },
              whitelistMode: { type: 'boolean' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { videoId: string }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const userId = (request as AuthenticatedRequest).user?.id;
        if (!userId) {
          return reply.status(401).send({ error: 'Unauthorized', message: 'User ID not found in token' });
        }

        const result = await withSpan('GeoRestrictionController.getGeoRestrictions', async () => {
          addSpanAttributes({
            'video.id': request.params.videoId,
            'user.id': userId
          });

          return await this.videoService.getVideoGeoRestrictions(request.params.videoId);
        });

        return ResponseMetadataMiddleware.sendWithMetadata(reply, result);
      } catch (error) {
        request.log.error(error);
        return ResponseMetadataMiddleware.sendErrorWithMetadata(reply, 'Internal Server Error', 500);
      }
    });

    // Remove geo-restrictions for a video
    fastify.delete('/geo-restrictions/:videoId', {
      schema: {
        params: {
          type: 'object',
          required: ['videoId'],
          properties: {
            videoId: { type: 'string', format: 'uuid' }
          }
        },
        response: {
          204: {
            type: 'null'
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { videoId: string }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const userId = (request as AuthenticatedRequest).user?.id;
        if (!userId) {
          return reply.status(401).send({ error: 'Unauthorized', message: 'User ID not found in token' });
        }

        await withSpan('GeoRestrictionController.removeGeoRestrictions', async () => {
          addSpanAttributes({
            'video.id': request.params.videoId,
            'user.id': userId
          });

          await this.videoService.removeVideoGeoRestrictions(request.params.videoId);
        });

        return ResponseMetadataMiddleware.sendWithMetadata(reply, null, 204);
      } catch (error) {
        request.log.error(error);
        return ResponseMetadataMiddleware.sendErrorWithMetadata(reply, 'Internal Server Error', 500);
      }
    });

    // Check if a video is accessible from a specific region
    fastify.post('/geo-restrictions/check-access', {
      schema: {
        body: {
          type: 'object',
          required: ['videoId', 'userRegion'],
          properties: {
            videoId: { type: 'string', format: 'uuid' },
            userRegion: { type: 'string' }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              isAccessible: { type: 'boolean' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Body: CheckGeoAccessRequest, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        const result = await withSpan('GeoRestrictionController.checkAccess', async () => {
          addSpanAttributes({
            'video.id': request.body.videoId,
            'user.region': request.body.userRegion
          });

          const isAccessible = await this.videoService.isVideoAccessibleFromRegion(
            request.body.videoId,
            request.body.userRegion
          );
          
          return { isAccessible };
        });

        return ResponseMetadataMiddleware.sendWithMetadata(reply, result);
      } catch (error) {
        request.log.error(error);
        return ResponseMetadataMiddleware.sendErrorWithMetadata(reply, 'Internal Server Error', 500);
      }
    });
  }
}