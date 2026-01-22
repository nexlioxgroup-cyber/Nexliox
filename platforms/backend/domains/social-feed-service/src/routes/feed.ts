import { FastifyPluginAsync } from 'fastify';
import * as jwt from 'jsonwebtoken';
import { FeedItemRepository } from '../repositories/FeedItemRepository';
import { FeedConfigurationRepository } from '../repositories/FeedConfigurationRepository';
import { config } from '../config';
import { logger } from '../utils/logger';
import { MoodInferenceService, MoodType } from '../application/services/MoodInferenceService';

// Define a type for JWT payload
interface JwtPayload {
  accountId: string;
  personaId: string;
  type?: string;
}

const feedRoutes: FastifyPluginAsync = async (fastify) => {
  const feedItemRepo = new FeedItemRepository();
  const feedConfigRepo = new FeedConfigurationRepository();
  // Note: In a real implementation, these services would be properly injected
  // For now, we're using placeholder initialization

  // Authentication middleware
  const authenticate = async (req: any, res: any) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).send({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authorization header missing or invalid'
        }
      });
      return;
    }

    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, config.JWT_SECRET) as JwtPayload;
      (req as any).user = decoded;
    } catch (error) {
      res.status(401).send({
        error: {
          code: 'INVALID_TOKEN',
          message: 'Invalid or expired token'
        }
      });
      return;
    }
  };

  // Get user's feed
  fastify.get('/', async (req, res) => {
    await authenticate(req, res);
    if (res.sent) return; // If authentication failed, return early

    try {
      const decoded = (req as any).user as JwtPayload;
      const { limit = config.FEED_PAGE_SIZE, offset = 0, mood, feedType } = req.query as {
        limit?: number;
        offset?: number;
        mood?: string;
        feedType?: string;
      };

      // Get user's feed configuration to determine feed type and preferences
      let feedConfig = await feedConfigRepo.findFeedConfigurationByUserIdAndPersonaId(decoded.accountId, decoded.personaId);

      if (!feedConfig) {
        // Create default feed configuration if it doesn't exist
        feedConfig = await feedConfigRepo.createFeedConfiguration({
          userId: decoded.accountId,
          personaId: decoded.personaId,
          feedType: 'adaptive',
          moodSettings: {
            bored: { 
              prioritize: ['interactive', 'live_rooms'],
              contentFilters: {
                include: ['interactive', 'challenges', 'games'],
                exclude: ['calming', 'long_form']
              },
              feedBehavior: {
                refreshRate: 5, // 5 seconds
                contentRatio: {
                  interactive: 50,
                  live: 30,
                  creative: 20
                }
              }
            },
            stressed: { 
              prioritize: ['calming', 'supportive'],
              contentFilters: {
                include: ['calming', 'meditation', 'supportive'],
                exclude: ['interactive', 'high_energy']
              },
              feedBehavior: {
                refreshRate: 10, // 10 seconds
                contentRatio: {
                  calming: 50,
                  supportive: 30,
                  lowStimulus: 20
                }
              }
            },
            curious: { 
              prioritize: ['long_form', 'debates'],
              contentFilters: {
                include: ['educational', 'debates', 'learning'],
                exclude: ['calming', 'simple']
              },
              feedBehavior: {
                refreshRate: 7, // 7 seconds
                contentRatio: {
                  longForm: 50,
                  debates: 30,
                  learning: 20
                }
              }
            },
            neutral: {
              contentFilters: {
                include: [],
                exclude: []
              },
              feedBehavior: {
                refreshRate: 8 // 8 seconds
              }
            }
          },
          contentPreferences: {
            exclude: [],
            include: []
          }
        });
      }

      // Apply feed type override if specified in query
      const actualFeedType = feedType || feedConfig.feedType;

      let feedItems;
      if (actualFeedType === 'adaptive' && mood) {
        // For adaptive feed with mood, we would typically have a more complex query
        // This is a simplified implementation
        feedItems = await feedItemRepo.findFeedItemsForUser(decoded.accountId, decoded.personaId, limit, offset);
      } else {
        feedItems = await feedItemRepo.findFeedItemsForUser(decoded.accountId, decoded.personaId, limit, offset);
      }

      // Apply any additional filtering based on content preferences
      if (feedConfig.contentPreferences.exclude && feedConfig.contentPreferences.exclude.length > 0) {
        feedItems = feedItems.filter(item => {
          // In a real implementation, this would check against content tags or categories
          return true; // Simplified for now
        });
      }

      return res.status(200).send({
        data: {
          items: feedItems.map(item => ({
            id: item.id,
            contentId: item.contentId,
            authorId: item.authorId,
            mood: item.mood,
            priority: item.priority,
            visibility: item.visibility,
            createdAt: item.createdAt
          })),
          meta: {
            limit: parseInt(limit as any) || config.FEED_PAGE_SIZE,
            offset: parseInt(offset as any) || 0,
            hasMore: feedItems.length === (parseInt(limit as any) || config.FEED_PAGE_SIZE),
            feedType: actualFeedType
          }
        }
      });
    } catch (error) {
      logger.error('Get feed error', { error });
      return res.status(500).send({
        error: {
          code: 'GET_FEED_ERROR',
          message: 'An error occurred while fetching the feed'
        }
      });
    }
  });

  // Get feed configuration
  fastify.get('/config', async (req, res) => {
    await authenticate(req, res);
    if (res.sent) return; // If authentication failed, return early

    try {
      const decoded = (req as any).user as JwtPayload;

      let feedConfig = await feedConfigRepo.findFeedConfigurationByUserIdAndPersonaId(decoded.accountId, decoded.personaId);

      if (!feedConfig) {
        // Create default feed configuration if it doesn't exist
        feedConfig = await feedConfigRepo.createFeedConfiguration({
          userId: decoded.accountId,
          personaId: decoded.personaId,
          feedType: 'adaptive',
          moodSettings: {
            bored: { 
              prioritize: ['interactive', 'live_rooms'],
              contentFilters: {
                include: ['interactive', 'challenges', 'games'],
                exclude: ['calming', 'long_form']
              },
              feedBehavior: {
                refreshRate: 5, // 5 seconds
                contentRatio: {
                  interactive: 50,
                  live: 30,
                  creative: 20
                }
              }
            },
            stressed: { 
              prioritize: ['calming', 'supportive'],
              contentFilters: {
                include: ['calming', 'meditation', 'supportive'],
                exclude: ['interactive', 'high_energy']
              },
              feedBehavior: {
                refreshRate: 10, // 10 seconds
                contentRatio: {
                  calming: 50,
                  supportive: 30,
                  lowStimulus: 20
                }
              }
            },
            curious: { 
              prioritize: ['long_form', 'debates'],
              contentFilters: {
                include: ['educational', 'debates', 'learning'],
                exclude: ['calming', 'simple']
              },
              feedBehavior: {
                refreshRate: 7, // 7 seconds
                contentRatio: {
                  longForm: 50,
                  debates: 30,
                  learning: 20
                }
              }
            },
            neutral: {
              contentFilters: {
                include: [],
                exclude: []
              },
              feedBehavior: {
                refreshRate: 8 // 8 seconds
              }
            }
          },
          contentPreferences: {
            exclude: [],
            include: []
          }
        });
      }

      return res.status(200).send({
        data: {
          id: feedConfig.id,
          feedType: feedConfig.feedType,
          moodSettings: feedConfig.moodSettings,
          contentPreferences: feedConfig.contentPreferences,
          createdAt: feedConfig.createdAt,
          updatedAt: feedConfig.updatedAt
        }
      });
    } catch (error) {
      logger.error('Get feed configuration error', { error });
      return res.status(500).send({
        error: {
          code: 'GET_FEED_CONFIG_ERROR',
          message: 'An error occurred while fetching feed configuration'
        }
      });
    }
  });

  // Update feed configuration
  fastify.put('/config', async (req, res) => {
    await authenticate(req, res);
    if (res.sent) return; // If authentication failed, return early

    try {
      const decoded = (req as any).user as JwtPayload;
      const updateData = req.body as {
        feedType?: 'adaptive' | 'chronological' | 'custom_priority' | 'zero_algorithm';
        moodSettings?: any;
        contentPreferences?: any;
      };

      let feedConfig = await feedConfigRepo.findFeedConfigurationByUserIdAndPersonaId(decoded.accountId, decoded.personaId);

      if (!feedConfig) {
        // Create feed configuration if it doesn't exist
        feedConfig = await feedConfigRepo.createFeedConfiguration({
          userId: decoded.accountId,
          personaId: decoded.personaId,
          feedType: updateData.feedType || 'adaptive',
          moodSettings: updateData.moodSettings || {
            bored: { 
              prioritize: ['interactive', 'live_rooms'],
              contentFilters: {
                include: ['interactive', 'challenges', 'games'],
                exclude: ['calming', 'long_form']
              },
              feedBehavior: {
                refreshRate: 5, // 5 seconds
                contentRatio: {
                  interactive: 50,
                  live: 30,
                  creative: 20
                }
              }
            },
            stressed: { 
              prioritize: ['calming', 'supportive'],
              contentFilters: {
                include: ['calming', 'meditation', 'supportive'],
                exclude: ['interactive', 'high_energy']
              },
              feedBehavior: {
                refreshRate: 10, // 10 seconds
                contentRatio: {
                  calming: 50,
                  supportive: 30,
                  lowStimulus: 20
                }
              }
            },
            curious: { 
              prioritize: ['long_form', 'debates'],
              contentFilters: {
                include: ['educational', 'debates', 'learning'],
                exclude: ['calming', 'simple']
              },
              feedBehavior: {
                refreshRate: 7, // 7 seconds
                contentRatio: {
                  longForm: 50,
                  debates: 30,
                  learning: 20
                }
              }
            },
            neutral: {
              contentFilters: {
                include: [],
                exclude: []
              },
              feedBehavior: {
                refreshRate: 8 // 8 seconds
              }
            }
          },
          contentPreferences: updateData.contentPreferences || {
            exclude: [],
            include: []
          }
        });
      } else {
        // Update existing feed configuration
        feedConfig = await feedConfigRepo.updateFeedConfiguration(decoded.accountId, decoded.personaId, updateData);
      }

      if (!feedConfig) {
        return res.status(500).send({
          error: {
            code: 'UPDATE_FEED_CONFIG_ERROR',
            message: 'Failed to update feed configuration'
          }
        });
      }

      logger.info('Feed configuration updated', { userId: decoded.accountId, personaId: decoded.personaId });

      return res.status(200).send({
        data: {
          id: feedConfig.id,
          feedType: feedConfig.feedType,
          moodSettings: feedConfig.moodSettings,
          contentPreferences: feedConfig.contentPreferences,
          updatedAt: feedConfig.updatedAt
        }
      });
    } catch (error) {
      logger.error('Update feed configuration error', { error });
      return res.status(500).send({
        error: {
          code: 'UPDATE_FEED_CONFIG_ERROR',
          message: 'An error occurred while updating feed configuration'
        }
      });
    }
  });

  // Get user's own feed items
  fastify.get('/my', async (req, res) => {
    await authenticate(req, res);
    if (res.sent) return; // If authentication failed, return early

    try {
      const decoded = (req as any).user as JwtPayload;
      const { limit = config.FEED_PAGE_SIZE, offset = 0 } = req.query as {
        limit?: number;
        offset?: number;
      };

      const feedItems = await feedItemRepo.findFeedItemsByAuthorId(decoded.accountId, limit, offset);

      return res.status(200).send({
        data: {
          items: feedItems.map(item => ({
            id: item.id,
            contentId: item.contentId,
            authorId: item.authorId,
            mood: item.mood,
            priority: item.priority,
            visibility: item.visibility,
            createdAt: item.createdAt
          })),
          meta: {
            limit: parseInt(limit as any) || config.FEED_PAGE_SIZE,
            offset: parseInt(offset as any) || 0,
            hasMore: feedItems.length === (parseInt(limit as any) || config.FEED_PAGE_SIZE)
          }
        }
      });
    } catch (error) {
      logger.error('Get user feed items error', { error });
      return res.status(500).send({
        error: {
          code: 'GET_USER_FEED_ITEMS_ERROR',
          message: 'An error occurred while fetching user feed items'
        }
      });
    }
  });

  // Get mood-specific feeds
  fastify.get('/mood/bored', async (req, res) => {
    await authenticate(req, res);
    if (res.sent) return; // If authentication failed, return early

    try {
      const decoded = (req as any).user as JwtPayload;
      const { limit = config.FEED_PAGE_SIZE, offset = 0 } = req.query as {
        limit?: number;
        offset?: number;
      };

      // In a real implementation, this would call the service to get a bored-specific feed
      // For now, we'll return a standard feed with some mock logic
      const feedItems = await feedItemRepo.findFeedItemsForUser(decoded.accountId, decoded.personaId, limit, offset);

      return res.status(200).send({
        data: {
          items: feedItems.map(item => ({
            id: item.id,
            contentId: item.contentId,
            authorId: item.authorId,
            mood: 'bored', // FR-MF3: When mood = bored, prioritize interactive content
            priority: item.priority,
            visibility: item.visibility,
            createdAt: item.createdAt
          })),
          meta: {
            limit: parseInt(limit as any) || config.FEED_PAGE_SIZE,
            offset: parseInt(offset as any) || 0,
            hasMore: feedItems.length === (parseInt(limit as any) || config.FEED_PAGE_SIZE)
          }
        }
      });
    } catch (error) {
      logger.error('Get bored feed error', { error });
      return res.status(500).send({
        error: {
          code: 'GET_BORED_FEED_ERROR',
          message: 'An error occurred while fetching bored feed'
        }
      });
    }
  });

  fastify.get('/mood/stressed', async (req, res) => {
    await authenticate(req, res);
    if (res.sent) return; // If authentication failed, return early

    try {
      const decoded = (req as any).user as JwtPayload;
      const { limit = config.FEED_PAGE_SIZE, offset = 0 } = req.query as {
        limit?: number;
        offset?: number;
      };

      // In a real implementation, this would call the service to get a stressed-specific feed
      // For now, we'll return a standard feed with some mock logic
      const feedItems = await feedItemRepo.findFeedItemsForUser(decoded.accountId, decoded.personaId, limit, offset);

      return res.status(200).send({
        data: {
          items: feedItems.map(item => ({
            id: item.id,
            contentId: item.contentId,
            authorId: item.authorId,
            mood: 'stressed', // FR-MF4: When mood = stressed, prioritize calming content
            priority: item.priority,
            visibility: item.visibility,
            createdAt: item.createdAt
          })),
          meta: {
            limit: parseInt(limit as any) || config.FEED_PAGE_SIZE,
            offset: parseInt(offset as any) || 0,
            hasMore: feedItems.length === (parseInt(limit as any) || config.FEED_PAGE_SIZE)
          }
        }
      });
    } catch (error) {
      logger.error('Get stressed feed error', { error });
      return res.status(500).send({
        error: {
          code: 'GET_STRESSED_FEED_ERROR',
          message: 'An error occurred while fetching stressed feed'
        }
      });
    }
  });

  fastify.get('/mood/curious', async (req, res) => {
    await authenticate(req, res);
    if (res.sent) return; // If authentication failed, return early

    try {
      const decoded = (req as any).user as JwtPayload;
      const { limit = config.FEED_PAGE_SIZE, offset = 0 } = req.query as {
        limit?: number;
        offset?: number;
      };

      // In a real implementation, this would call the service to get a curious-specific feed
      // For now, we'll return a standard feed with some mock logic
      const feedItems = await feedItemRepo.findFeedItemsForUser(decoded.accountId, decoded.personaId, limit, offset);

      return res.status(200).send({
        data: {
          items: feedItems.map(item => ({
            id: item.id,
            contentId: item.contentId,
            authorId: item.authorId,
            mood: 'curious', // FR-MF5: When mood = curious, prioritize deep-dive content
            priority: item.priority,
            visibility: item.visibility,
            createdAt: item.createdAt
          })),
          meta: {
            limit: parseInt(limit as any) || config.FEED_PAGE_SIZE,
            offset: parseInt(offset as any) || 0,
            hasMore: feedItems.length === (parseInt(limit as any) || config.FEED_PAGE_SIZE)
          }
        }
      });
    } catch (error) {
      logger.error('Get curious feed error', { error });
      return res.status(500).send({
        error: {
          code: 'GET_CURIOUS_FEED_ERROR',
          message: 'An error occurred while fetching curious feed'
        }
      });
    }
  });

  // Get zero-algorithm feeds
  fastify.get('/zero-algorithm/chronological', async (req, res) => {
    await authenticate(req, res);
    if (res.sent) return; // If authentication failed, return early

    try {
      const decoded = (req as any).user as JwtPayload;
      const { limit = config.FEED_PAGE_SIZE, offset = 0 } = req.query as {
        limit?: number;
        offset?: number;
      };

      // FR-F1, FR-F2, FR-RP2: Zero-algorithm chronological feed
      // This feed uses no behavioral tracking
      const feedItems = await feedItemRepo.findFeedItemsForUser(decoded.accountId, decoded.personaId, limit, offset);
      // Sort chronologically (newest first)
      const sortedItems = feedItems.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

      return res.status(200).send({
        data: {
          items: sortedItems.map(item => ({
            id: item.id,
            contentId: item.contentId,
            authorId: item.authorId,
            mood: item.mood,
            priority: item.priority,
            visibility: item.visibility,
            createdAt: item.createdAt
          })),
          meta: {
            limit: parseInt(limit as any) || config.FEED_PAGE_SIZE,
            offset: parseInt(offset as any) || 0,
            hasMore: feedItems.length === (parseInt(limit as any) || config.FEED_PAGE_SIZE)
          }
        }
      });
    } catch (error) {
      logger.error('Get chronological feed error', { error });
      return res.status(500).send({
        error: {
          code: 'GET_CHRONOLOGICAL_FEED_ERROR',
          message: 'An error occurred while fetching chronological feed'
        }
      });
    }
  });

  fastify.get('/zero-algorithm/custom-priority', async (req, res) => {
    await authenticate(req, res);
    if (res.sent) return; // If authentication failed, return early

    try {
      const decoded = (req as any).user as JwtPayload;
      const { limit = config.FEED_PAGE_SIZE, offset = 0 } = req.query as {
        limit?: number;
        offset?: number;
      };

      // FR-F1: Zero-algorithm custom priority feed
      // This feed allows users to set custom priorities without using behavioral tracking
      const feedItems = await feedItemRepo.findFeedItemsForUser(decoded.accountId, decoded.personaId, limit, offset);

      return res.status(200).send({
        data: {
          items: feedItems.map(item => ({
            id: item.id,
            contentId: item.contentId,
            authorId: item.authorId,
            mood: item.mood,
            priority: item.priority,
            visibility: item.visibility,
            createdAt: item.createdAt
          })),
          meta: {
            limit: parseInt(limit as any) || config.FEED_PAGE_SIZE,
            offset: parseInt(offset as any) || 0,
            hasMore: feedItems.length === (parseInt(limit as any) || config.FEED_PAGE_SIZE)
          }
        }
      });
    } catch (error) {
      logger.error('Get custom priority feed error', { error });
      return res.status(500).send({
        error: {
          code: 'GET_CUSTOM_PRIORITY_FEED_ERROR',
          message: 'An error occurred while fetching custom priority feed'
        }
      });
    }
  });

  fastify.get('/zero-algorithm', async (req, res) => {
    await authenticate(req, res);
    if (res.sent) return; // If authentication failed, return early

    try {
      const decoded = (req as any).user as JwtPayload;
      const { limit = config.FEED_PAGE_SIZE, offset = 0 } = req.query as {
        limit?: number;
        offset?: number;
      };

      // FR-F1, FR-F2, FR-RP2: Zero-algorithm feed without behavioral tracking
      const feedItems = await feedItemRepo.findFeedItemsForUser(decoded.accountId, decoded.personaId, limit, offset);
      // Sort chronologically (newest first) without algorithmic ranking
      const sortedItems = feedItems.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

      return res.status(200).send({
        data: {
          items: sortedItems.map(item => ({
            id: item.id,
            contentId: item.contentId,
            authorId: item.authorId,
            mood: item.mood,
            priority: item.priority,
            visibility: item.visibility,
            createdAt: item.createdAt
          })),
          meta: {
            limit: parseInt(limit as any) || config.FEED_PAGE_SIZE,
            offset: parseInt(offset as any) || 0,
            hasMore: feedItems.length === (parseInt(limit as any) || config.FEED_PAGE_SIZE)
          }
        }
      });
    } catch (error) {
      logger.error('Get zero-algorithm feed error', { error });
      return res.status(500).send({
        error: {
          code: 'GET_ZERO_ALGORITHM_FEED_ERROR',
          message: 'An error occurred while fetching zero-algorithm feed'
        }
      });
    }
  });
};

export { feedRoutes };