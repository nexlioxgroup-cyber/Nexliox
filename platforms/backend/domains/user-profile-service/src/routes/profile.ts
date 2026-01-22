import { FastifyPluginAsync } from 'fastify';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { UserProfileRepository } from '../repositories/UserProfileRepository';
import { config } from '../config';
import { logger } from '../utils/logger';

// Define a type for JWT payload
interface JwtPayload {
  accountId: string;
  personaId: string;
  type?: string;
}

const profileRoutes: FastifyPluginAsync = async (fastify) => {
  const profileRepo = new UserProfileRepository();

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

  // Get user profile by ID
  fastify.get('/:userId', async (req, res) => {
    try {
      const { userId } = req.params as { userId: string };
      const personaId = req.headers['x-persona-id'] as string;

      if (!personaId) {
        return res.status(400).send({
          error: {
            code: 'MISSING_PERSONA_ID',
            message: 'X-Persona-ID header is required'
          }
        });
      }

      const profile = await profileRepo.findProfileByUserIdAndPersonaId(userId, personaId);

      if (!profile) {
        return res.status(404).send({
          error: {
            code: 'PROFILE_NOT_FOUND',
            message: 'User profile not found'
          }
        });
      }

      return res.status(200).send({
        data: {
          id: profile.id,
          userId: profile.userId,
          personaId: profile.personaId,
          name: profile.name,
          handle: profile.handle,
          avatar: profile.avatar,
          bio: profile.bio,
          links: profile.links,
          isOnline: profile.isOnline,
          lastSeen: profile.lastSeen,
          createdAt: profile.createdAt
        }
      });
    } catch (error) {
      logger.error('Get user profile error', { error });
      return res.status(500).send({
        error: {
          code: 'GET_PROFILE_ERROR',
          message: 'An error occurred while fetching user profile'
        }
      });
    }
  });

  // Get current user profile
  fastify.get('/me', async (req, res) => {
    await authenticate(req, res);
    if (res.sent) return; // If authentication failed, return early

    try {
      const decoded = (req as any).user as JwtPayload;

      const profile = await profileRepo.findProfileByUserIdAndPersonaId(decoded.accountId, decoded.personaId);

      if (!profile) {
        return res.status(404).send({
          error: {
            code: 'PROFILE_NOT_FOUND',
            message: 'User profile not found'
          }
        });
      }

      return res.status(200).send({
        data: {
          id: profile.id,
          userId: profile.userId,
          personaId: profile.personaId,
          name: profile.name,
          handle: profile.handle,
          avatar: profile.avatar,
          bio: profile.bio,
          links: profile.links,
          privacySettings: profile.privacySettings,
          isOnline: profile.isOnline,
          lastSeen: profile.lastSeen,
          createdAt: profile.createdAt,
          updatedAt: profile.updatedAt
        }
      });
    } catch (error) {
      logger.error('Get current user profile error', { error });
      return res.status(500).send({
        error: {
          code: 'GET_CURRENT_PROFILE_ERROR',
          message: 'An error occurred while fetching current user profile'
        }
      });
    }
  });

  // Update current user profile
  fastify.put('/me', async (req, res) => {
    await authenticate(req, res);
    if (res.sent) return; // If authentication failed, return early

    try {
      const decoded = (req as any).user as JwtPayload;
      const updateData = req.body as {
        name?: string;
        handle?: string;
        avatar?: string;
        bio?: string;
        links?: string[];
        privacySettings?: any;
      };

      // Check if profile exists
      let profile = await profileRepo.findProfileByUserIdAndPersonaId(decoded.accountId, decoded.personaId);

      if (!profile) {
        // Create profile if it doesn't exist
        profile = await profileRepo.createProfile({
          userId: decoded.accountId,
          personaId: decoded.personaId,
          name: updateData.name || 'New User',
          handle: updateData.handle || `user${Date.now()}`,
          avatar: updateData.avatar,
          bio: updateData.bio,
          links: updateData.links || [],
          privacySettings: updateData.privacySettings || {},
          isOnline: true,
          lastSeen: new Date()
        });
      } else {
        // Update existing profile
        profile = await profileRepo.updateProfile(profile.id, updateData);
      }

      if (!profile) {
        return res.status(500).send({
          error: {
            code: 'UPDATE_PROFILE_ERROR',
            message: 'Failed to update user profile'
          }
        });
      }

      logger.info('User profile updated', { profileId: profile.id, userId: decoded.accountId });

      return res.status(200).send({
        data: {
          id: profile.id,
          userId: profile.userId,
          personaId: profile.personaId,
          name: profile.name,
          handle: profile.handle,
          avatar: profile.avatar,
          bio: profile.bio,
          links: profile.links,
          privacySettings: profile.privacySettings,
          isOnline: profile.isOnline,
          lastSeen: profile.lastSeen,
          updatedAt: profile.updatedAt
        }
      });
    } catch (error) {
      logger.error('Update user profile error', { error });
      return res.status(500).send({
        error: {
          code: 'UPDATE_PROFILE_ERROR',
          message: 'An error occurred while updating user profile'
        }
      });
    }
  });

  // Search profiles by handle
  fastify.get('/search/handle/:handle', async (req, res) => {
    try {
      const { handle } = req.params as { handle: string };

      const profile = await profileRepo.findProfileByHandle(handle);

      if (!profile) {
        return res.status(404).send({
          error: {
            code: 'PROFILE_NOT_FOUND',
            message: 'User profile not found'
          }
        });
      }

      // TODO: Check privacy settings to determine what information to return
      // For now, return public information
      return res.status(200).send({
        data: {
          id: profile.id,
          userId: profile.userId,
          personaId: profile.personaId,
          name: profile.name,
          handle: profile.handle,
          avatar: profile.avatar,
          bio: profile.bio,
          isOnline: profile.isOnline,
          lastSeen: profile.lastSeen
        }
      });
    } catch (error) {
      logger.error('Search profile by handle error', { error });
      return res.status(500).send({
        error: {
          code: 'SEARCH_PROFILE_ERROR',
          message: 'An error occurred while searching for user profile'
        }
      });
    }
  });
};

export { profileRoutes };