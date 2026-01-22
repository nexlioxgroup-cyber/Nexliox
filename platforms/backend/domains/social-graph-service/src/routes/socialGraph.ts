import { FastifyPluginAsync } from 'fastify';
import fp from 'fastify-plugin';
import Joi from 'joi';
import { SocialGraphRepository } from '../repositories/SocialGraphRepository';
import { Edge, FollowRequest } from '../models';
import { SocialGraphService } from '../application/services/SocialGraphService';

const socialGraphRoutes: FastifyPluginAsync = async (fastify) => {
  const socialGraphRepository = new SocialGraphRepository();

  // Create a follow request
  fastify.post('/follow-requests', {
    schema: {
      description: 'Create a follow request',
      tags: ['Social Graph'],
      body: Joi.object({
        requesterId: Joi.string().required(),
        requesterPersonaId: Joi.string().required(),
        targetUserId: Joi.string().required(),
        targetUserPersonaId: Joi.string().required(),
        privacySetting: Joi.string().valid('public', 'followers', 'private').default('public')
      }),
      response: {
        201: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                requesterId: { type: 'string' },
                requesterPersonaId: { type: 'string' },
                targetUserId: { type: 'string' },
                targetUserPersonaId: { type: 'string' },
                status: { type: 'string' },
                privacySetting: { type: 'string' },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      }
    }
  }, async (req, res) => {
    try {
      const { requesterId, requesterPersonaId, targetUserId, targetUserPersonaId, privacySetting } = req.body as any;
      
      // Check if a follow request already exists
      const existingRequest = await socialGraphRepository.getFollowRequestsSentByUser(requesterId)
        .then(requests => requests.find(r => r.targetUserId === targetUserId && r.status === 'pending'));
      
      if (existingRequest) {
        res.status(409).send({ success: false, message: 'Follow request already exists' });
        return;
      }
      
      const followRequest = await socialGraphRepository.createFollowRequest({
        requesterId,
        requesterPersonaId,
        targetUserId,
        targetUserPersonaId,
        privacySetting: privacySetting || 'public'
      });
      
      res.status(201).send({ success: true, data: followRequest });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get follow request by ID
  fastify.get('/follow-requests/:id', {
    schema: {
      description: 'Get a follow request by ID',
      tags: ['Social Graph'],
      params: Joi.object({
        id: Joi.string().required()
      }),
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                requesterId: { type: 'string' },
                requesterPersonaId: { type: 'string' },
                targetUserId: { type: 'string' },
                targetUserPersonaId: { type: 'string' },
                status: { type: 'string' },
                privacySetting: { type: 'string' },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      }
    }
  }, async (req, res) => {
    try {
      const { id } = req.params as { id: string };
      
      const followRequest = await socialGraphRepository.getFollowRequestById(id);
      
      if (!followRequest) {
        res.status(404).send({ success: false, message: 'Follow request not found' });
        return;
      }
      
      res.status(200).send({ success: true, data: followRequest });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get follow requests for a user
  fastify.get('/follow-requests', {
    schema: {
      description: 'Get follow requests for a user',
      tags: ['Social Graph'],
      querystring: Joi.object({
        userId: Joi.string().required(),
        status: Joi.string().valid('pending', 'accepted', 'declined', 'cancelled').optional()
      }),
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  requesterId: { type: 'string' },
                  requesterPersonaId: { type: 'string' },
                  targetUserId: { type: 'string' },
                  targetUserPersonaId: { type: 'string' },
                  status: { type: 'string' },
                  privacySetting: { type: 'string' },
                  createdAt: { type: 'string', format: 'date-time' },
                  updatedAt: { type: 'string', format: 'date-time' }
                }
              }
            }
          }
        }
      }
    }
  }, async (req, res) => {
    try {
      const { userId, status } = req.query as { userId: string, status?: string };
      
      const followRequests = await socialGraphRepository.getFollowRequestsByUser(userId, status);
      
      res.status(200).send({ success: true, data: followRequests });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get follow requests sent by a user
  fastify.get('/follow-requests/sent', {
    schema: {
      description: 'Get follow requests sent by a user',
      tags: ['Social Graph'],
      querystring: Joi.object({
        userId: Joi.string().required(),
        status: Joi.string().valid('pending', 'accepted', 'declined', 'cancelled').optional()
      }),
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  requesterId: { type: 'string' },
                  requesterPersonaId: { type: 'string' },
                  targetUserId: { type: 'string' },
                  targetUserPersonaId: { type: 'string' },
                  status: { type: 'string' },
                  privacySetting: { type: 'string' },
                  createdAt: { type: 'string', format: 'date-time' },
                  updatedAt: { type: 'string', format: 'date-time' }
                }
              }
            }
          }
        }
      }
    }
  }, async (req, res) => {
    try {
      const { userId, status } = req.query as { userId: string, status?: string };
      
      const followRequests = await socialGraphRepository.getFollowRequestsSentByUser(userId, status);
      
      res.status(200).send({ success: true, data: followRequests });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Update a follow request (accept/decline)
  fastify.patch('/follow-requests/:id', {
    schema: {
      description: 'Update a follow request (accept/decline)',
      tags: ['Social Graph'],
      params: Joi.object({
        id: Joi.string().required()
      }),
      body: Joi.object({
        status: Joi.string().valid('accepted', 'declined', 'cancelled').required()
      }),
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                requesterId: { type: 'string' },
                requesterPersonaId: { type: 'string' },
                targetUserId: { type: 'string' },
                targetUserPersonaId: { type: 'string' },
                status: { type: 'string' },
                privacySetting: { type: 'string' },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      }
    }
  }, async (req, res) => {
    try {
      const { id } = req.params as { id: string };
      const { status } = req.body as any;
      
      const updatedRequest = await socialGraphRepository.updateFollowRequest(id, status);
      
      if (!updatedRequest) {
        res.status(404).send({ success: false, message: 'Follow request not found' });
        return;
      }
      
      // If the request was accepted, create a follow edge
      if (status === 'accepted') {
        await socialGraphRepository.createEdge({
          sourceUserId: updatedRequest.requesterId,
          sourceUserPersonaId: updatedRequest.requesterPersonaId,
          targetUserId: updatedRequest.targetUserId,
          targetUserPersonaId: updatedRequest.targetUserPersonaId,
          relationshipType: 'follow',
          status: 'accepted'
        });
      }
      
      res.status(200).send({ success: true, data: updatedRequest });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get connections for a user
  fastify.get('/connections/:userId', {
    schema: {
      description: 'Get connections for a user',
      tags: ['Social Graph'],
      params: Joi.object({
        userId: Joi.string().required()
      }),
      querystring: Joi.object({
        relationshipType: Joi.string().valid('follow', 'friend', 'family', 'colleague', 'acquaintance', 'block', 'mute').optional()
      }),
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  sourceUserId: { type: 'string' },
                  sourceUserPersonaId: { type: 'string' },
                  targetUserId: { type: 'string' },
                  targetUserPersonaId: { type: 'string' },
                  relationshipType: { type: 'string' },
                  status: { type: 'string' },
                  createdAt: { type: 'string', format: 'date-time' },
                  updatedAt: { type: 'string', format: 'date-time' },
                  expiresAt: { type: 'string', format: 'date-time' }
                }
              }
            }
          }
        }
      }
    }
  }, async (req, res) => {
    try {
      const { userId } = req.params as { userId: string };
      const { relationshipType } = req.query as { relationshipType?: string };
      
      const connections = await socialGraphRepository.getConnections(userId, relationshipType);
      
      res.status(200).send({ success: true, data: connections });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get followers for a user
  fastify.get('/followers/:userId', {
    schema: {
      description: 'Get followers for a user',
      tags: ['Social Graph'],
      params: Joi.object({
        userId: Joi.string().required()
      }),
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  sourceUserId: { type: 'string' },
                  sourceUserPersonaId: { type: 'string' },
                  targetUserId: { type: 'string' },
                  targetUserPersonaId: { type: 'string' },
                  relationshipType: { type: 'string' },
                  status: { type: 'string' },
                  createdAt: { type: 'string', format: 'date-time' },
                  updatedAt: { type: 'string', format: 'date-time' },
                  expiresAt: { type: 'string', format: 'date-time' }
                }
              }
            }
          }
        }
      }
    }
  }, async (req, res) => {
    try {
      const { userId } = req.params as { userId: string };
      
      const followers = await socialGraphRepository.getFollowers(userId);
      
      res.status(200).send({ success: true, data: followers });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get users that a user is following
  fastify.get('/following/:userId', {
    schema: {
      description: 'Get users that a user is following',
      tags: ['Social Graph'],
      params: Joi.object({
        userId: Joi.string().required()
      }),
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  sourceUserId: { type: 'string' },
                  sourceUserPersonaId: { type: 'string' },
                  targetUserId: { type: 'string' },
                  targetUserPersonaId: { type: 'string' },
                  relationshipType: { type: 'string' },
                  status: { type: 'string' },
                  createdAt: { type: 'string', format: 'date-time' },
                  updatedAt: { type: 'string', format: 'date-time' },
                  expiresAt: { type: 'string', format: 'date-time' }
                }
              }
            }
          }
        }
      }
    }
  }, async (req, res) => {
    try {
      const { userId } = req.params as { userId: string };
      
      const following = await socialGraphRepository.getFollowing(userId);
      
      res.status(200).send({ success: true, data: following });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get connection count for a user
  fastify.get('/connections/:userId/count', {
    schema: {
      description: 'Get connection count for a user',
      tags: ['Social Graph'],
      params: Joi.object({
        userId: Joi.string().required()
      }),
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                userId: { type: 'string' },
                followersCount: { type: 'number' },
                followingCount: { type: 'number' },
                friendsCount: { type: 'number' },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      }
    }
  }, async (req, res) => {
    try {
      const { userId } = req.params as { userId: string };
      
      const count = await socialGraphRepository.getConnectionCount(userId);
      
      if (!count) {
        res.status(404).send({ success: false, message: 'Connection count not found' });
        return;
      }
      
      res.status(200).send({ success: true, data: count });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Create a direct relationship (for friends, family, etc.)
  fastify.post('/relationships', {
    schema: {
      description: 'Create a direct relationship (friend, family, etc.)',
      tags: ['Social Graph'],
      body: Joi.object({
        sourceUserId: Joi.string().required(),
        sourceUserPersonaId: Joi.string().required(),
        targetUserId: Joi.string().required(),
        targetUserPersonaId: Joi.string().required(),
        relationshipType: Joi.string().valid('friend', 'family', 'colleague', 'acquaintance', 'block', 'mute').required(),
        status: Joi.string().valid('pending', 'accepted', 'declined', 'blocked', 'muted').default('accepted')
      }),
      response: {
        201: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                sourceUserId: { type: 'string' },
                sourceUserPersonaId: { type: 'string' },
                targetUserId: { type: 'string' },
                targetUserPersonaId: { type: 'string' },
                relationshipType: { type: 'string' },
                status: { type: 'string' },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
                expiresAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      }
    }
  }, async (req, res) => {
    try {
      const { sourceUserId, sourceUserPersonaId, targetUserId, targetUserPersonaId, relationshipType, status = 'accepted' } = req.body as any;
      
      // Check if a relationship already exists
      const existingEdge = await socialGraphRepository.getEdgeByUsers(sourceUserId, targetUserId, relationshipType);
      
      if (existingEdge) {
        res.status(409).send({ success: false, message: 'Relationship already exists' });
        return;
      }
      
      const edge = await socialGraphRepository.createEdge({
        sourceUserId,
        sourceUserPersonaId,
        targetUserId,
        targetUserPersonaId,
        relationshipType,
        status
      });
      
      res.status(201).send({ success: true, data: edge });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Update a relationship
  fastify.patch('/relationships/:id', {
    schema: {
      description: 'Update a relationship',
      tags: ['Social Graph'],
      params: Joi.object({
        id: Joi.string().required()
      }),
      body: Joi.object({
        status: Joi.string().valid('pending', 'accepted', 'declined', 'blocked', 'muted').required()
      }),
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                sourceUserId: { type: 'string' },
                sourceUserPersonaId: { type: 'string' },
                targetUserId: { type: 'string' },
                targetUserPersonaId: { type: 'string' },
                relationshipType: { type: 'string' },
                status: { type: 'string' },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
                expiresAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      }
    }
  }, async (req, res) => {
    try {
      const { id } = req.params as { id: string };
      const { status } = req.body as any;
      
      const updatedEdge = await socialGraphRepository.updateEdge(id, { status });
      
      if (!updatedEdge) {
        res.status(404).send({ success: false, message: 'Relationship not found' });
        return;
      }
      
      res.status(200).send({ success: true, data: updatedEdge });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Delete a relationship
  fastify.delete('/relationships/:id', {
    schema: {
      description: 'Delete a relationship',
      tags: ['Social Graph'],
      params: Joi.object({
        id: Joi.string().required()
      }),
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' }
          }
        }
      }
    }
  }, async (req, res) => {
    try {
      const { id } = req.params as { id: string };
      // In a real implementation, you would verify the user has permission to delete
      const userId = req.headers.userId as string || 'anonymous';
      
      const deleted = await socialGraphRepository.deleteEdge(id, userId);
      
      if (deleted) {
        res.status(200).send({ success: true, message: 'Relationship deleted successfully' });
      } else {
        res.status(404).send({ success: false, message: 'Relationship not found or unauthorized' });
      }
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });
};

export const socialGraphRoutes = fp(socialGraphRoutes);