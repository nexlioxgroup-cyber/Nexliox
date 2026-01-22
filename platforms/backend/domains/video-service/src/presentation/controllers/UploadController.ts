import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { VideoService } from '../../application/services/VideoService';
import { withSpan, addSpanAttributes } from '../../infrastructure/observability/tracing';

// Define the authenticated request type
interface AuthenticatedRequest extends FastifyRequest {
  user?: {
    id: string;
    [key: string]: any;
  };
}

interface FileCopyrightDisputeRequest {
  matchId: string;
  reason: string;
  description?: string;
  evidenceUrls?: string[];
}

export class UploadController {
  constructor(private videoService: VideoService) {}

  async registerRoutes(fastify: FastifyInstance) {
    // Initialize upload
    fastify.post('/upload-init', {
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
    }, async (request: FastifyRequest<{ Body: { filename: string, contentType: string, size?: number } }>, reply: FastifyReply) => {
      try {
        const uploadUrl = await withSpan('UploadController.initializeUpload', async () => {
          addSpanAttributes({
            'video.filename': request.body.filename,
            'video.contentType': request.body.contentType,
            'video.size': request.body.size || 0
          });
          
          // Extract user ID from JWT token
          const userId = (request as AuthenticatedRequest).user?.id;
          if (!userId) {
            throw new Error('User ID not found in token');
          }
          
          return await this.videoService.initializeUpload(
            userId,
            request.body.filename,
            request.body.contentType,
            request.body.size
          );
        });
        
        return reply.status(201).send({ uploadUrl });
      } catch (error) {
        console.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Complete upload
    fastify.post('/upload-complete', {
      schema: {
        body: {
          type: 'object',
          required: ['uploadId'],
          properties: {
            uploadId: { type: 'string' }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              videoId: { type: 'string' },
              status: { type: 'string' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Body: { uploadId: string } }>, reply: FastifyReply) => {
      try {
        const result = await withSpan('UploadController.completeUpload', async () => {
          addSpanAttributes({
            'video.uploadId': request.body.uploadId
          });
          
          return await this.videoService.completeUpload(request.body.uploadId);
        });
        return reply.send(result);
      } catch (error) {
        console.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // File copyright dispute
    fastify.post('/copyright/dispute', {
      schema: {
        body: {
          type: 'object',
          required: ['matchId', 'reason'],
          properties: {
            matchId: { type: 'string', format: 'uuid' },
            reason: { type: 'string' },
            description: { type: 'string' },
            evidenceUrls: {
              type: 'array',
              items: { type: 'string' }
            }
          }
        },
        response: {
          201: {
            type: 'object',
            properties: {
              id: { type: 'string', format: 'uuid' },
              matchId: { type: 'string', format: 'uuid' },
              videoId: { type: 'string', format: 'uuid' },
              filerUserId: { type: 'string', format: 'uuid' },
              reason: { type: 'string' },
              description: { type: 'string' },
              status: { type: 'string' },
              evidenceUrls: {
                type: 'array',
                items: { type: 'string' }
              },
              createdAt: { type: 'string', format: 'date-time' },
              updatedAt: { type: 'string', format: 'date-time' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Body: FileCopyrightDisputeRequest }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const userId = (request as AuthenticatedRequest).user?.id;
        if (!userId) {
          return reply.status(401).send({ error: 'Unauthorized', message: 'User ID not found in token' });
        }

        const result = await withSpan('UploadController.fileCopyrightDispute', async () => {
          addSpanAttributes({
            'video.matchId': request.body.matchId,
            'user.id': userId,
            'dispute.reason': request.body.reason
          });
          
          return await this.videoService.fileCopyrightDispute(
            request.body.matchId,
            userId,
            request.body.reason,
            request.body.description,
            request.body.evidenceUrls
          );
        });
        return reply.status(201).send(result);
      } catch (error) {
        console.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });
  }
}