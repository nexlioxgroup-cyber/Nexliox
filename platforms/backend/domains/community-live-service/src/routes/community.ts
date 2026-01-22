import { FastifyInstance } from 'fastify';
import fp from 'fastify-plugin';
import Joi from 'joi';
import { CommunityRepository } from '../repositories/CommunityRepository';
import { logger } from '../utils/logger';

// Initialize repositories
const communityRepository = new CommunityRepository();

// Define route plugin
export const communityRoutes = fp(async (fastify: FastifyInstance<any, any, any, any, any, any, any, any>) => {
  // Create community
  fastify.post('/communities', {
    schema: {
      description: 'Create a new community',
      tags: ['Community'],
      body: Joi.object({
        name: Joi.string().required().max(100),
        description: Joi.string().optional().max(500),
        type: Joi.string().valid('public', 'private', 'restricted').required(),
        visibility: Joi.string().valid('public', 'private', 'friends_only').default('public'),
        maxMembers: Joi.number().integer().min(10).max(100000).default(1000),
        category: Joi.string().required(),
        tags: Joi.array().items(Joi.string()).default([]),
        coverImage: Joi.string().uri().optional(),
        profileImage: Joi.string().uri().optional(),
        isVerified: Joi.boolean().default(false),
        isActive: Joi.boolean().default(true)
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
                name: { type: 'string' },
                description: { type: 'string' },
                ownerId: { type: 'string' },
                type: { type: 'string', enum: ['public', 'private', 'restricted'] },
                visibility: { type: 'string', enum: ['public', 'private', 'friends_only'] },
                memberCount: { type: 'number' },
                maxMembers: { type: 'number' },
                category: { type: 'string' },
                tags: { type: 'array', items: { type: 'string' } },
                coverImage: { type: 'string' },
                profileImage: { type: 'string' },
                isVerified: { type: 'boolean' },
                isActive: { type: 'boolean' },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
                deletedAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      }
    }
  }, async (req: any, res: any) => {
    try {
      const communityData = req.body as any;
      communityData.ownerId = req.user?.id; // Assuming user is authenticated
      
      const community = await communityRepository.createCommunity(communityData);
      res.status(201).send({ success: true, data: community });
    } catch (error) {
      logger.error('Error creating community:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get community by ID
  fastify.get('/communities/:communityId', {
    schema: {
      description: 'Get community by ID',
      tags: ['Community'],
      params: Joi.object({
        communityId: Joi.string().required()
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
                name: { type: 'string' },
                description: { type: 'string' },
                ownerId: { type: 'string' },
                type: { type: 'string', enum: ['public', 'private', 'restricted'] },
                visibility: { type: 'string', enum: ['public', 'private', 'friends_only'] },
                memberCount: { type: 'number' },
                maxMembers: { type: 'number' },
                category: { type: 'string' },
                tags: { type: 'array', items: { type: 'string' } },
                coverImage: { type: 'string' },
                profileImage: { type: 'string' },
                isVerified: { type: 'boolean' },
                isActive: { type: 'boolean' },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
                deletedAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      }
    }
  }, async (req: any, res: any) => {
    try {
      const { communityId } = req.params as { communityId: string };
      
      const community = await communityRepository.getCommunityById(communityId);
      
      if (!community) {
        res.status(404).send({ success: false, message: 'Community not found' });
        return;
      }
      
      res.status(200).send({ success: true, data: community });
    } catch (error) {
      logger.error('Error getting community:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get communities by owner
  fastify.get('/communities/owner/:ownerId', {
    schema: {
      description: 'Get communities by owner',
      tags: ['Community'],
      params: Joi.object({
        ownerId: Joi.string().required()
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
                  name: { type: 'string' },
                  description: { type: 'string' },
                  ownerId: { type: 'string' },
                  type: { type: 'string', enum: ['public', 'private', 'restricted'] },
                  visibility: { type: 'string', enum: ['public', 'private', 'friends_only'] },
                  memberCount: { type: 'number' },
                  maxMembers: { type: 'number' },
                  category: { type: 'string' },
                  tags: { type: 'array', items: { type: 'string' } },
                  coverImage: { type: 'string' },
                  profileImage: { type: 'string' },
                  isVerified: { type: 'boolean' },
                  isActive: { type: 'boolean' },
                  createdAt: { type: 'string', format: 'date-time' },
                  updatedAt: { type: 'string', format: 'date-time' },
                  deletedAt: { type: 'string', format: 'date-time' }
                }
              }
            }
          }
        }
      }
    }
  }, async (req: any, res: any) => {
    try {
      const { ownerId } = req.params as { ownerId: string };
      
      const communities = await communityRepository.getCommunitiesByOwner(ownerId);
      res.status(200).send({ success: true, data: communities });
    } catch (error) {
      logger.error('Error getting communities by owner:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Discovery radius endpoints
  fastify.get('/users/:userId/discovery-radius', {
    schema: {
      description: 'Get discovery radius for a user (meters)',
      tags: ['Discovery'],
      params: Joi.object({ userId: Joi.string().required() }),
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            radiusMeters: { type: 'number' }
          }
        }
      }
    }
  }, async (req: any, res: any) => {
    try {
      const { userId } = req.params as { userId: string };
      const radius = await communityRepository.getUserDiscoveryRadius(userId);
      if (radius === null) {
        res.status(200).send({ success: true, radiusMeters: 1000 });
      } else {
        res.status(200).send({ success: true, radiusMeters: radius });
      }
    } catch (error) {
      logger.error('Error getting discovery radius:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  fastify.put('/users/:userId/discovery-radius', {
    schema: {
      description: 'Set discovery radius for a user (meters). Must be integer between 500 and 5000',
      tags: ['Discovery'],
      params: Joi.object({ userId: Joi.string().required() }),
      body: Joi.object({ radiusMeters: Joi.number().integer().min(500).max(5000).required() }),
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            radiusMeters: { type: 'number' }
          }
        }
      }
    }
  }, async (req: any, res: any) => {
    try {
      const { userId } = req.params as { userId: string };
      const { radiusMeters } = req.body as { radiusMeters: number };

      if (!Number.isInteger(radiusMeters) || radiusMeters < 500 || radiusMeters > 5000) {
        res.status(400).send({ success: false, message: 'radiusMeters must be an integer between 500 and 5000' });
        return;
      }

      const saved = await communityRepository.setUserDiscoveryRadius(userId, radiusMeters);
      res.status(200).send({ success: true, radiusMeters: saved });
    } catch (error) {
      logger.error('Error setting discovery radius:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Update community
  fastify.put('/communities/:communityId', {
    schema: {
      description: 'Update a community',
      tags: ['Community'],
      params: Joi.object({
        communityId: Joi.string().required()
      }),
      body: Joi.object({
        name: Joi.string().optional().max(100),
        description: Joi.string().optional().max(500),
        type: Joi.string().valid('public', 'private', 'restricted').optional(),
        visibility: Joi.string().valid('public', 'private', 'friends_only').optional(),
        maxMembers: Joi.number().integer().min(10).max(100000).optional(),
        category: Joi.string().optional(),
        tags: Joi.array().items(Joi.string()).optional(),
        coverImage: Joi.string().uri().optional(),
        profileImage: Joi.string().uri().optional(),
        isVerified: Joi.boolean().optional(),
        isActive: Joi.boolean().optional()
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
                name: { type: 'string' },
                description: { type: 'string' },
                ownerId: { type: 'string' },
                type: { type: 'string', enum: ['public', 'private', 'restricted'] },
                visibility: { type: 'string', enum: ['public', 'private', 'friends_only'] },
                memberCount: { type: 'number' },
                maxMembers: { type: 'number' },
                category: { type: 'string' },
                tags: { type: 'array', items: { type: 'string' } },
                coverImage: { type: 'string' },
                profileImage: { type: 'string' },
                isVerified: { type: 'boolean' },
                isActive: { type: 'boolean' },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
                deletedAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      }
    }
  }, async (req: any, res: any) => {
    try {
      const { communityId } = req.params as { communityId: string };
      const communityData = req.body as any;
      
      const community = await communityRepository.updateCommunity(communityId, communityData);
      
      if (!community) {
        res.status(404).send({ success: false, message: 'Community not found' });
        return;
      }
      
      res.status(200).send({ success: true, data: community });
    } catch (error) {
      logger.error('Error updating community:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Delete community
  fastify.delete('/communities/:communityId', {
    schema: {
      description: 'Delete a community',
      tags: ['Community'],
      params: Joi.object({
        communityId: Joi.string().required()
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
  }, async (req: any, res: any) => {
    try {
      const { communityId } = req.params as { communityId: string };
      
      const deleted = await communityRepository.deleteCommunity(communityId);
      
      if (!deleted) {
        res.status(404).send({ success: false, message: 'Community not found' });
        return;
      }
      
      res.status(200).send({ success: true, message: 'Community deleted successfully' });
    } catch (error) {
      logger.error('Error deleting community:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Add community member
  fastify.post('/communities/:communityId/members', {
    schema: {
      description: 'Add a member to a community',
      tags: ['Community'],
      params: Joi.object({
        communityId: Joi.string().required()
      }),
      body: Joi.object({
        userId: Joi.string().required(),
        role: Joi.string().valid('admin', 'moderator', 'member', 'guest').default('member')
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
                communityId: { type: 'string' },
                userId: { type: 'string' },
                role: { type: 'string', enum: ['admin', 'moderator', 'member', 'guest'] },
                joinedAt: { type: 'string', format: 'date-time' },
                isBanned: { type: 'boolean' },
                isMuted: { type: 'boolean' },
                muteUntil: { type: 'string', format: 'date-time' },
                isVerified: { type: 'boolean' },
                permissions: { type: 'array', items: { type: 'string' } },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      }
    }
  }, async (req: any, res: any) => {
    try {
      const { communityId } = req.params as { communityId: string };
      const { userId, role = 'member' } = req.body as any;
      
      const memberData = {
        communityId,
        userId,
        role: role as 'admin' | 'moderator' | 'member' | 'guest',
        joinedAt: new Date(),
        isBanned: false,
        isMuted: false,
        isVerified: false,
        permissions: []
      };
      
      const member = await communityRepository.addCommunityMember(memberData);
      res.status(201).send({ success: true, data: member });
    } catch (error) {
      logger.error('Error adding community member:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get community members
  fastify.get('/communities/:communityId/members', {
    schema: {
      description: 'Get all members of a community',
      tags: ['Community'],
      params: Joi.object({
        communityId: Joi.string().required()
      }),
      query: Joi.object({
        limit: Joi.number().integer().min(1).max(100).default(50),
        offset: Joi.number().integer().min(0).default(0)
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
                  communityId: { type: 'string' },
                  userId: { type: 'string' },
                  role: { type: 'string', enum: ['admin', 'moderator', 'member', 'guest'] },
                  joinedAt: { type: 'string', format: 'date-time' },
                  isBanned: { type: 'boolean' },
                  isMuted: { type: 'boolean' },
                  muteUntil: { type: 'string', format: 'date-time' },
                  isVerified: { type: 'boolean' },
                  permissions: { type: 'array', items: { type: 'string' } },
                  createdAt: { type: 'string', format: 'date-time' },
                  updatedAt: { type: 'string', format: 'date-time' }
                }
              }
            }
          }
        }
      }
    }
  }, async (req: any, res: any) => {
    try {
      const { communityId } = req.params as { communityId: string };
      const { limit = 50, offset = 0 } = req.query as { limit?: number; offset?: number };
      
      const members = await communityRepository.getCommunityMembers(communityId, limit, offset);
      res.status(200).send({ success: true, data: members });
    } catch (error) {
      logger.error('Error getting community members:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get community member
  fastify.get('/communities/:communityId/members/:userId', {
    schema: {
      description: 'Get a specific member of a community',
      tags: ['Community'],
      params: Joi.object({
        communityId: Joi.string().required(),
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
                communityId: { type: 'string' },
                userId: { type: 'string' },
                role: { type: 'string', enum: ['admin', 'moderator', 'member', 'guest'] },
                joinedAt: { type: 'string', format: 'date-time' },
                isBanned: { type: 'boolean' },
                isMuted: { type: 'boolean' },
                muteUntil: { type: 'string', format: 'date-time' },
                isVerified: { type: 'boolean' },
                permissions: { type: 'array', items: { type: 'string' } },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      }
    }
  }, async (req: any, res: any) => {
    try {
      const { communityId, userId } = req.params as { communityId: string; userId: string };
      
      const member = await communityRepository.getCommunityMember(communityId, userId);
      
      if (!member) {
        res.status(404).send({ success: false, message: 'Member not found in community' });
        return;
      }
      
      res.status(200).send({ success: true, data: member });
    } catch (error) {
      logger.error('Error getting community member:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Remove community member
  fastify.delete('/communities/:communityId/members/:userId', {
    schema: {
      description: 'Remove a member from a community',
      tags: ['Community'],
      params: Joi.object({
        communityId: Joi.string().required(),
        userId: Joi.string().required()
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
  }, async (req: any, res: any) => {
    try {
      const { communityId, userId } = req.params as { communityId: string; userId: string };
      
      const removed = await communityRepository.removeCommunityMember(communityId, userId);
      
      if (!removed) {
        res.status(404).send({ success: false, message: 'Member not found in community' });
        return;
      }
      
      res.status(200).send({ success: true, message: 'Member removed successfully' });
    } catch (error) {
      logger.error('Error removing community member:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Create live stream
  fastify.post('/live-streams', {
    schema: {
      description: 'Create a new live stream',
      tags: ['Live Stream'],
      body: Joi.object({
        title: Joi.string().required().max(200),
        description: Joi.string().optional().max(1000),
        communityId: Joi.string().optional(),
        startTime: Joi.date().default(new Date()),
        status: Joi.string().valid('scheduled', 'live', 'ended', 'cancelled').default('scheduled'),
        maxViewers: Joi.number().integer().min(1).max(100000).default(1000),
        category: Joi.string().required(),
        tags: Joi.array().items(Joi.string()).default([]),
        thumbnail: Joi.string().uri().optional(),
        isRecording: Joi.boolean().default(false),
        chatEnabled: Joi.boolean().default(true),
        privacyLevel: Joi.string().valid('public', 'community_only', 'followers_only', 'private').default('public')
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
                title: { type: 'string' },
                description: { type: 'string' },
                streamerId: { type: 'string' },
                communityId: { type: 'string' },
                startTime: { type: 'string', format: 'date-time' },
                endTime: { type: 'string', format: 'date-time' },
                status: { type: 'string', enum: ['scheduled', 'live', 'ended', 'cancelled'] },
                viewersCount: { type: 'number' },
                maxViewers: { type: 'number' },
                streamKey: { type: 'string' },
                streamUrl: { type: 'string' },
                thumbnail: { type: 'string' },
                isRecording: { type: 'boolean' },
                isArchived: { type: 'boolean' },
                category: { type: 'string' },
                tags: { type: 'array', items: { type: 'string' } },
                viewerMuted: { type: 'boolean' },
                chatEnabled: { type: 'boolean' },
                privacyLevel: { type: 'string', enum: ['public', 'community_only', 'followers_only', 'private'] },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
                deletedAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      }
    }
  }, async (req: any, res: any) => {
    try {
      const streamData = req.body as any;
      streamData.streamerId = req.user?.id; // Assuming user is authenticated
      streamData.streamKey = `stream_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`; // Generate stream key
      streamData.streamUrl = `rtmp://localhost/live/${streamData.streamKey}`; // Example stream URL
      
      const stream = await communityRepository.createLiveStream(streamData);
      res.status(201).send({ success: true, data: stream });
    } catch (error) {
      logger.error('Error creating live stream:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get live stream by ID
  fastify.get('/live-streams/:streamId', {
    schema: {
      description: 'Get live stream by ID',
      tags: ['Live Stream'],
      params: Joi.object({
        streamId: Joi.string().required()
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
                title: { type: 'string' },
                description: { type: 'string' },
                streamerId: { type: 'string' },
                communityId: { type: 'string' },
                startTime: { type: 'string', format: 'date-time' },
                endTime: { type: 'string', format: 'date-time' },
                status: { type: 'string', enum: ['scheduled', 'live', 'ended', 'cancelled'] },
                viewersCount: { type: 'number' },
                maxViewers: { type: 'number' },
                streamKey: { type: 'string' },
                streamUrl: { type: 'string' },
                thumbnail: { type: 'string' },
                isRecording: { type: 'boolean' },
                isArchived: { type: 'boolean' },
                category: { type: 'string' },
                tags: { type: 'array', items: { type: 'string' } },
                viewerMuted: { type: 'boolean' },
                chatEnabled: { type: 'boolean' },
                privacyLevel: { type: 'string', enum: ['public', 'community_only', 'followers_only', 'private'] },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
                deletedAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      }
    }
  }, async (req: any, res: any) => {
    try {
      const { streamId } = req.params as { streamId: string };
      
      const stream = await communityRepository.getLiveStreamById(streamId);
      
      if (!stream) {
        res.status(404).send({ success: false, message: 'Live stream not found' });
        return;
      }
      
      res.status(200).send({ success: true, data: stream });
    } catch (error) {
      logger.error('Error getting live stream:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get live streams by streamer
  fastify.get('/live-streams/streamer/:streamerId', {
    schema: {
      description: 'Get all live streams by a streamer',
      tags: ['Live Stream'],
      params: Joi.object({
        streamerId: Joi.string().required()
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
                  title: { type: 'string' },
                  description: { type: 'string' },
                  streamerId: { type: 'string' },
                  communityId: { type: 'string' },
                  startTime: { type: 'string', format: 'date-time' },
                  endTime: { type: 'string', format: 'date-time' },
                  status: { type: 'string', enum: ['scheduled', 'live', 'ended', 'cancelled'] },
                  viewersCount: { type: 'number' },
                  maxViewers: { type: 'number' },
                  streamKey: { type: 'string' },
                  streamUrl: { type: 'string' },
                  thumbnail: { type: 'string' },
                  isRecording: { type: 'boolean' },
                  isArchived: { type: 'boolean' },
                  category: { type: 'string' },
                  tags: { type: 'array', items: { type: 'string' } },
                  viewerMuted: { type: 'boolean' },
                  chatEnabled: { type: 'boolean' },
                  privacyLevel: { type: 'string', enum: ['public', 'community_only', 'followers_only', 'private'] },
                  createdAt: { type: 'string', format: 'date-time' },
                  updatedAt: { type: 'string', format: 'date-time' },
                  deletedAt: { type: 'string', format: 'date-time' }
                }
              }
            }
          }
        }
      }
    }
  }, async (req: any, res: any) => {
    try {
      const { streamerId } = req.params as { streamerId: string };
      
      const streams = await communityRepository.getLiveStreamsByStreamer(streamerId);
      res.status(200).send({ success: true, data: streams });
    } catch (error) {
      logger.error('Error getting live streams by streamer:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get live streams by community
  fastify.get('/live-streams/community/:communityId', {
    schema: {
      description: 'Get all live streams in a community',
      tags: ['Live Stream'],
      params: Joi.object({
        communityId: Joi.string().required()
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
                  title: { type: 'string' },
                  description: { type: 'string' },
                  streamerId: { type: 'string' },
                  communityId: { type: 'string' },
                  startTime: { type: 'string', format: 'date-time' },
                  endTime: { type: 'string', format: 'date-time' },
                  status: { type: 'string', enum: ['scheduled', 'live', 'ended', 'cancelled'] },
                  viewersCount: { type: 'number' },
                  maxViewers: { type: 'number' },
                  streamKey: { type: 'string' },
                  streamUrl: { type: 'string' },
                  thumbnail: { type: 'string' },
                  isRecording: { type: 'boolean' },
                  isArchived: { type: 'boolean' },
                  category: { type: 'string' },
                  tags: { type: 'array', items: { type: 'string' } },
                  viewerMuted: { type: 'boolean' },
                  chatEnabled: { type: 'boolean' },
                  privacyLevel: { type: 'string', enum: ['public', 'community_only', 'followers_only', 'private'] },
                  createdAt: { type: 'string', format: 'date-time' },
                  updatedAt: { type: 'string', format: 'date-time' },
                  deletedAt: { type: 'string', format: 'date-time' }
                }
              }
            }
          }
        }
      }
    }
  }, async (req: any, res: any) => {
    try {
      const { communityId } = req.params as { communityId: string };
      
      const streams = await communityRepository.getLiveStreamsByCommunity(communityId);
      res.status(200).send({ success: true, data: streams });
    } catch (error) {
      logger.error('Error getting live streams by community:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Create community event
  fastify.post('/communities/:communityId/events', {
    schema: {
      description: 'Create a new community event',
      tags: ['Community Event'],
      params: Joi.object({
        communityId: Joi.string().required()
      }),
      body: Joi.object({
        title: Joi.string().required().max(200),
        description: Joi.string().optional().max(1000),
        startTime: Joi.date().required(),
        endTime: Joi.date().greater(Joi.ref('startTime')).required(),
        timezone: Joi.string().default('UTC'),
        location: Joi.string().optional(),
        locationType: Joi.string().valid('physical', 'virtual', 'hybrid').default('physical'),
        virtualUrl: Joi.string().uri().optional(),
        maxAttendees: Joi.number().integer().min(1).max(10000).default(100),
        isLive: Joi.boolean().default(false),
        coverImage: Joi.string().uri().optional(),
        tags: Joi.array().items(Joi.string()).default([])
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
                communityId: { type: 'string' },
                title: { type: 'string' },
                description: { type: 'string' },
                startTime: { type: 'string', format: 'date-time' },
                endTime: { type: 'string', format: 'date-time' },
                timezone: { type: 'string' },
                location: { type: 'string' },
                locationType: { type: 'string', enum: ['physical', 'virtual', 'hybrid'] },
                virtualUrl: { type: 'string' },
                maxAttendees: { type: 'number' },
                currentAttendees: { type: 'number' },
                status: { type: 'string', enum: ['draft', 'published', 'cancelled', 'completed'] },
                isLive: { type: 'boolean' },
                liveStreamId: { type: 'string' },
                coverImage: { type: 'string' },
                tags: { type: 'array', items: { type: 'string' } },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
                deletedAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      }
    }
  }, async (req: any, res: any) => {
    try {
      const { communityId } = req.params as { communityId: string };
      const eventData = req.body as any;
      eventData.communityId = communityId;
      eventData.status = 'published'; // Default to published
      
      // Validate start/end time
      if (new Date(eventData.startTime) >= new Date(eventData.endTime)) {
        res.status(400).send({ success: false, message: 'Start time must be before end time' });
        return;
      }
      
      const event = await communityRepository.createCommunityEvent(eventData);
      res.status(201).send({ success: true, data: event });
    } catch (error) {
      logger.error('Error creating community event:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get community event by ID
  fastify.get('/events/:eventId', {
    schema: {
      description: 'Get community event by ID',
      tags: ['Community Event'],
      params: Joi.object({
        eventId: Joi.string().required()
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
                communityId: { type: 'string' },
                title: { type: 'string' },
                description: { type: 'string' },
                startTime: { type: 'string', format: 'date-time' },
                endTime: { type: 'string', format: 'date-time' },
                timezone: { type: 'string' },
                location: { type: 'string' },
                locationType: { type: 'string', enum: ['physical', 'virtual', 'hybrid'] },
                virtualUrl: { type: 'string' },
                maxAttendees: { type: 'number' },
                currentAttendees: { type: 'number' },
                status: { type: 'string', enum: ['draft', 'published', 'cancelled', 'completed'] },
                isLive: { type: 'boolean' },
                liveStreamId: { type: 'string' },
                coverImage: { type: 'string' },
                tags: { type: 'array', items: { type: 'string' } },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
                deletedAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      }
    }
  }, async (req: any, res: any) => {
    try {
      const { eventId } = req.params as { eventId: string };
      
      const event = await communityRepository.getCommunityEventById(eventId);
      
      if (!event) {
        res.status(404).send({ success: false, message: 'Event not found' });
        return;
      }
      
      res.status(200).send({ success: true, data: event });
    } catch (error) {
      logger.error('Error getting community event:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get community events by community
  fastify.get('/communities/:communityId/events', {
    schema: {
      description: 'Get all events in a community',
      tags: ['Community Event'],
      params: Joi.object({
        communityId: Joi.string().required()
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
                  communityId: { type: 'string' },
                  title: { type: 'string' },
                  description: { type: 'string' },
                  startTime: { type: 'string', format: 'date-time' },
                  endTime: { type: 'string', format: 'date-time' },
                  timezone: { type: 'string' },
                  location: { type: 'string' },
                  locationType: { type: 'string', enum: ['physical', 'virtual', 'hybrid'] },
                  virtualUrl: { type: 'string' },
                  maxAttendees: { type: 'number' },
                  currentAttendees: { type: 'number' },
                  status: { type: 'string', enum: ['draft', 'published', 'cancelled', 'completed'] },
                  isLive: { type: 'boolean' },
                  liveStreamId: { type: 'string' },
                  coverImage: { type: 'string' },
                  tags: { type: 'array', items: { type: 'string' } },
                  createdAt: { type: 'string', format: 'date-time' },
                  updatedAt: { type: 'string', format: 'date-time' },
                  deletedAt: { type: 'string', format: 'date-time' }
                }
              }
            }
          }
        }
      }
    }
  }, async (req: any, res: any) => {
    try {
      const { communityId } = req.params as { communityId: string };
      
      const events = await communityRepository.getCommunityEventsByCommunity(communityId);
      res.status(200).send({ success: true, data: events });
    } catch (error) {
      logger.error('Error getting community events:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Create community post
  fastify.post('/communities/:communityId/posts', {
    schema: {
      description: 'Create a new community post',
      tags: ['Community Post'],
      params: Joi.object({
        communityId: Joi.string().required()
      }),
      body: Joi.object({
        title: Joi.string().required().max(200),
        content: Joi.string().required().max(5000),
        contentType: Joi.string().valid('text', 'image', 'video', 'link', 'poll').default('text'),
        status: Joi.string().valid('draft', 'published', 'archived').default('published'),
        visibility: Joi.string().valid('public', 'community_only', 'members_only').default('community_only'),
        tags: Joi.array().items(Joi.string()).default([]),
        attachments: Joi.array().items(Joi.string()).optional()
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
                communityId: { type: 'string' },
                authorId: { type: 'string' },
                title: { type: 'string' },
                content: { type: 'string' },
                contentType: { type: 'string', enum: ['text', 'image', 'video', 'link', 'poll'] },
                status: { type: 'string', enum: ['draft', 'published', 'archived'] },
                visibility: { type: 'string', enum: ['public', 'community_only', 'members_only'] },
                likesCount: { type: 'number' },
                commentsCount: { type: 'number' },
                sharesCount: { type: 'number' },
                isPinned: { type: 'boolean' },
                isFeatured: { type: 'boolean' },
                tags: { type: 'array', items: { type: 'string' } },
                attachments: { type: 'array', items: { type: 'string' } },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
                deletedAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      }
    }
  }, async (req: any, res: any) => {
    try {
      const { communityId } = req.params as { communityId: string };
      const postData = req.body as any;
      postData.communityId = communityId;
      postData.authorId = req.user?.id; // Assuming user is authenticated
      postData.isPinned = false;
      postData.isFeatured = false;
      
      const post = await communityRepository.createCommunityPost(postData);
      res.status(201).send({ success: true, data: post });
    } catch (error) {
      logger.error('Error creating community post:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get community post by ID
  fastify.get('/posts/:postId', {
    schema: {
      description: 'Get community post by ID',
      tags: ['Community Post'],
      params: Joi.object({
        postId: Joi.string().required()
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
                communityId: { type: 'string' },
                authorId: { type: 'string' },
                title: { type: 'string' },
                content: { type: 'string' },
                contentType: { type: 'string', enum: ['text', 'image', 'video', 'link', 'poll'] },
                status: { type: 'string', enum: ['draft', 'published', 'archived'] },
                visibility: { type: 'string', enum: ['public', 'community_only', 'members_only'] },
                likesCount: { type: 'number' },
                commentsCount: { type: 'number' },
                sharesCount: { type: 'number' },
                isPinned: { type: 'boolean' },
                isFeatured: { type: 'boolean' },
                tags: { type: 'array', items: { type: 'string' } },
                attachments: { type: 'array', items: { type: 'string' } },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
                deletedAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      }
    }
  }, async (req: any, res: any) => {
    try {
      const { postId } = req.params as { postId: string };
      
      const post = await communityRepository.getCommunityPostById(postId);
      
      if (!post) {
        res.status(404).send({ success: false, message: 'Post not found' });
        return;
      }
      
      res.status(200).send({ success: true, data: post });
    } catch (error) {
      logger.error('Error getting community post:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get community posts by community
  fastify.get('/communities/:communityId/posts', {
    schema: {
      description: 'Get all posts in a community',
      tags: ['Community Post'],
      params: Joi.object({
        communityId: Joi.string().required()
      }),
      query: Joi.object({
        limit: Joi.number().integer().min(1).max(50).default(20),
        offset: Joi.number().integer().min(0).default(0)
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
                  communityId: { type: 'string' },
                  authorId: { type: 'string' },
                  title: { type: 'string' },
                  content: { type: 'string' },
                  contentType: { type: 'string', enum: ['text', 'image', 'video', 'link', 'poll'] },
                  status: { type: 'string', enum: ['draft', 'published', 'archived'] },
                  visibility: { type: 'string', enum: ['public', 'community_only', 'members_only'] },
                  likesCount: { type: 'number' },
                  commentsCount: { type: 'number' },
                  sharesCount: { type: 'number' },
                  isPinned: { type: 'boolean' },
                  isFeatured: { type: 'boolean' },
                  tags: { type: 'array', items: { type: 'string' } },
                  attachments: { type: 'array', items: { type: 'string' } },
                  createdAt: { type: 'string', format: 'date-time' },
                  updatedAt: { type: 'string', format: 'date-time' },
                  deletedAt: { type: 'string', format: 'date-time' }
                }
              }
            }
          }
        }
      }
    }
  }, async (req: any, res: any) => {
    try {
      const { communityId } = req.params as { communityId: string };
      const { limit = 20, offset = 0 } = req.query as { limit?: number; offset?: number };
      
      const posts = await communityRepository.getCommunityPostsByCommunity(communityId, limit, offset);
      res.status(200).send({ success: true, data: posts });
    } catch (error) {
      logger.error('Error getting community posts:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });
});