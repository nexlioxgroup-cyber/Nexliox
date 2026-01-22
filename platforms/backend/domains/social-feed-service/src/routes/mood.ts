import { FastifyPluginAsync } from 'fastify';
import * as jwt from 'jsonwebtoken';
import { MoodInferenceService, MoodType } from '../application/services/MoodInferenceService';
import { RedisClient } from '../infrastructure/redis-client';
import { config } from '../config';
import { logger } from '../utils/logger';

// Define a type for JWT payload
interface JwtPayload {
  accountId: string;
  personaId: string;
  type?: string;
}

const moodRoutes: FastifyPluginAsync = async (fastify) => {
  // Initialize Redis client and mood service
  // In a real implementation, this would be properly injected
  const redisClient = new RedisClient(); // This would need proper configuration
  const moodService = new MoodInferenceService(redisClient);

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

  // Get inferred mood for user (FR-MF1)
  fastify.get('/mood', async (req, res) => {
    await authenticate(req, res);
    if (res.sent) return; // If authentication failed, return early

    try {
      const decoded = (req as any).user as JwtPayload;
      const userId = decoded.accountId;

      // Check if user has mood override
      const hasOverride = await moodService.hasMoodOverride(userId);
      if (hasOverride) {
        const overriddenMood = await moodService.getOverriddenMood(userId);
        return res.status(200).send({
          data: {
            mood: overriddenMood,
            source: 'manual_override',
            timestamp: new Date()
          }
        });
      }

      // Otherwise, infer mood from behavior
      const moodResult = await moodService.inferMood(userId);
      return res.status(200).send({
        data: {
          mood: moodResult.mood,
          confidence: moodResult.confidence,
          source: 'behavioral_inference',
          timestamp: moodResult.timestamp
        }
      });
    } catch (error) {
      logger.error('Get mood error', { error });
      return res.status(500).send({
        error: {
          code: 'GET_MOOD_ERROR',
          message: 'An error occurred while fetching mood'
        }
      });
    }
  });

  // Update user interaction data for mood inference (FR-MF6 - Near-real-time updates)
  fastify.post('/mood/interaction', async (req, res) => {
    await authenticate(req, res);
    if (res.sent) return; // If authentication failed, return early

    try {
      const decoded = (req as any).user as JwtPayload;
      const userId = decoded.accountId;
      const { interactionType, scrollSpeed, dwellTime, contentSelection, typingSpeed, typingPauses, typingCorrections } = req.body as {
        interactionType?: string;
        scrollSpeed?: number;
        dwellTime?: number;
        contentSelection?: string;
        typingSpeed?: number;
        typingPauses?: number;
        typingCorrections?: number;
      };

      // Update interaction data for mood inference
      const interactionData: Partial<any> = {
        interactionPatterns: [],
        typingBehavior: [],
        contentEngagement: []
      };

      if (interactionType && scrollSpeed !== undefined && dwellTime !== undefined) {
        interactionData.interactionPatterns = [{
          scrollSpeed,
          dwellTime,
          interactionType,
          contentSelection,
          timestamp: new Date()
        }];
      }

      if (typingSpeed !== undefined || typingPauses !== undefined || typingCorrections !== undefined) {
        interactionData.typingBehavior = [{
          speed: typingSpeed || 0,
          pauses: typingPauses || 0,
          corrections: typingCorrections || 0,
          timestamp: new Date()
        }];
      }

      await moodService.updateUserInteractionData(userId, interactionData);

      // Infer new mood based on updated data
      const moodResult = await moodService.inferMood(userId);

      return res.status(200).send({
        data: {
          mood: moodResult.mood,
          confidence: moodResult.confidence,
          timestamp: moodResult.timestamp
        }
      });
    } catch (error) {
      logger.error('Update interaction data error', { error });
      return res.status(500).send({
        error: {
          code: 'UPDATE_INTERACTION_ERROR',
          message: 'An error occurred while updating interaction data'
        }
      });
    }
  });

  // Override user mood manually (FR-MF7 - Manual mood override)
  fastify.post('/mood/override', async (req, res) => {
    await authenticate(req, res);
    if (res.sent) return; // If authentication failed, return early

    try {
      const decoded = (req as any).user as JwtPayload;
      const userId = decoded.accountId;
      const { mood } = req.body as { mood: MoodType };

      // Validate mood type
      if (!Object.values(MoodType).includes(mood)) {
        return res.status(400).send({
          error: {
            code: 'INVALID_MOOD',
            message: 'Invalid mood type provided'
          }
        });
      }

      await moodService.overrideUserMood(userId, mood);

      return res.status(200).send({
        data: {
          message: 'Mood override set successfully',
          mood,
          timestamp: new Date()
        }
      });
    } catch (error) {
      logger.error('Override mood error', { error });
      return res.status(500).send({
        error: {
          code: 'OVERRIDE_MOOD_ERROR',
          message: 'An error occurred while overriding mood'
        }
      });
    }
  });

  // Reset user mood override (to resume automatic inference)
  fastify.post('/mood/reset-override', async (req, res) => {
    await authenticate(req, res);
    if (res.sent) return; // If authentication failed, return early

    try {
      const decoded = (req as any).user as JwtPayload;
      const userId = decoded.accountId;

      await moodService.resetMoodOverride(userId);

      return res.status(200).send({
        data: {
          message: 'Mood override reset successfully',
          timestamp: new Date()
        }
      });
    } catch (error) {
      logger.error('Reset mood override error', { error });
      return res.status(500).send({
        error: {
          code: 'RESET_OVERRIDE_ERROR',
          message: 'An error occurred while resetting mood override'
        }
      });
    }
  });
};

export { moodRoutes };