import { FastifyPluginAsync } from 'fastify';
import fp from 'fastify-plugin';
import Joi from 'joi';
import { StoryRepository } from '../repositories/StoryRepository';
import { Story } from '../models';

const storyRoutes: FastifyPluginAsync = async (fastify) => {
  const storyRepository = new StoryRepository();

  // Create a new story
  fastify.post('/', {
    schema: {
      description: 'Create a new story',
      tags: ['Stories'],
      body: Joi.object({
        userId: Joi.string().required(),
        userPersonaId: Joi.string().required(),
        type: Joi.string().valid('image', 'video', 'text', 'mixed').required(),
        content: Joi.string().required(),
        mediaUrls: Joi.array().items(Joi.string()).default([]),
        caption: Joi.string().optional(),
        privacy: Joi.string().valid('public', 'friends', 'persona_only', 'private').default('public'),
        allowReplies: Joi.boolean().default(true),
        allowSharing: Joi.boolean().default(true),
        expiryHours: Joi.number().default(24) // Default to 24 hours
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
                userId: { type: 'string' },
                userPersonaId: { type: 'string' },
                type: { type: 'string' },
                content: { type: 'string' },
                mediaUrls: { type: 'array', items: { type: 'string' } },
                caption: { type: 'string' },
                viewCount: { type: 'number' },
                expiry: { type: 'string', format: 'date-time' },
                privacy: { type: 'string' },
                allowReplies: { type: 'boolean' },
                allowSharing: { type: 'boolean' },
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
      const { userId, userPersonaId, type, content, mediaUrls = [], caption, privacy = 'public', allowReplies = true, allowSharing = true, expiryHours = 24 } = req.body as any;
      
      // Validate user has permission to create story for this persona
      // In a real implementation, you would verify this through authentication
      
      const storyData = {
        id: require('uuid').v4(),
        userId,
        userPersonaId,
        type,
        content,
        mediaUrls,
        caption,
        privacy,
        allowReplies,
        allowSharing,
        expiry: new Date(Date.now() + expiryHours * 60 * 60 * 1000) // Convert hours to milliseconds
      };
      
      const story = await storyRepository.createStory(storyData);
      
      res.status(201).send({ success: true, data: story });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get a specific story by ID
  fastify.get('/:id', {
    schema: {
      description: 'Get a story by ID',
      tags: ['Stories'],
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
                userId: { type: 'string' },
                userPersonaId: { type: 'string' },
                type: { type: 'string' },
                content: { type: 'string' },
                mediaUrls: { type: 'array', items: { type: 'string' } },
                caption: { type: 'string' },
                viewCount: { type: 'number' },
                expiry: { type: 'string', format: 'date-time' },
                privacy: { type: 'string' },
                allowReplies: { type: 'boolean' },
                allowSharing: { type: 'boolean' },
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
      
      const story = await storyRepository.getStoryById(id);
      
      if (!story) {
        res.status(404).send({ success: false, message: 'Story not found' });
        return;
      }
      
      // Record the view
      await storyRepository.recordStoryView(id, req.headers.userId as string || 'anonymous');
      
      res.status(200).send({ success: true, data: story });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get stories by user ID
  fastify.get('/user/:userId', {
    schema: {
      description: 'Get stories by user ID',
      tags: ['Stories'],
      params: Joi.object({
        userId: Joi.string().required()
      }),
      querystring: Joi.object({
        personaId: Joi.string().optional()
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
                  userId: { type: 'string' },
                  userPersonaId: { type: 'string' },
                  type: { type: 'string' },
                  content: { type: 'string' },
                  mediaUrls: { type: 'array', items: { type: 'string' } },
                  caption: { type: 'string' },
                  viewCount: { type: 'number' },
                  expiry: { type: 'string', format: 'date-time' },
                  privacy: { type: 'string' },
                  allowReplies: { type: 'boolean' },
                  allowSharing: { type: 'boolean' },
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
      const { userId } = req.params as { userId: string };
      const { personaId } = req.query as { personaId?: string };
      
      const stories = await storyRepository.getStoriesByUserId(userId, personaId);
      
      res.status(200).send({ success: true, data: stories });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get stories for current user's feed
  fastify.get('/feed', {
    schema: {
      description: 'Get stories for current user',
      tags: ['Stories'],
      querystring: Joi.object({
        personaId: Joi.string().optional()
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
                  userId: { type: 'string' },
                  userPersonaId: { type: 'string' },
                  type: { type: 'string' },
                  content: { type: 'string' },
                  mediaUrls: { type: 'array', items: { type: 'string' } },
                  caption: { type: 'string' },
                  viewCount: { type: 'number' },
                  expiry: { type: 'string', format: 'date-time' },
                  privacy: { type: 'string' },
                  allowReplies: { type: 'boolean' },
                  allowSharing: { type: 'boolean' },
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
      // In a real implementation, userId would come from the authenticated user
      const userId = req.headers.userId as string || 'anonymous';
      const { personaId } = req.query as { personaId?: string };
      
      const stories = await storyRepository.getStoriesForUser(userId, personaId);
      
      res.status(200).send({ success: true, data: stories });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Add reaction to a story
  fastify.post('/:id/reactions', {
    schema: {
      description: 'Add reaction to a story',
      tags: ['Stories'],
      params: Joi.object({
        id: Joi.string().required()
      }),
      body: Joi.object({
        userId: Joi.string().required(),
        reactionType: Joi.string().valid('like', 'love', 'haha', 'wow', 'sad', 'angry', 'supportive').required()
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
                storyId: { type: 'string' },
                userId: { type: 'string' },
                reactionType: { type: 'string' },
                createdAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      }
    }
  }, async (req, res) => {
    try {
      const { id } = req.params as { id: string };
      const { userId, reactionType } = req.body as any;
      
      const reaction = await storyRepository.addStoryReaction(id, userId, reactionType);
      
      res.status(200).send({ success: true, data: reaction });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Add reply to a story
  fastify.post('/:id/replies', {
    schema: {
      description: 'Add reply to a story',
      tags: ['Stories'],
      params: Joi.object({
        id: Joi.string().required()
      }),
      body: Joi.object({
        userId: Joi.string().required(),
        reply: Joi.string().required()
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
                storyId: { type: 'string' },
                userId: { type: 'string' },
                reply: { type: 'string' },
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
      const { userId, reply } = req.body as any;
      
      const replyObj = await storyRepository.addStoryReply(id, userId, reply);
      
      res.status(200).send({ success: true, data: replyObj });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get replies for a story
  fastify.get('/:id/replies', {
    schema: {
      description: 'Get replies for a story',
      tags: ['Stories'],
      params: Joi.object({
        id: Joi.string().required()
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
                  storyId: { type: 'string' },
                  userId: { type: 'string' },
                  reply: { type: 'string' },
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
      const { id } = req.params as { id: string };
      
      const replies = await storyRepository.getStoryReplies(id);
      
      res.status(200).send({ success: true, data: replies });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Delete a story
  fastify.delete('/:id', {
    schema: {
      description: 'Delete a story',
      tags: ['Stories'],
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
      
      const deleted = await storyRepository.deleteStory(id, userId);
      
      if (deleted) {
        res.status(200).send({ success: true, message: 'Story deleted successfully' });
      } else {
        res.status(404).send({ success: false, message: 'Story not found or unauthorized' });
      }
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });
};

export const storyRoutes = fp(storyRoutes);