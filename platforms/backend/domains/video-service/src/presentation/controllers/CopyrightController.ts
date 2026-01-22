import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { VideoService } from '../../application/services/VideoService';
import { CopyrightDispute } from '../../domain/models/CopyrightDispute';

// Define the authenticated request type
interface AuthenticatedRequest extends FastifyRequest {
  user?: {
    id: string;
    [key: string]: any;
  };
}

interface FileDisputeRequest {
  matchId: string;
  reason: string;
  description?: string;
  evidenceUrls?: string[];
}

interface UpdateDisputeStatusRequest {
  status: 'resolved' | 'dismissed' | 'under_review' | 'escalated';
  resolution?: string;
}

export class CopyrightController {
  constructor(private videoService: VideoService) {}

  async registerRoutes(fastify: FastifyInstance) {
    // File a copyright dispute
    fastify.post('/copyright/disputes', {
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
              items: { type: 'string', format: 'uri' }
            }
          }
        },
        response: {
          201: {
            type: 'object',
            properties: {
              dispute: {
                type: 'object',
                properties: {
                  id: { type: 'string', format: 'uuid' },
                  matchId: { type: 'string', format: 'uuid' },
                  videoId: { type: 'string', format: 'uuid' },
                  filerUserId: { type: 'string', format: 'uuid' },
                  reason: { type: 'string' },
                  description: { type: 'string' },
                  status: { type: 'string', enum: ['pending', 'under_review', 'resolved', 'dismissed', 'escalated'] },
                  resolution: { type: 'string' },
                  evidenceUrls: {
                    type: 'array',
                    items: { type: 'string', format: 'uri' }
                  },
                  createdAt: { type: 'string', format: 'date-time' },
                  updatedAt: { type: 'string', format: 'date-time' },
                  resolvedAt: { type: 'string', format: 'date-time' }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Body: FileDisputeRequest, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const userId = (request as AuthenticatedRequest).user?.id;
        if (!userId) {
          return reply.status(401).send({ error: 'Unauthorized', message: 'User ID not found in token' });
        }

        const dispute = await this.videoService.fileCopyrightDispute(
          request.body.matchId,
          userId,
          request.body.reason,
          request.body.description,
          request.body.evidenceUrls
        );

        return reply.status(201).send({ dispute });
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get a copyright dispute by ID
    fastify.get('/copyright/disputes/:id', {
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
              dispute: {
                type: 'object',
                properties: {
                  id: { type: 'string', format: 'uuid' },
                  matchId: { type: 'string', format: 'uuid' },
                  videoId: { type: 'string', format: 'uuid' },
                  filerUserId: { type: 'string', format: 'uuid' },
                  reason: { type: 'string' },
                  description: { type: 'string' },
                  status: { type: 'string', enum: ['pending', 'under_review', 'resolved', 'dismissed', 'escalated'] },
                  resolution: { type: 'string' },
                  evidenceUrls: {
                    type: 'array',
                    items: { type: 'string', format: 'uri' }
                  },
                  createdAt: { type: 'string', format: 'date-time' },
                  updatedAt: { type: 'string', format: 'date-time' },
                  resolvedAt: { type: 'string', format: 'date-time' }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { id: string }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        const dispute = await this.videoService.getCopyrightDispute(request.params.id);
        if (!dispute) {
          return reply.status(404).send({ error: 'Not Found', message: 'Copyright dispute not found' });
        }

        return reply.send({ dispute });
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get all copyright disputes
    fastify.get('/copyright/disputes', {
      schema: {
        response: {
          200: {
            type: 'object',
            properties: {
              disputes: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string', format: 'uuid' },
                    matchId: { type: 'string', format: 'uuid' },
                    videoId: { type: 'string', format: 'uuid' },
                    filerUserId: { type: 'string', format: 'uuid' },
                    reason: { type: 'string' },
                    description: { type: 'string' },
                    status: { type: 'string', enum: ['pending', 'under_review', 'resolved', 'dismissed', 'escalated'] },
                    resolution: { type: 'string' },
                    evidenceUrls: {
                      type: 'array',
                      items: { type: 'string', format: 'uri' }
                    },
                    createdAt: { type: 'string', format: 'date-time' },
                    updatedAt: { type: 'string', format: 'date-time' },
                    resolvedAt: { type: 'string', format: 'date-time' }
                  }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        const disputes = await this.videoService.getCopyrightDisputes();
        return reply.send({ disputes });
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get copyright disputes for a video
    fastify.get('/copyright/disputes/video/:videoId', {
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
              disputes: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string', format: 'uuid' },
                    matchId: { type: 'string', format: 'uuid' },
                    videoId: { type: 'string', format: 'uuid' },
                    filerUserId: { type: 'string', format: 'uuid' },
                    reason: { type: 'string' },
                    description: { type: 'string' },
                    status: { type: 'string', enum: ['pending', 'under_review', 'resolved', 'dismissed', 'escalated'] },
                    resolution: { type: 'string' },
                    evidenceUrls: {
                      type: 'array',
                      items: { type: 'string', format: 'uri' }
                    },
                    createdAt: { type: 'string', format: 'date-time' },
                    updatedAt: { type: 'string', format: 'date-time' },
                    resolvedAt: { type: 'string', format: 'date-time' }
                  }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { videoId: string }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        const disputes = await this.videoService.getCopyrightDisputesByVideo(request.params.videoId);
        return reply.send({ disputes });
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Update copyright dispute status
    fastify.patch('/copyright/disputes/:id/status', {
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
          required: ['status'],
          properties: {
            status: { type: 'string', enum: ['resolved', 'dismissed', 'under_review', 'escalated'] },
            resolution: { type: 'string' }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              dispute: {
                type: 'object',
                properties: {
                  id: { type: 'string', format: 'uuid' },
                  matchId: { type: 'string', format: 'uuid' },
                  videoId: { type: 'string', format: 'uuid' },
                  filerUserId: { type: 'string', format: 'uuid' },
                  reason: { type: 'string' },
                  description: { type: 'string' },
                  status: { type: 'string', enum: ['pending', 'under_review', 'resolved', 'dismissed', 'escalated'] },
                  resolution: { type: 'string' },
                  evidenceUrls: {
                    type: 'array',
                    items: { type: 'string', format: 'uri' }
                  },
                  createdAt: { type: 'string', format: 'date-time' },
                  updatedAt: { type: 'string', format: 'date-time' },
                  resolvedAt: { type: 'string', format: 'date-time' }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { id: string }, Body: UpdateDisputeStatusRequest, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        let dispute: CopyrightDispute;
        
        switch (request.body.status) {
          case 'resolved':
            dispute = await this.videoService.resolveCopyrightDispute(request.params.id, request.body.resolution || '');
            break;
          case 'dismissed':
            dispute = await this.videoService.dismissCopyrightDispute(request.params.id, request.body.resolution || '');
            break;
          case 'under_review':
          case 'escalated':
            dispute = await this.videoService.updateCopyrightDisputeStatus(request.params.id, request.body.status, request.body.resolution);
            break;
          default:
            return reply.status(400).send({ error: 'Bad Request', message: 'Invalid status' });
        }

        return reply.send({ dispute });
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // DMCA takedown request
    fastify.post('/copyright/dmca/takedown', {
      schema: {
        body: {
          type: 'object',
          required: ['videoId', 'reason'],
          properties: {
            videoId: { type: 'string', format: 'uuid' },
            reason: { type: 'string' },
            description: { type: 'string' },
            evidenceUrls: {
              type: 'array',
              items: { type: 'string', format: 'uri' }
            }
          }
        },
        response: {
          202: {
            type: 'object',
            properties: {
              message: { type: 'string' },
              disputeId: { type: 'string', format: 'uuid' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Body: { videoId: string, reason: string, description?: string, evidenceUrls?: string[] }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const userId = (request as AuthenticatedRequest).user?.id;
        if (!userId) {
          return reply.status(401).send({ error: 'Unauthorized', message: 'User ID not found in token' });
        }

        // For DMCA takedown, we'll create a special type of dispute
        // In a real implementation, this would involve additional verification steps
        // and possibly integration with legal teams or automated systems
        
        // For now, we'll create a standard copyright dispute but mark it as DMCA-related
        const dispute = await this.videoService.fileCopyrightDispute(
          '', // matchId would be determined by the system for DMCA
          userId,
          `DMCA Takedown: ${request.body.reason}`,
          request.body.description,
          request.body.evidenceUrls
        );

        return reply.status(202).send({ 
          message: 'DMCA takedown request submitted for review', 
          disputeId: dispute.id 
        });
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });
  }
}