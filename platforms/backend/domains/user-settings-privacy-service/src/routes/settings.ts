import { FastifyPluginAsync } from 'fastify';
import fp from 'fastify-plugin';
import Joi from 'joi';
import { SettingsRepository } from '../repositories/SettingsRepository';
import { UserSettings, PrivacySettings, PersonaSettings, DataControlSettings } from '../models';

const settingsRoutes: FastifyPluginAsync = async (fastify) => {
  const settingsRepository = new SettingsRepository();

  // Get user settings
  fastify.get('/users/:userId', {
    schema: {
      description: 'Get user settings',
      tags: ['Settings'],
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
                language: { type: 'string' },
                timezone: { type: 'string' },
                dateFormat: { type: 'string' },
                timeFormat: { type: 'string' },
                theme: { type: 'string' },
                notificationsEnabled: { type: 'boolean' },
                emailNotifications: { type: 'boolean' },
                pushNotifications: { type: 'boolean' },
                soundEnabled: { type: 'boolean' },
                vibrationEnabled: { type: 'boolean' },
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
      
      const settings = await settingsRepository.getUserSettings(userId);
      
      if (!settings) {
        res.status(404).send({ success: false, message: 'User settings not found' });
        return;
      }
      
      res.status(200).send({ success: true, data: settings });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Update user settings
  fastify.put('/users/:userId', {
    schema: {
      description: 'Update user settings',
      tags: ['Settings'],
      params: Joi.object({
        userId: Joi.string().required()
      }),
      body: Joi.object({
        language: Joi.string().optional(),
        timezone: Joi.string().optional(),
        dateFormat: Joi.string().optional(),
        timeFormat: Joi.string().optional(),
        theme: Joi.string().valid('light', 'dark', 'auto').optional(),
        notificationsEnabled: Joi.boolean().optional(),
        emailNotifications: Joi.boolean().optional(),
        pushNotifications: Joi.boolean().optional(),
        soundEnabled: Joi.boolean().optional(),
        vibrationEnabled: Joi.boolean().optional()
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
                language: { type: 'string' },
                timezone: { type: 'string' },
                dateFormat: { type: 'string' },
                timeFormat: { type: 'string' },
                theme: { type: 'string' },
                notificationsEnabled: { type: 'boolean' },
                emailNotifications: { type: 'boolean' },
                pushNotifications: { type: 'boolean' },
                soundEnabled: { type: 'boolean' },
                vibrationEnabled: { type: 'boolean' },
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
      const updateData = req.body as Partial<UserSettings>;
      
      const updatedSettings = await settingsRepository.updateUserSettings(userId, updateData);
      
      if (!updatedSettings) {
        res.status(404).send({ success: false, message: 'User settings not found' });
        return;
      }
      
      res.status(200).send({ success: true, data: updatedSettings });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get privacy settings
  fastify.get('/privacy/:userId', {
    schema: {
      description: 'Get privacy settings',
      tags: ['Privacy'],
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
                profileVisibility: { type: 'string' },
                lastSeenVisibility: { type: 'string' },
                profilePhotoVisibility: { type: 'string' },
                contactInfoVisibility: { type: 'string' },
                allowProfileTagging: { type: 'boolean' },
                allowComments: { type: 'boolean' },
                allowMessages: { type: 'boolean' },
                allowFollows: { type: 'boolean' },
                allowDataDownload: { type: 'boolean' },
                allowDataErase: { type: 'boolean' },
                invisibleProfileMode: { type: 'boolean' },
                zeroAlgorithmMode: { type: 'boolean' },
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
      
      const privacySettings = await settingsRepository.getPrivacySettings(userId);
      
      if (!privacySettings) {
        res.status(404).send({ success: false, message: 'Privacy settings not found' });
        return;
      }
      
      res.status(200).send({ success: true, data: privacySettings });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Update privacy settings
  fastify.put('/privacy/:userId', {
    schema: {
      description: 'Update privacy settings',
      tags: ['Privacy'],
      params: Joi.object({
        userId: Joi.string().required()
      }),
      body: Joi.object({
        profileVisibility: Joi.string().valid('public', 'friends', 'persona_only', 'private').optional(),
        lastSeenVisibility: Joi.string().valid('everyone', 'friends', 'nobody').optional(),
        profilePhotoVisibility: Joi.string().valid('everyone', 'friends', 'nobody').optional(),
        contactInfoVisibility: Joi.string().valid('everyone', 'friends', 'nobody').optional(),
        allowProfileTagging: Joi.boolean().optional(),
        allowComments: Joi.boolean().optional(),
        allowMessages: Joi.boolean().optional(),
        allowFollows: Joi.boolean().optional(),
        allowDataDownload: Joi.boolean().optional(),
        allowDataErase: Joi.boolean().optional(),
        invisibleProfileMode: Joi.boolean().optional(),
        zeroAlgorithmMode: Joi.boolean().optional()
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
                profileVisibility: { type: 'string' },
                lastSeenVisibility: { type: 'string' },
                profilePhotoVisibility: { type: 'string' },
                contactInfoVisibility: { type: 'string' },
                allowProfileTagging: { type: 'boolean' },
                allowComments: { type: 'boolean' },
                allowMessages: { type: 'boolean' },
                allowFollows: { type: 'boolean' },
                allowDataDownload: { type: 'boolean' },
                allowDataErase: { type: 'boolean' },
                invisibleProfileMode: { type: 'boolean' },
                zeroAlgorithmMode: { type: 'boolean' },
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
      const updateData = req.body as Partial<PrivacySettings>;
      
      const updatedPrivacySettings = await settingsRepository.updatePrivacySettings(userId, updateData);
      
      if (!updatedPrivacySettings) {
        res.status(404).send({ success: false, message: 'Privacy settings not found' });
        return;
      }
      
      res.status(200).send({ success: true, data: updatedPrivacySettings });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get persona settings
  fastify.get('/personas/:userId/:personaId', {
    schema: {
      description: 'Get persona settings',
      tags: ['Personas'],
      params: Joi.object({
        userId: Joi.string().required(),
        personaId: Joi.string().required()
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
                personaId: { type: 'string' },
                name: { type: 'string' },
                visibility: { type: 'string' },
                allowConnections: { type: 'boolean' },
                allowMessages: { type: 'boolean' },
                allowContentSharing: { type: 'boolean' },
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
      const { userId, personaId } = req.params as { userId: string, personaId: string };
      
      const personaSettings = await settingsRepository.getPersonaSettings(userId, personaId);
      
      if (!personaSettings) {
        res.status(404).send({ success: false, message: 'Persona settings not found' });
        return;
      }
      
      res.status(200).send({ success: true, data: personaSettings });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Update persona settings
  fastify.put('/personas/:userId/:personaId', {
    schema: {
      description: 'Update persona settings',
      tags: ['Personas'],
      params: Joi.object({
        userId: Joi.string().required(),
        personaId: Joi.string().required()
      }),
      body: Joi.object({
        name: Joi.string().optional(),
        visibility: Joi.string().valid('public', 'friends', 'persona_only', 'private').optional(),
        allowConnections: Joi.boolean().optional(),
        allowMessages: Joi.boolean().optional(),
        allowContentSharing: Joi.boolean().optional()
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
                personaId: { type: 'string' },
                name: { type: 'string' },
                visibility: { type: 'string' },
                allowConnections: { type: 'boolean' },
                allowMessages: { type: 'boolean' },
                allowContentSharing: { type: 'boolean' },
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
      const { userId, personaId } = req.params as { userId: string, personaId: string };
      const updateData = req.body as Partial<PersonaSettings>;
      
      const updatedPersonaSettings = await settingsRepository.updatePersonaSettings(userId, personaId, updateData);
      
      if (!updatedPersonaSettings) {
        res.status(404).send({ success: false, message: 'Persona settings not found' });
        return;
      }
      
      res.status(200).send({ success: true, data: updatedPersonaSettings });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get data control settings
  fastify.get('/data-control/:userId', {
    schema: {
      description: 'Get data control settings',
      tags: ['Data Control'],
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
                dataRetentionDays: { type: 'number' },
                allowPersonalizedAds: { type: 'boolean' },
                allowDataSharing: { type: 'boolean' },
                allowLocationTracking: { type: 'boolean' },
                allowActivityLogging: { type: 'boolean' },
                dataDownloadEnabled: { type: 'boolean' },
                dataEraseEnabled: { type: 'boolean' },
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
      
      const dataControlSettings = await settingsRepository.getDataControlSettings(userId);
      
      if (!dataControlSettings) {
        res.status(404).send({ success: false, message: 'Data control settings not found' });
        return;
      }
      
      res.status(200).send({ success: true, data: dataControlSettings });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Update data control settings
  fastify.put('/data-control/:userId', {
    schema: {
      description: 'Update data control settings',
      tags: ['Data Control'],
      params: Joi.object({
        userId: Joi.string().required()
      }),
      body: Joi.object({
        dataRetentionDays: Joi.number().optional(),
        allowPersonalizedAds: Joi.boolean().optional(),
        allowDataSharing: Joi.boolean().optional(),
        allowLocationTracking: Joi.boolean().optional(),
        allowActivityLogging: Joi.boolean().optional(),
        dataDownloadEnabled: Joi.boolean().optional(),
        dataEraseEnabled: Joi.boolean().optional()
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
                dataRetentionDays: { type: 'number' },
                allowPersonalizedAds: { type: 'boolean' },
                allowDataSharing: { type: 'boolean' },
                allowLocationTracking: { type: 'boolean' },
                allowActivityLogging: { type: 'boolean' },
                dataDownloadEnabled: { type: 'boolean' },
                dataEraseEnabled: { type: 'boolean' },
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
      const updateData = req.body as Partial<DataControlSettings>;
      
      const updatedDataControlSettings = await settingsRepository.updateDataControlSettings(userId, updateData);
      
      if (!updatedDataControlSettings) {
        res.status(404).send({ success: false, message: 'Data control settings not found' });
        return;
      }
      
      res.status(200).send({ success: true, data: updatedDataControlSettings });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });
};

export const settingsRoutes = fp(settingsRoutes);