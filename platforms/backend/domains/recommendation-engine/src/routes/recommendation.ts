import { FastifyPluginAsync } from 'fastify';
import fp from 'fastify-plugin';
import Joi from 'joi';
import { RecommendationRepository } from '../repositories/RecommendationRepository';
import { Recommendation, UserInteraction } from '../models';

const recommendationRoutes: FastifyPluginAsync = async (fastify) => {
  const recommendationRepository = new RecommendationRepository();

  // Get personalized recommendations for a user
  fastify.get('/users/:userId', {
    schema: {
      description: 'Get personalized recommendations for a user',
      tags: ['Recommendations'],
      params: Joi.object({
        userId: Joi.string().required()
      }),
      querystring: Joi.object({
        limit: Joi.number().default(10).max(50),
        itemType: Joi.string().valid('content', 'user', 'product', 'event', 'group', 'hashtag').optional(),
        excludeInteracted: Joi.boolean().default(true) // Exclude items user has already interacted with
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
                  itemId: { type: 'string' },
                  itemType: { type: 'string' },
                  title: { type: 'string' },
                  description: { type: 'string' },
                  mediaUrl: { type: 'string' },
                  score: { type: 'number' },
                  reason: { type: 'string' },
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
      const { limit = 10, itemType, excludeInteracted = true } = req.query as { limit?: number, itemType?: string, excludeInteracted?: boolean };
      
      // Get user's interaction history to exclude already interacted items if requested
      let excludedItemIds: string[] = [];
      if (excludeInteracted) {
        const interactions = await recommendationRepository.getUserInteractions(userId);
        excludedItemIds = [...new Set(interactions.map(i => i.itemId))];
      }
      
      // Get recommendations from repository
      // In a real implementation, this would use ML algorithms to generate recommendations
      // For now, we'll return mock recommendations
      let recommendations = await recommendationRepository.getRecommendationsByUserId(userId, limit);
      
      // Filter out already interacted items if requested
      if (excludeInteracted && excludedItemIds.length > 0) {
        recommendations = recommendations.filter(rec => !excludedItemIds.includes(rec.itemId));
      }
      
      // Filter by item type if specified
      if (itemType) {
        recommendations = recommendations.filter(rec => rec.itemType === itemType);
      }
      
      res.status(200).send({ success: true, data: recommendations });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get a specific recommendation
  fastify.get('/:id', {
    schema: {
      description: 'Get a specific recommendation',
      tags: ['Recommendations'],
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
                itemId: { type: 'string' },
                itemType: { type: 'string' },
                title: { type: 'string' },
                description: { type: 'string' },
                mediaUrl: { type: 'string' },
                score: { type: 'number' },
                reason: { type: 'string' },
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
      
      const recommendation = await recommendationRepository.getRecommendationById(id);
      
      if (!recommendation) {
        res.status(404).send({ success: false, message: 'Recommendation not found' });
        return;
      }
      
      res.status(200).send({ success: true, data: recommendation });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Record user interaction (for improving recommendations)
  fastify.post('/interactions', {
    schema: {
      description: 'Record user interaction for recommendation improvement',
      tags: ['Recommendations'],
      body: Joi.object({
        userId: Joi.string().required(),
        itemId: Joi.string().required(),
        itemType: Joi.string().valid('content', 'user', 'product', 'event', 'group', 'hashtag').required(),
        interactionType: Joi.string().valid('view', 'like', 'comment', 'share', 'save', 'follow', 'purchase').required(),
        metadata: Joi.object().pattern(Joi.string(), Joi.any()).default({})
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
                itemId: { type: 'string' },
                itemType: { type: 'string' },
                interactionType: { type: 'string' },
                timestamp: { type: 'string', format: 'date-time' },
                metadata: { type: 'object', additionalProperties: true }
              }
            }
          }
        }
      }
    }
  }, async (req, res) => {
    try {
      const { userId, itemId, itemType, interactionType, metadata = {} } = req.body as any;
      
      const interaction: UserInteraction = {
        id: require('uuid').v4(),
        userId,
        itemId,
        itemType,
        interactionType,
        timestamp: new Date(),
        metadata
      };
      
      const savedInteraction = await recommendationRepository.recordUserInteraction(interaction);
      
      res.status(201).send({ success: true, data: savedInteraction });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get user's interaction history
  fastify.get('/interactions/:userId', {
    schema: {
      description: 'Get user interaction history',
      tags: ['Recommendations'],
      params: Joi.object({
        userId: Joi.string().required()
      }),
      querystring: Joi.object({
        interactionType: Joi.string().valid('view', 'like', 'comment', 'share', 'save', 'follow', 'purchase').optional(),
        limit: Joi.number().default(50).max(200)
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
                  itemId: { type: 'string' },
                  itemType: { type: 'string' },
                  interactionType: { type: 'string' },
                  timestamp: { type: 'string', format: 'date-time' },
                  metadata: { type: 'object', additionalProperties: true }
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
      const { interactionType, limit = 50 } = req.query as { interactionType?: string, limit?: number };
      
      const interactions = await recommendationRepository.getUserInteractions(userId, interactionType, limit);
      
      res.status(200).send({ success: true, data: interactions });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get user preferences
  fastify.get('/preferences/:userId', {
    schema: {
      description: 'Get user preferences',
      tags: ['Recommendations'],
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
                  userId: { type: 'string' },
                  category: { type: 'string' },
                  preferenceScore: { type: 'number' },
                  lastUpdated: { type: 'string', format: 'date-time' }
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
      
      const preferences = await recommendationRepository.getUserPreferences(userId);
      
      res.status(200).send({ success: true, data: preferences });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Update user preference
  fastify.put('/preferences/:userId', {
    schema: {
      description: 'Update user preference',
      tags: ['Recommendations'],
      params: Joi.object({
        userId: Joi.string().required()
      }),
      body: Joi.object({
        category: Joi.string().required(),
        preferenceScore: Joi.number().min(0).max(1).required()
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
                category: { type: 'string' },
                preferenceScore: { type: 'number' },
                lastUpdated: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      }
    }
  }, async (req, res) => {
    try {
      const { userId } = req.params as { userId: string };
      const { category, preferenceScore } = req.body as any;
      
      const preference = await recommendationRepository.updateUserPreference({
        userId,
        category,
        preferenceScore
      });
      
      res.status(200).send({ success: true, data: preference });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

};

export const recommendationRoutes = fp(recommendationRoutes);