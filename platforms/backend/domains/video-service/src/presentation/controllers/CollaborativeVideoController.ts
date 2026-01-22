import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { VideoService } from '../../application/services/VideoService';
import { CollaborativeVideo } from '../../domain/models/CollaborativeVideo';

// Define the authenticated request type
interface AuthenticatedRequest extends FastifyRequest {
  user?: {
    id: string;
    [key: string]: any;
  };
}

interface CreateCollaborativeVideoRequest {
  title: string;
  description: string;
  originalUrl: string;
  collaborators: Array<{
    userId: string;
    role: 'creator' | 'contributor' | 'editor';
    contribution: string;
    credited: boolean;
  }>;
}

interface UpdateCollaborativeVideoRequest {
  title?: string;
  description?: string;
  visibility?: 'public' | 'followers_only' | 'private';
}

interface AddCollaboratorRequest {
  userId: string;
  role: 'creator' | 'contributor' | 'editor';
  contribution: string;
  credited: boolean;
}

interface UpdateCollaboratorRequest {
  role?: 'creator' | 'contributor' | 'editor';
  contribution?: string;
  credited?: boolean;
}

export class CollaborativeVideoController {
  constructor(private videoService: VideoService) {}

  async registerRoutes(fastify: FastifyInstance) {
    // Create a collaborative video
    fastify.post('/collaborative-videos', {
      schema: {
        body: {
          type: 'object',
          required: ['title', 'originalUrl', 'collaborators'],
          properties: {
            title: { type: 'string', minLength: 1, maxLength: 255 },
            description: { type: 'string', maxLength: 1000 },
            originalUrl: { type: 'string', format: 'uri' },
            collaborators: {
              type: 'array',
              items: {
                type: 'object',
                required: ['userId', 'role', 'contribution', 'credited'],
                properties: {
                  userId: { type: 'string', format: 'uuid' },
                  role: { type: 'string', enum: ['creator', 'contributor', 'editor'] },
                  contribution: { type: 'string' },
                  credited: { type: 'boolean' }
                }
              }
            }
          }
        },
        response: {
          201: {
            type: 'object',
            properties: {
              collaborativeVideo: {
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
                  status: { type: 'string', enum: ['processing', 'published', 'blocked', 'deleted'] },
                  visibility: { type: 'string', enum: ['public', 'followers_only', 'private'] },
                  createdAt: { type: 'string', format: 'date-time' },
                  updatedAt: { type: 'string', format: 'date-time' },
                  collaborators: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        userId: { type: 'string', format: 'uuid' },
                        role: { type: 'string', enum: ['creator', 'contributor', 'editor'] },
                        contribution: { type: 'string' },
                        credited: { type: 'boolean' }
                      }
                    }
                  },
                  allowCollaboration: { type: 'boolean' },
                  collaborationRequests: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        userId: { type: 'string', format: 'uuid' },
                        status: { type: 'string', enum: ['pending', 'accepted', 'rejected'] },
                        requestedAt: { type: 'string', format: 'date-time' },
                        respondedAt: { type: 'string', format: 'date-time' }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Body: CreateCollaborativeVideoRequest, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const userId = (request as AuthenticatedRequest).user?.id;
        if (!userId) {
          return reply.status(401).send({ error: 'Unauthorized', message: 'User ID not found in token' });
        }

        const collaborativeVideo = await this.videoService.createCollaborativeVideo(
          userId,
          request.body.title,
          request.body.description,
          request.body.originalUrl,
          request.body.collaborators
        );

        return reply.status(201).send({ collaborativeVideo });
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get a collaborative video by ID
    fastify.get('/collaborative-videos/:id', {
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
              collaborativeVideo: {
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
                  status: { type: 'string', enum: ['processing', 'published', 'blocked', 'deleted'] },
                  visibility: { type: 'string', enum: ['public', 'followers_only', 'private'] },
                  createdAt: { type: 'string', format: 'date-time' },
                  updatedAt: { type: 'string', format: 'date-time' },
                  collaborators: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        userId: { type: 'string', format: 'uuid' },
                        role: { type: 'string', enum: ['creator', 'contributor', 'editor'] },
                        contribution: { type: 'string' },
                        credited: { type: 'boolean' }
                      }
                    }
                  },
                  allowCollaboration: { type: 'boolean' },
                  collaborationRequests: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        userId: { type: 'string', format: 'uuid' },
                        status: { type: 'string', enum: ['pending', 'accepted', 'rejected'] },
                        requestedAt: { type: 'string', format: 'date-time' },
                        respondedAt: { type: 'string', format: 'date-time' }
                      }
                    }
                  }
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

        const collaborativeVideo = await this.videoService.getCollaborativeVideoById(request.params.id);
        if (!collaborativeVideo) {
          return reply.status(404).send({ error: 'Not Found', message: 'Collaborative video not found' });
        }

        // Check if user has permission to access this collaborative video
        const isOwner = collaborativeVideo.userId === userId;
        const isCollaborator = collaborativeVideo.collaborators.some(c => c.userId === userId);
        
        if (!isOwner && !isCollaborator) {
          return reply.status(403).send({ error: 'Forbidden', message: 'You do not have permission to access this collaborative video' });
        }

        return reply.send({ collaborativeVideo });
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get collaborative videos for the current user (as owner)
    fastify.get('/collaborative-videos', {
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
              collaborativeVideos: {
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
                    status: { type: 'string', enum: ['processing', 'published', 'blocked', 'deleted'] },
                    visibility: { type: 'string', enum: ['public', 'followers_only', 'private'] },
                    createdAt: { type: 'string', format: 'date-time' },
                    updatedAt: { type: 'string', format: 'date-time' },
                    collaborators: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          userId: { type: 'string', format: 'uuid' },
                          role: { type: 'string', enum: ['creator', 'contributor', 'editor'] },
                          contribution: { type: 'string' },
                          credited: { type: 'boolean' }
                        }
                      }
                    },
                    allowCollaboration: { type: 'boolean' },
                    collaborationRequests: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          userId: { type: 'string', format: 'uuid' },
                          status: { type: 'string', enum: ['pending', 'accepted', 'rejected'] },
                          requestedAt: { type: 'string', format: 'date-time' },
                          respondedAt: { type: 'string', format: 'date-time' }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Querystring: { limit?: number; offset?: number }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const userId = (request as AuthenticatedRequest).user?.id;
        if (!userId) {
          return reply.status(401).send({ error: 'Unauthorized', message: 'User ID not found in token' });
        }

        const limit = request.query.limit || 20;
        const offset = request.query.offset || 0;

        const collaborativeVideos = await this.videoService.getCollaborativeVideosByUserId(userId, limit, offset);

        return reply.send({ collaborativeVideos });
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get collaborative videos where the user is a collaborator (not owner)
    fastify.get('/collaborative-videos/collaborations', {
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
              collaborativeVideos: {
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
                    status: { type: 'string', enum: ['processing', 'published', 'blocked', 'deleted'] },
                    visibility: { type: 'string', enum: ['public', 'followers_only', 'private'] },
                    createdAt: { type: 'string', format: 'date-time' },
                    updatedAt: { type: 'string', format: 'date-time' },
                    collaborators: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          userId: { type: 'string', format: 'uuid' },
                          role: { type: 'string', enum: ['creator', 'contributor', 'editor'] },
                          contribution: { type: 'string' },
                          credited: { type: 'boolean' }
                        }
                      }
                    },
                    allowCollaboration: { type: 'boolean' },
                    collaborationRequests: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          userId: { type: 'string', format: 'uuid' },
                          status: { type: 'string', enum: ['pending', 'accepted', 'rejected'] },
                          requestedAt: { type: 'string', format: 'date-time' },
                          respondedAt: { type: 'string', format: 'date-time' }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Querystring: { limit?: number; offset?: number }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const userId = (request as AuthenticatedRequest).user?.id;
        if (!userId) {
          return reply.status(401).send({ error: 'Unauthorized', message: 'User ID not found in token' });
        }

        const limit = request.query.limit || 20;
        const offset = request.query.offset || 0;

        const collaborativeVideos = await this.videoService.getCollaborativeVideosByCollaboratorId(userId, limit, offset);

        return reply.send({ collaborativeVideos });
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Update a collaborative video
    fastify.put('/collaborative-videos/:id', {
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
            visibility: { type: 'string', enum: ['public', 'followers_only', 'private'] }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              collaborativeVideo: {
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
                  status: { type: 'string', enum: ['processing', 'published', 'blocked', 'deleted'] },
                  visibility: { type: 'string', enum: ['public', 'followers_only', 'private'] },
                  createdAt: { type: 'string', format: 'date-time' },
                  updatedAt: { type: 'string', format: 'date-time' },
                  collaborators: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        userId: { type: 'string', format: 'uuid' },
                        role: { type: 'string', enum: ['creator', 'contributor', 'editor'] },
                        contribution: { type: 'string' },
                        credited: { type: 'boolean' }
                      }
                    }
                  },
                  allowCollaboration: { type: 'boolean' },
                  collaborationRequests: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        userId: { type: 'string', format: 'uuid' },
                        status: { type: 'string', enum: ['pending', 'accepted', 'rejected'] },
                        requestedAt: { type: 'string', format: 'date-time' },
                        respondedAt: { type: 'string', format: 'date-time' }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { id: string }, Body: UpdateCollaborativeVideoRequest, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const userId = (request as AuthenticatedRequest).user?.id;
        if (!userId) {
          return reply.status(401).send({ error: 'Unauthorized', message: 'User ID not found in token' });
        }

        const collaborativeVideo = await this.videoService.getCollaborativeVideoById(request.params.id);
        if (!collaborativeVideo) {
          return reply.status(404).send({ error: 'Not Found', message: 'Collaborative video not found' });
        }

        // Check if user has permission to update this collaborative video
        const isOwner = collaborativeVideo.userId === userId;
        const isCollaborator = collaborativeVideo.collaborators.some(c => c.userId === userId);
        
        if (!isOwner && !isCollaborator) {
          return reply.status(403).send({ error: 'Forbidden', message: 'You do not have permission to update this collaborative video' });
        }

        const updatedVideo = await this.videoService.updateCollaborativeVideo(request.params.id, request.body);

        return reply.send({ collaborativeVideo: updatedVideo });
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Delete a collaborative video
    fastify.delete('/collaborative-videos/:id', {
      schema: {
        params: {
          type: 'object',
          required: ['id'],
          properties: {
            id: { type: 'string', format: 'uuid' }
          }
        },
        response: {
          204: {
            type: 'null'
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

        const collaborativeVideo = await this.videoService.getCollaborativeVideoById(request.params.id);
        if (!collaborativeVideo) {
          return reply.status(404).send({ error: 'Not Found', message: 'Collaborative video not found' });
        }

        // Only the owner can delete a collaborative video
        if (collaborativeVideo.userId !== userId) {
          return reply.status(403).send({ error: 'Forbidden', message: 'Only the owner can delete this collaborative video' });
        }

        await this.videoService.deleteCollaborativeVideo(request.params.id);

        return reply.status(204).send();
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Add a collaborator to a video
    fastify.post('/collaborative-videos/:id/collaborators', {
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
          required: ['userId', 'role', 'contribution', 'credited'],
          properties: {
            userId: { type: 'string', format: 'uuid' },
            role: { type: 'string', enum: ['creator', 'contributor', 'editor'] },
            contribution: { type: 'string' },
            credited: { type: 'boolean' }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              collaborativeVideo: {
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
                  status: { type: 'string', enum: ['processing', 'published', 'blocked', 'deleted'] },
                  visibility: { type: 'string', enum: ['public', 'followers_only', 'private'] },
                  createdAt: { type: 'string', format: 'date-time' },
                  updatedAt: { type: 'string', format: 'date-time' },
                  collaborators: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        userId: { type: 'string', format: 'uuid' },
                        role: { type: 'string', enum: ['creator', 'contributor', 'editor'] },
                        contribution: { type: 'string' },
                        credited: { type: 'boolean' }
                      }
                    }
                  },
                  allowCollaboration: { type: 'boolean' },
                  collaborationRequests: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        userId: { type: 'string', format: 'uuid' },
                        status: { type: 'string', enum: ['pending', 'accepted', 'rejected'] },
                        requestedAt: { type: 'string', format: 'date-time' },
                        respondedAt: { type: 'string', format: 'date-time' }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { id: string }, Body: AddCollaboratorRequest, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const userId = (request as AuthenticatedRequest).user?.id;
        if (!userId) {
          return reply.status(401).send({ error: 'Unauthorized', message: 'User ID not found in token' });
        }

        const collaborativeVideo = await this.videoService.getCollaborativeVideoById(request.params.id);
        if (!collaborativeVideo) {
          return reply.status(404).send({ error: 'Not Found', message: 'Collaborative video not found' });
        }

        // Only the owner can add collaborators
        if (collaborativeVideo.userId !== userId) {
          return reply.status(403).send({ error: 'Forbidden', message: 'Only the owner can add collaborators to this video' });
        }

        const updatedVideo = await this.videoService.addCollaboratorToVideo(request.params.id, request.body);

        return reply.send({ collaborativeVideo: updatedVideo });
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Remove a collaborator from a video
    fastify.delete('/collaborative-videos/:id/collaborators/:userId', {
      schema: {
        params: {
          type: 'object',
          required: ['id', 'userId'],
          properties: {
            id: { type: 'string', format: 'uuid' },
            userId: { type: 'string', format: 'uuid' }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              collaborativeVideo: {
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
                  status: { type: 'string', enum: ['processing', 'published', 'blocked', 'deleted'] },
                  visibility: { type: 'string', enum: ['public', 'followers_only', 'private'] },
                  createdAt: { type: 'string', format: 'date-time' },
                  updatedAt: { type: 'string', format: 'date-time' },
                  collaborators: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        userId: { type: 'string', format: 'uuid' },
                        role: { type: 'string', enum: ['creator', 'contributor', 'editor'] },
                        contribution: { type: 'string' },
                        credited: { type: 'boolean' }
                      }
                    }
                  },
                  allowCollaboration: { type: 'boolean' },
                  collaborationRequests: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        userId: { type: 'string', format: 'uuid' },
                        status: { type: 'string', enum: ['pending', 'accepted', 'rejected'] },
                        requestedAt: { type: 'string', format: 'date-time' },
                        respondedAt: { type: 'string', format: 'date-time' }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { id: string; userId: string }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const userId = (request as AuthenticatedRequest).user?.id;
        if (!userId) {
          return reply.status(401).send({ error: 'Unauthorized', message: 'User ID not found in token' });
        }

        const collaborativeVideo = await this.videoService.getCollaborativeVideoById(request.params.id);
        if (!collaborativeVideo) {
          return reply.status(404).send({ error: 'Not Found', message: 'Collaborative video not found' });
        }

        // Only the owner can remove collaborators
        if (collaborativeVideo.userId !== userId) {
          return reply.status(403).send({ error: 'Forbidden', message: 'Only the owner can remove collaborators from this video' });
        }

        // Cannot remove the owner
        if (request.params.userId === collaborativeVideo.userId) {
          return reply.status(400).send({ error: 'Bad Request', message: 'Cannot remove the owner from the video' });
        }

        const updatedVideo = await this.videoService.removeCollaboratorFromVideo(request.params.id, request.params.userId);

        return reply.send({ collaborativeVideo: updatedVideo });
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Update a collaborator in a video
    fastify.put('/collaborative-videos/:id/collaborators/:userId', {
      schema: {
        params: {
          type: 'object',
          required: ['id', 'userId'],
          properties: {
            id: { type: 'string', format: 'uuid' },
            userId: { type: 'string', format: 'uuid' }
          }
        },
        body: {
          type: 'object',
          properties: {
            role: { type: 'string', enum: ['creator', 'contributor', 'editor'] },
            contribution: { type: 'string' },
            credited: { type: 'boolean' }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              collaborativeVideo: {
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
                  status: { type: 'string', enum: ['processing', 'published', 'blocked', 'deleted'] },
                  visibility: { type: 'string', enum: ['public', 'followers_only', 'private'] },
                  createdAt: { type: 'string', format: 'date-time' },
                  updatedAt: { type: 'string', format: 'date-time' },
                  collaborators: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        userId: { type: 'string', format: 'uuid' },
                        role: { type: 'string', enum: ['creator', 'contributor', 'editor'] },
                        contribution: { type: 'string' },
                        credited: { type: 'boolean' }
                      }
                    }
                  },
                  allowCollaboration: { type: 'boolean' },
                  collaborationRequests: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        userId: { type: 'string', format: 'uuid' },
                        status: { type: 'string', enum: ['pending', 'accepted', 'rejected'] },
                        requestedAt: { type: 'string', format: 'date-time' },
                        respondedAt: { type: 'string', format: 'date-time' }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { id: string; userId: string }, Body: UpdateCollaboratorRequest, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const userId = (request as AuthenticatedRequest).user?.id;
        if (!userId) {
          return reply.status(401).send({ error: 'Unauthorized', message: 'User ID not found in token' });
        }

        const collaborativeVideo = await this.videoService.getCollaborativeVideoById(request.params.id);
        if (!collaborativeVideo) {
          return reply.status(404).send({ error: 'Not Found', message: 'Collaborative video not found' });
        }

        // Only the owner can update collaborators
        if (collaborativeVideo.userId !== userId) {
          return reply.status(403).send({ error: 'Forbidden', message: 'Only the owner can update collaborators for this video' });
        }

        // Cannot update the owner
        if (request.params.userId === collaborativeVideo.userId) {
          return reply.status(400).send({ error: 'Bad Request', message: 'Cannot update the owner of the video' });
        }

        const updatedVideo = await this.videoService.updateCollaboratorInVideo(request.params.id, request.params.userId, request.body);

        return reply.send({ collaborativeVideo: updatedVideo });
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });
  }
}