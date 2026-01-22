import { FastifyPluginAsync } from 'fastify';
import jwt from 'jsonwebtoken';
import { PrivacyRepository } from '../repositories/PrivacyRepository';
import { config } from '../config';
import { logger } from '../utils/logger';

// Define a type for JWT payload
interface JwtPayload {
  accountId: string;
  personaId: string;
  type?: string;
}

const privacyRoutes: FastifyPluginAsync = async (fastify) => {
  const privacyRepo = new PrivacyRepository();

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

  // Get privacy dashboard for current user
  fastify.get('/dashboard', async (req, res) => {
    await authenticate(req, res);
    if (res.sent) return; // If authentication failed, return early

    try {
      const decoded = (req as any).user as JwtPayload;

      let dashboard = await privacyRepo.findPrivacyDashboardByUserIdAndPersonaId(decoded.accountId, decoded.personaId);

      if (!dashboard) {
        // Create a default privacy dashboard if it doesn't exist
        dashboard = await privacyRepo.createPrivacyDashboard({
          userId: decoded.accountId,
          personaId: decoded.personaId,
          permissions: {
            location: true,
            camera: false,
            microphone: true,
            contacts: false,
            photos: false
          },
          lastAccessTimestamps: {},
          activeDataIngestion: ['location', 'behavior']
        });
      }

      return res.status(200).send({
        data: {
          id: dashboard.id,
          userId: dashboard.userId,
          personaId: dashboard.personaId,
          permissions: dashboard.permissions,
          lastAccessTimestamps: dashboard.lastAccessTimestamps,
          activeDataIngestion: dashboard.activeDataIngestion,
          createdAt: dashboard.createdAt,
          updatedAt: dashboard.updatedAt
        }
      });
    } catch (error) {
      logger.error('Get privacy dashboard error', { error });
      return res.status(500).send({
        error: {
          code: 'GET_PRIVACY_DASHBOARD_ERROR',
          message: 'An error occurred while fetching privacy dashboard'
        }
      });
    }
  });

  // Update privacy dashboard for current user
  fastify.put('/dashboard', async (req, res) => {
    await authenticate(req, res);
    if (res.sent) return; // If authentication failed, return early

    try {
      const decoded = (req as any).user as JwtPayload;
      const updateData = req.body as {
        permissions?: Record<string, boolean>;
        activeDataIngestion?: string[];
      };

      let dashboard = await privacyRepo.findPrivacyDashboardByUserIdAndPersonaId(decoded.accountId, decoded.personaId);

      if (!dashboard) {
        // Create a new privacy dashboard if it doesn't exist
        dashboard = await privacyRepo.createPrivacyDashboard({
          userId: decoded.accountId,
          personaId: decoded.personaId,
          permissions: updateData.permissions || {
            location: true,
            camera: false,
            microphone: true,
            contacts: false,
            photos: false
          },
          lastAccessTimestamps: {},
          activeDataIngestion: updateData.activeDataIngestion || ['location', 'behavior']
        });
      } else {
        // Update existing privacy dashboard
        dashboard = await privacyRepo.updatePrivacyDashboard(decoded.accountId, decoded.personaId, updateData);
      }

      if (!dashboard) {
        return res.status(500).send({
          error: {
            code: 'UPDATE_PRIVACY_DASHBOARD_ERROR',
            message: 'Failed to update privacy dashboard'
          }
        });
      }

      logger.info('Privacy dashboard updated', { userId: decoded.accountId, personaId: decoded.personaId });

      return res.status(200).send({
        data: {
          id: dashboard.id,
          userId: dashboard.userId,
          personaId: dashboard.personaId,
          permissions: dashboard.permissions,
          lastAccessTimestamps: dashboard.lastAccessTimestamps,
          activeDataIngestion: dashboard.activeDataIngestion,
          updatedAt: dashboard.updatedAt
        }
      });
    } catch (error) {
      logger.error('Update privacy dashboard error', { error });
      return res.status(500).send({
        error: {
          code: 'UPDATE_PRIVACY_DASHBOARD_ERROR',
          message: 'An error occurred while updating privacy dashboard'
        }
      });
    }
  });

  // Get invisible profile mode status
  fastify.get('/invisible-mode', async (req, res) => {
    await authenticate(req, res);
    if (res.sent) return; // If authentication failed, return early

    try {
      const decoded = (req as any).user as JwtPayload;

      const isEnabled = await privacyRepo.getInvisibleProfileModeStatus(decoded.accountId, decoded.personaId);

      return res.status(200).send({
        data: {
          isEnabled
        }
      });
    } catch (error) {
      logger.error('Get invisible mode status error', { error });
      return res.status(500).send({
        error: {
          code: 'GET_INVISIBLE_MODE_ERROR',
          message: 'An error occurred while fetching invisible mode status'
        }
      });
    }
  });

  // Set invisible profile mode
  fastify.put('/invisible-mode', async (req, res) => {
    await authenticate(req, res);
    if (res.sent) return; // If authentication failed, return early

    try {
      const decoded = (req as any).user as JwtPayload;
      const { enabled } = req.body as { enabled: boolean; };

      const success = await privacyRepo.setInvisibleProfileMode(decoded.accountId, decoded.personaId, enabled);

      if (!success) {
        return res.status(500).send({
          error: {
            code: 'SET_INVISIBLE_MODE_ERROR',
            message: 'Failed to update invisible mode status'
          }
        });
      }

      logger.info('Invisible mode updated', { userId: decoded.accountId, personaId: decoded.personaId, enabled });

      return res.status(200).send({
        data: {
          enabled,
          message: `Invisible profile mode ${enabled ? 'enabled' : 'disabled'} successfully`
        }
      });
    } catch (error) {
      logger.error('Set invisible mode error', { error });
      return res.status(500).send({
        error: {
          code: 'SET_INVISIBLE_MODE_ERROR',
          message: 'An error occurred while setting invisible mode'
        }
      });
    }
  });

  // Update specific privacy setting
  fastify.put('/setting/:settingName', async (req, res) => {
    await authenticate(req, res);
    if (res.sent) return; // If authentication failed, return early

    try {
      const decoded = (req as any).user as JwtPayload;
      const { settingName } = req.params as { settingName: string; };
      const { value } = req.body as { value: any; };

      const success = await privacyRepo.updatePrivacySetting(decoded.accountId, decoded.personaId, settingName, value);

      if (!success) {
        return res.status(500).send({
          error: {
            code: 'UPDATE_PRIVACY_SETTING_ERROR',
            message: 'Failed to update privacy setting'
          }
        });
      }

      logger.info('Privacy setting updated', { userId: decoded.accountId, personaId: decoded.personaId, settingName, value });

      return res.status(200).send({
        data: {
          settingName,
          value,
          message: 'Privacy setting updated successfully'
        }
      });
    } catch (error) {
      logger.error('Update privacy setting error', { error });
      return res.status(500).send({
        error: {
          code: 'UPDATE_PRIVACY_SETTING_ERROR',
          message: 'An error occurred while updating privacy setting'
        }
      });
    }
  });
};

export { privacyRoutes };