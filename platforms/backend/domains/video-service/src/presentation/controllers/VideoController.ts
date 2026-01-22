import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { VideoService } from '../../application/services/VideoService';
import { withSpan, addSpanAttributes } from '../../infrastructure/observability/tracing';
import { ResponseMetadataMiddleware } from '../middleware/ResponseMetadataMiddleware';
import { AppError, ValidationError, AuthenticationError, AuthorizationError, NotFoundError, BusinessLogicError } from '../middleware/ErrorHandlingMiddleware';

// Define the authenticated request type
interface AuthenticatedRequest extends FastifyRequest {
  user?: {
    id: string;
    [key: string]: any;
  };
}

interface CreateVideoRequest {
  title: string;
  description: string;
  originalUrl: string;
}

interface UpdateVideoRequest {
  title?: string;
  description?: string;
  visibility?: 'public' | 'followers_only' | 'private';
}

export class VideoController {
  constructor(private videoService: VideoService) {}

  async registerRoutes(fastify: FastifyInstance) {
    // Get video by ID
    fastify.get('/videos/:id', {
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
              id: { type: 'string', format: 'uuid' },
              userId: { type: 'string' },
              title: { type: 'string' },
              description: { type: 'string' },
              duration: { type: 'integer' },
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
                  total: { type: 'integer' },
                  credited: { type: 'integer' }
                }
              },
              status: { type: 'string' },
              visibility: { type: 'string' },
              createdAt: { type: 'string', format: 'date-time' },
              updatedAt: { type: 'string', format: 'date-time' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { id: string }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        const result = await withSpan('VideoController.getVideoById', async () => {
          addSpanAttributes({
            'video.id': request.params.id
          });
          
          return await this.videoService.getVideoById(request.params.id);
        });
        return ResponseMetadataMiddleware.sendWithMetadata(reply, result);
      } catch (error) {
        request.log.error(error);
        
        // Handle specific error types
        if (error instanceof ValidationError) {
          return ResponseMetadataMiddleware.sendErrorWithMetadata(reply, error.message, 400);
        }
        
        if (error instanceof NotFoundError) {
          return ResponseMetadataMiddleware.sendErrorWithMetadata(reply, error.message, 404);
        }
        
        if (error instanceof BusinessLogicError) {
          return ResponseMetadataMiddleware.sendErrorWithMetadata(reply, error.message, 422);
        }
        
        if (error instanceof AppError) {
          return ResponseMetadataMiddleware.sendErrorWithMetadata(reply, error.message, error.statusCode);
        }
        
        // Default error response
        return ResponseMetadataMiddleware.sendErrorWithMetadata(reply, 'Internal Server Error', 500);
      }
    });

    // Initialize video upload
    fastify.post('/videos/upload-init', {
      schema: {
        body: {
          type: 'object',
          required: ['filename', 'contentType'],
          properties: {
            filename: { type: 'string' },
            contentType: { type: 'string' },
            size: { type: 'integer' }
          }
        },
        response: {
          201: {
            type: 'object',
            properties: {
              uploadUrl: { type: 'string' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Body: { filename: string, contentType: string, size?: number }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const userId = (request as AuthenticatedRequest).user?.id;
        if (!userId) {
          return reply.status(401).send({ error: 'Unauthorized', message: 'User ID not found in token' });
        }
        
        const uploadUrl = await withSpan('VideoController.initializeUpload', async () => {
          addSpanAttributes({
            'user.id': userId,
            'video.filename': request.body.filename,
            'video.contentType': request.body.contentType,
            'video.size': request.body.size || 0
          });
          
          return await this.videoService.initializeUpload(
            userId,
            request.body.filename,
            request.body.contentType,
            request.body.size
          );
        });
        
        return ResponseMetadataMiddleware.sendWithMetadata(reply, { uploadUrl }, 201);
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Complete video upload
    fastify.post('/videos/upload-complete', {
      schema: {
        body: {
          type: 'object',
          required: ['uploadId'],
          properties: {
            uploadId: { type: 'string', format: 'uuid' }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              videoId: { type: 'string', format: 'uuid' },
              status: { type: 'string' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Body: { uploadId: string }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        const result = await withSpan('VideoController.completeUpload', async () => {
          addSpanAttributes({
            'video.uploadId': request.body.uploadId
          });
          
          return await this.videoService.completeUpload(request.body.uploadId);
        });
        return ResponseMetadataMiddleware.sendWithMetadata(reply, result);
      } catch (error) {
        request.log.error(error);
        return ResponseMetadataMiddleware.sendErrorWithMetadata(reply, 'Internal Server Error', 500);
      }
    });

    // Get video manifest
    fastify.get('/videos/:id/manifest', {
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
              manifestUrl: { type: 'string' },
              expiresAt: { type: 'string', format: 'date-time' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { id: string }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        const result = await withSpan('VideoController.getVideoManifest', async () => {
          addSpanAttributes({
            'video.id': request.params.id
          });
          
          return await this.videoService.getVideoManifest(request.params.id);
        });
        return ResponseMetadataMiddleware.sendWithMetadata(reply, result);
      } catch (error) {
        request.log.error(error);
        return ResponseMetadataMiddleware.sendErrorWithMetadata(reply, 'Internal Server Error', 500);
      }
    });

    // Request video captions
    fastify.post('/videos/:id/caption-request', {
      schema: {
        params: {
          type: 'object',
          required: ['id'],
          properties: {
            id: { type: 'string', format: 'uuid' }
          }
        },
        response: {
          202: {
            type: 'object',
            properties: {
              status: { type: 'string' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { id: string }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        const result = await withSpan('VideoController.requestCaptions', async () => {
          addSpanAttributes({
            'video.id': request.params.id
          });
          
          return await this.videoService.requestCaptions(request.params.id);
        });
        return ResponseMetadataMiddleware.sendWithMetadata(reply, result, 202);
      } catch (error) {
        request.log.error(error);
        return ResponseMetadataMiddleware.sendErrorWithMetadata(reply, 'Internal Server Error', 500);
      }
    });

    // Get video playlist patterns
    fastify.get('/videos/playlist-patterns', {
      schema: {
        response: {
          200: {
            type: 'object',
            properties: {
              patterns: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    type: { type: 'string' },
                    previewDuration: { type: 'integer' }
                  }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        const result = await withSpan('VideoController.getPlaylistPatterns', async () => {
          return await this.videoService.getPlaylistPatterns();
        });
        return ResponseMetadataMiddleware.sendWithMetadata(reply, result);
      } catch (error) {
        request.log.error(error);
        return ResponseMetadataMiddleware.sendErrorWithMetadata(reply, 'Internal Server Error', 500);
      }
    });

    // Match video fingerprint
    fastify.post('/videos/fingerprint-match', {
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
              matches: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string', format: 'uuid' },
                    videoId: { type: 'string', format: 'uuid' },
                    referenceId: { type: 'string', format: 'uuid' },
                    matchScore: { type: 'number' },
                    policy: {
                      type: 'object',
                      properties: {
                        id: { type: 'string', format: 'uuid' },
                        referenceId: { type: 'string', format: 'uuid' },
                        action: { type: 'string', enum: ['block', 'monetize', 'track'] },
                        createdAt: { type: 'string', format: 'date-time' },
                        updatedAt: { type: 'string', format: 'date-time' }
                      }
                    },
                    createdAt: { type: 'string', format: 'date-time' }
                  }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Body: { videoId: string }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        const result = await withSpan('VideoController.matchFingerprint', async () => {
          addSpanAttributes({
            'video.id': request.body.videoId
          });
          
          return await this.videoService.matchFingerprint(request.body.videoId);
        });
        return ResponseMetadataMiddleware.sendWithMetadata(reply, result);
      } catch (error) {
        request.log.error(error);
        return ResponseMetadataMiddleware.sendErrorWithMetadata(reply, 'Internal Server Error', 500);
      }

    // Enable view-once mode
    fastify.post('/videos/:id/view-once', {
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
            allowedViewers: { type: 'array', items: { type: 'string' } }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              id: { type: 'string', format: 'uuid' },
              userId: { type: 'string' },
              title: { type: 'string' },
              description: { type: 'string' },
              duration: { type: 'integer' },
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
                  total: { type: 'integer' },
                  credited: { type: 'integer' }
                }
              },
              viewOnce: {
                type: 'object',
                properties: {
                  enabled: { type: 'boolean' },
                  viewed: { type: 'boolean' },
                  allowedViewers: { type: 'array', items: { type: 'string' } }
                }
              },
              status: { type: 'string' },
              visibility: { type: 'string' },
              createdAt: { type: 'string', format: 'date-time' },
              updatedAt: { type: 'string', format: 'date-time' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { id: string }, Body: { allowedViewers?: string[] }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        const result = await withSpan('VideoController.enableViewOnceMode', async () => {
          addSpanAttributes({
            'video.id': request.params.id
          });
          
          return await this.videoService.enableViewOnceMode(
            request.params.id,
            request.body.allowedViewers
          );
        });
        return ResponseMetadataMiddleware.sendWithMetadata(reply, result);
      } catch (error) {
        request.log.error(error);
        return ResponseMetadataMiddleware.sendErrorWithMetadata(reply, 'Internal Server Error', 500);
      }
    });

    // Set download permissions
    fastify.post('/videos/:id/download-permissions', {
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
          required: ['allowDownloads'],
          properties: {
            allowDownloads: { type: 'boolean' },
            watermarkText: { type: 'string' },
            watermarkEnabled: { type: 'boolean', default: false },
            allowedDownloaders: { type: 'array', items: { type: 'string' } }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              id: { type: 'string', format: 'uuid' },
              userId: { type: 'string' },
              title: { type: 'string' },
              description: { type: 'string' },
              duration: { type: 'integer' },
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
                  total: { type: 'integer' },
                  credited: { type: 'integer' }
                }
              },
              downloadPermissions: {
                type: 'object',
                properties: {
                  allowDownloads: { type: 'boolean' },
                  watermarkText: { type: 'string' },
                  watermarkEnabled: { type: 'boolean' },
                  allowedDownloaders: { type: 'array', items: { type: 'string' } }
                }
              },
              status: { type: 'string' },
              visibility: { type: 'string' },
              createdAt: { type: 'string', format: 'date-time' },
              updatedAt: { type: 'string', format: 'date-time' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { id: string }, Body: { allowDownloads: boolean, watermarkText?: string, watermarkEnabled?: boolean, allowedDownloaders?: string[] }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        const result = await withSpan('VideoController.setDownloadPermissions', async () => {
          addSpanAttributes({
            'video.id': request.params.id
          });
          
          return await this.videoService.setDownloadPermissions(
            request.params.id,
            request.body.allowDownloads,
            request.body.watermarkText,
            request.body.watermarkEnabled,
            request.body.allowedDownloaders
          );
        });
        return ResponseMetadataMiddleware.sendWithMetadata(reply, result);
      } catch (error) {
        request.log.error(error);
        return ResponseMetadataMiddleware.sendErrorWithMetadata(reply, 'Internal Server Error', 500);
      }
    });

    // Create co-watching session
    fastify.post('/videos/:id/cowatching-session', {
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
            maxParticipants: { type: 'integer' },
            duration: { type: 'integer' }
          }
        },
        response: {
          201: {
            type: 'object',
            properties: {
              sessionId: { type: 'string', format: 'uuid' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { id: string }, Body: { maxParticipants?: number, duration?: number }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const userId = (request as AuthenticatedRequest).user?.id;
        if (!userId) {
          return reply.status(401).send({ error: 'Unauthorized', message: 'User ID not found in token' });
        }
        
        const sessionId = await withSpan('VideoController.createCoWatchingSession', async () => {
          addSpanAttributes({
            'video.id': request.params.id,
            'user.id': userId
          });
          
          return await this.videoService.createCoWatchingSession(
            request.params.id,
            userId,
            request.body
          );
        });
        
        return ResponseMetadataMiddleware.sendWithMetadata(reply, { sessionId }, 201);
      } catch (error) {
        request.log.error(error);
        return ResponseMetadataMiddleware.sendErrorWithMetadata(reply, 'Internal Server Error', 500);
      }
    });

    // Create skill-swap session
    fastify.post('/videos/:id/skillswap-session', {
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
          required: ['skillName'],
          properties: {
            skillName: { type: 'string' },
            maxParticipants: { type: 'integer' },
            duration: { type: 'integer' }
          }
        },
        response: {
          201: {
            type: 'object',
            properties: {
              sessionId: { type: 'string', format: 'uuid' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { id: string }, Body: { skillName: string, maxParticipants?: number, duration?: number }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const userId = (request as AuthenticatedRequest).user?.id;
        if (!userId) {
          return reply.status(401).send({ error: 'Unauthorized', message: 'User ID not found in token' });
        }
        
        const sessionId = await withSpan('VideoController.createSkillSwapSession', async () => {
          addSpanAttributes({
            'video.id': request.params.id,
            'user.id': userId,
            'skill.name': request.body.skillName
          });
          
          return await this.videoService.createSkillSwapSession(
            request.params.id,
            userId,
            request.body.skillName,
            request.body
          );
        });
        
        return ResponseMetadataMiddleware.sendWithMetadata(reply, { sessionId }, 201);
      } catch (error) {
        request.log.error(error);
        return ResponseMetadataMiddleware.sendErrorWithMetadata(reply, 'Internal Server Error', 500);
      }
    });

    // Join co-watching session
    fastify.post('/cowatching-session/:sessionId/join', {
      schema: {
        params: {
          type: 'object',
          required: ['sessionId'],
          properties: {
            sessionId: { type: 'string', format: 'uuid' }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              success: { type: 'boolean' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { sessionId: string }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const userId = (request as AuthenticatedRequest).user?.id;
        if (!userId) {
          return reply.status(401).send({ error: 'Unauthorized', message: 'User ID not found in token' });
        }
        
        const success = await withSpan('VideoController.joinCoWatchingSession', async () => {
          addSpanAttributes({
            'session.id': request.params.sessionId,
            'user.id': userId
          });
          
          return await this.videoService.joinCoWatchingSession(
            request.params.sessionId,
            userId
          );
        });
        
        return ResponseMetadataMiddleware.sendWithMetadata(reply, { success });
      } catch (error) {
        request.log.error(error);
        return ResponseMetadataMiddleware.sendErrorWithMetadata(reply, 'Internal Server Error', 500);
      }
    });

    // Join skill-swap session
    fastify.post('/skillswap-session/:sessionId/join', {
      schema: {
        params: {
          type: 'object',
          required: ['sessionId'],
          properties: {
            sessionId: { type: 'string', format: 'uuid' }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              success: { type: 'boolean' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { sessionId: string }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const userId = (request as AuthenticatedRequest).user?.id;
        if (!userId) {
          return reply.status(401).send({ error: 'Unauthorized', message: 'User ID not found in token' });
        }
        
        const success = await withSpan('VideoController.joinSkillSwapSession', async () => {
          addSpanAttributes({
            'session.id': request.params.sessionId,
            'user.id': userId
          });
          
          return await this.videoService.joinSkillSwapSession(
            request.params.sessionId,
            userId
          );
        });
        
        return ResponseMetadataMiddleware.sendWithMetadata(reply, { success });
      } catch (error) {
        request.log.error(error);
        return ResponseMetadataMiddleware.sendErrorWithMetadata(reply, 'Internal Server Error', 500);
      }
    });


    // Set video expiry
    fastify.post('/videos/:id/expiry', {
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
          required: ['expiresAt'],
          properties: {
            expiresAt: { type: 'string', format: 'date-time' },
            autoDelete: { type: 'boolean', default: true }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              id: { type: 'string', format: 'uuid' },
              userId: { type: 'string' },
              title: { type: 'string' },
              description: { type: 'string' },
              duration: { type: 'integer' },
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
                  total: { type: 'integer' },
                  credited: { type: 'integer' }
                }
              },
              expiry: {
                type: 'object',
                properties: {
                  expiresAt: { type: 'string', format: 'date-time' },
                  autoDelete: { type: 'boolean' }
                }
              },
              status: { type: 'string' },
              visibility: { type: 'string' },
              createdAt: { type: 'string', format: 'date-time' },
              updatedAt: { type: 'string', format: 'date-time' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { id: string }, Body: { expiresAt: string, autoDelete?: boolean }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        const result = await withSpan('VideoController.setVideoExpiry', async () => {
          addSpanAttributes({
            'video.id': request.params.id
          });
          
          return await this.videoService.setVideoExpiry(
            request.params.id,
            new Date(request.body.expiresAt),
            request.body.autoDelete
          );
        });
        return ResponseMetadataMiddleware.sendWithMetadata(reply, result);
      } catch (error) {
        request.log.error(error);
        return ResponseMetadataMiddleware.sendErrorWithMetadata(reply, 'Internal Server Error', 500);
      }
    });
  }
}
