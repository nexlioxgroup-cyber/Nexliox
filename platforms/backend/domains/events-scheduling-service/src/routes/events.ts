import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import fp from 'fastify-plugin';
import Joi from 'joi';
import { EventsRepository } from '../repositories/EventsRepository';
import { logger } from '../utils/logger';

// Define the route plugin
interface RouteOptions {
  prefix?: string;
}

// Initialize repositories
const eventsRepository = new EventsRepository();

// Define route plugin
export const eventsRoutes = fp(async (fastify: FastifyInstance<any, any, any, any, any, any, any, any>) => {
  // Create event
  fastify.post('/events', {
    schema: {
      description: 'Create a new event',
      tags: ['Events'],
      body: Joi.object({
        title: Joi.string().required().max(200),
        description: Joi.string().optional().max(5000),
        organizerId: Joi.string().required(),
        organizerType: Joi.string().valid('user', 'community', 'business').required(),
        startTime: Joi.date().required(),
        endTime: Joi.date().greater(Joi.ref('startTime')).required(),
        timezone: Joi.string().default('UTC'),
        location: Joi.string().optional(),
        locationType: Joi.string().valid('physical', 'virtual', 'hybrid').default('physical'),
        virtualUrl: Joi.string().uri().optional(),
        maxAttendees: Joi.number().integer().min(1).max(10000).default(100),
        status: Joi.string().valid('draft', 'published').default('draft'),
        privacyLevel: Joi.string().valid('public', 'private', 'friends_only', 'community_only').default('public'),
        isRecurring: Joi.boolean().default(false),
        recurrenceRule: Joi.string().optional(),
        tags: Joi.array().items(Joi.string()).default([]),
        coverImage: Joi.string().uri().optional(),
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
                organizerId: { type: 'string' },
                organizerType: { type: 'string', enum: ['user', 'community', 'business'] },
                startTime: { type: 'string', format: 'date-time' },
                endTime: { type: 'string', format: 'date-time' },
                timezone: { type: 'string' },
                location: { type: 'string' },
                locationType: { type: 'string', enum: ['physical', 'virtual', 'hybrid'] },
                virtualUrl: { type: 'string' },
                maxAttendees: { type: 'number' },
                currentAttendees: { type: 'number' },
                status: { type: 'string', enum: ['draft', 'published', 'cancelled', 'completed'] },
                privacyLevel: { type: 'string', enum: ['public', 'private', 'friends_only', 'community_only'] },
                isRecurring: { type: 'boolean' },
                recurrenceRule: { type: 'string' },
                tags: { type: 'array', items: { type: 'string' } },
                coverImage: { type: 'string' },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
                deletedAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      }
    }
  }, async (req, res) => {
    try {
      const eventData = req.body as any;
      
      // Ensure startTime is before endTime
      if (new Date(eventData.startTime) >= new Date(eventData.endTime)) {
        res.status(400).send({ success: false, message: 'Start time must be before end time' });
        return;
      }
      
      const event = await eventsRepository.createEvent(eventData);
      res.status(201).send({ success: true, data: event });
    } catch (error) {
      logger.error('Error creating event:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get event by ID
  fastify.get('/events/:eventId', {
    schema: {
      description: 'Get event by ID',
      tags: ['Events'],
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
                title: { type: 'string' },
                description: { type: 'string' },
                organizerId: { type: 'string' },
                organizerType: { type: 'string', enum: ['user', 'community', 'business'] },
                startTime: { type: 'string', format: 'date-time' },
                endTime: { type: 'string', format: 'date-time' },
                timezone: { type: 'string' },
                location: { type: 'string' },
                locationType: { type: 'string', enum: ['physical', 'virtual', 'hybrid'] },
                virtualUrl: { type: 'string' },
                maxAttendees: { type: 'number' },
                currentAttendees: { type: 'number' },
                status: { type: 'string', enum: ['draft', 'published', 'cancelled', 'completed'] },
                privacyLevel: { type: 'string', enum: ['public', 'private', 'friends_only', 'community_only'] },
                isRecurring: { type: 'boolean' },
                recurrenceRule: { type: 'string' },
                tags: { type: 'array', items: { type: 'string' } },
                coverImage: { type: 'string' },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
                deletedAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      }
    }
  }, async (req, res) => {
    try {
      const { eventId } = req.params as { eventId: string };
      
      const event = await eventsRepository.getEventById(eventId);
      
      if (!event) {
        res.status(404).send({ success: false, message: 'Event not found' });
        return;
      }
      
      res.status(200).send({ success: true, data: event });
    } catch (error) {
      logger.error('Error getting event:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get events by organizer
  fastify.get('/events/organizer/:organizerId/:organizerType', {
    schema: {
      description: 'Get events by organizer',
      tags: ['Events'],
      params: Joi.object({
        organizerId: Joi.string().required(),
        organizerType: Joi.string().valid('user', 'community', 'business').required()
      }),
      query: Joi.object({
        limit: Joi.number().integer().min(1).max(100).default(20),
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
                  title: { type: 'string' },
                  description: { type: 'string' },
                  organizerId: { type: 'string' },
                  organizerType: { type: 'string', enum: ['user', 'community', 'business'] },
                  startTime: { type: 'string', format: 'date-time' },
                  endTime: { type: 'string', format: 'date-time' },
                  timezone: { type: 'string' },
                  location: { type: 'string' },
                  locationType: { type: 'string', enum: ['physical', 'virtual', 'hybrid'] },
                  virtualUrl: { type: 'string' },
                  maxAttendees: { type: 'number' },
                  currentAttendees: { type: 'number' },
                  status: { type: 'string', enum: ['draft', 'published', 'cancelled', 'completed'] },
                  privacyLevel: { type: 'string', enum: ['public', 'private', 'friends_only', 'community_only'] },
                  isRecurring: { type: 'boolean' },
                  recurrenceRule: { type: 'string' },
                  tags: { type: 'array', items: { type: 'string' } },
                  coverImage: { type: 'string' },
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
  }, async (req, res) => {
    try {
      const { organizerId, organizerType } = req.params as { 
        organizerId: string; 
        organizerType: string 
      };
      const { limit = 20, offset = 0 } = req.query as { 
        limit?: number; 
        offset?: number 
      };
      
      const events = await eventsRepository.getEventsByOrganizer(organizerId, organizerType, limit, offset);
      
      res.status(200).send({ success: true, data: events });
    } catch (error) {
      logger.error('Error getting events by organizer:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Update event
  fastify.put('/events/:eventId', {
    schema: {
      description: 'Update an event',
      tags: ['Events'],
      params: Joi.object({
        eventId: Joi.string().required()
      }),
      body: Joi.object({
        title: Joi.string().optional().max(200),
        description: Joi.string().optional().max(5000),
        startTime: Joi.date().optional(),
        endTime: Joi.date().greater(Joi.ref('startTime')).optional(),
        timezone: Joi.string().optional(),
        location: Joi.string().optional(),
        locationType: Joi.string().valid('physical', 'virtual', 'hybrid').optional(),
        virtualUrl: Joi.string().uri().optional(),
        maxAttendees: Joi.number().integer().min(1).max(10000).optional(),
        status: Joi.string().valid('draft', 'published', 'cancelled', 'completed').optional(),
        privacyLevel: Joi.string().valid('public', 'private', 'friends_only', 'community_only').optional(),
        isRecurring: Joi.boolean().optional(),
        recurrenceRule: Joi.string().optional(),
        tags: Joi.array().items(Joi.string()).optional(),
        coverImage: Joi.string().uri().optional(),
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
                organizerId: { type: 'string' },
                organizerType: { type: 'string', enum: ['user', 'community', 'business'] },
                startTime: { type: 'string', format: 'date-time' },
                endTime: { type: 'string', format: 'date-time' },
                timezone: { type: 'string' },
                location: { type: 'string' },
                locationType: { type: 'string', enum: ['physical', 'virtual', 'hybrid'] },
                virtualUrl: { type: 'string' },
                maxAttendees: { type: 'number' },
                currentAttendees: { type: 'number' },
                status: { type: 'string', enum: ['draft', 'published', 'cancelled', 'completed'] },
                privacyLevel: { type: 'string', enum: ['public', 'private', 'friends_only', 'community_only'] },
                isRecurring: { type: 'boolean' },
                recurrenceRule: { type: 'string' },
                tags: { type: 'array', items: { type: 'string' } },
                coverImage: { type: 'string' },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
                deletedAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      }
    }
  }, async (req, res) => {
    try {
      const { eventId } = req.params as { eventId: string };
      const eventData = req.body as any;
      
      // Validate start/end time if both are provided
      if (eventData.startTime && eventData.endTime) {
        if (new Date(eventData.startTime) >= new Date(eventData.endTime)) {
          res.status(400).send({ success: false, message: 'Start time must be before end time' });
          return;
        }
      }
      
      const event = await eventsRepository.updateEvent(eventId, eventData);
      
      if (!event) {
        res.status(404).send({ success: false, message: 'Event not found' });
        return;
      }
      
      res.status(200).send({ success: true, data: event });
    } catch (error) {
      logger.error('Error updating event:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Delete event
  fastify.delete('/events/:eventId', {
    schema: {
      description: 'Delete an event',
      tags: ['Events'],
      params: Joi.object({
        eventId: Joi.string().required()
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
      const { eventId } = req.params as { eventId: string };
      
      const deleted = await eventsRepository.deleteEvent(eventId);
      
      if (!deleted) {
        res.status(404).send({ success: false, message: 'Event not found' });
        return;
      }
      
      res.status(200).send({ success: true, message: 'Event deleted successfully' });
    } catch (error) {
      logger.error('Error deleting event:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Add event attendee
  fastify.post('/events/:eventId/attendees', {
    schema: {
      description: 'Add an attendee to an event',
      tags: ['Events'],
      params: Joi.object({
        eventId: Joi.string().required()
      }),
      body: Joi.object({
        userId: Joi.string().required(),
        status: Joi.string().valid('invited', 'accepted', 'declined', 'maybe', 'pending').default('pending'),
        isHost: Joi.boolean().default(false),
        isSpeaker: Joi.boolean().default(false)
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
                eventId: { type: 'string' },
                userId: { type: 'string' },
                status: { type: 'string', enum: ['invited', 'accepted', 'declined', 'maybe', 'pending'] },
                rsvpTime: { type: 'string', format: 'date-time' },
                isHost: { type: 'boolean' },
                isSpeaker: { type: 'boolean' },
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
      const { eventId } = req.params as { eventId: string };
      const { userId, status = 'pending', isHost = false, isSpeaker = false } = req.body as any;
      
      const attendeeData = {
        eventId,
        userId,
        status,
        isHost,
        isSpeaker
      };
      
      const attendee = await eventsRepository.addEventAttendee(attendeeData);
      res.status(201).send({ success: true, data: attendee });
    } catch (error) {
      logger.error('Error adding event attendee:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get event attendees
  fastify.get('/events/:eventId/attendees', {
    schema: {
      description: 'Get all attendees for an event',
      tags: ['Events'],
      params: Joi.object({
        eventId: Joi.string().required()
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
                  eventId: { type: 'string' },
                  userId: { type: 'string' },
                  status: { type: 'string', enum: ['invited', 'accepted', 'declined', 'maybe', 'pending'] },
                  rsvpTime: { type: 'string', format: 'date-time' },
                  isHost: { type: 'boolean' },
                  isSpeaker: { type: 'boolean' },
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
      const { eventId } = req.params as { eventId: string };
      
      const attendees = await eventsRepository.getEventAttendees(eventId);
      res.status(200).send({ success: true, data: attendees });
    } catch (error) {
      logger.error('Error getting event attendees:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Remove event attendee
  fastify.delete('/events/:eventId/attendees/:userId', {
    schema: {
      description: 'Remove an attendee from an event',
      tags: ['Events'],
      params: Joi.object({
        eventId: Joi.string().required(),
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
  }, async (req, res) => {
    try {
      const { eventId, userId } = req.params as { eventId: string; userId: string };
      
      const removed = await eventsRepository.removeEventAttendee(eventId, userId);
      
      if (!removed) {
        res.status(404).send({ success: false, message: 'Attendee not found' });
        return;
      }
      
      res.status(200).send({ success: true, message: 'Attendee removed successfully' });
    } catch (error) {
      logger.error('Error removing event attendee:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get all event categories
  fastify.get('/events/categories', {
    schema: {
      description: 'Get all event categories',
      tags: ['Events'],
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
                  icon: { type: 'string' },
                  color: { type: 'string' },
                  isDefault: { type: 'boolean' },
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
      const categories = await eventsRepository.getAllEventCategories();
      res.status(200).send({ success: true, data: categories });
    } catch (error) {
      logger.error('Error getting event categories:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Create event invitation
  fastify.post('/events/:eventId/invitations', {
    schema: {
      description: 'Create an event invitation',
      tags: ['Events'],
      params: Joi.object({
        eventId: Joi.string().required()
      }),
      body: Joi.object({
        senderId: Joi.string().required(),
        recipientId: Joi.string().required(),
        message: Joi.string().optional().max(500)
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
                eventId: { type: 'string' },
                senderId: { type: 'string' },
                recipientId: { type: 'string' },
                status: { type: 'string', enum: ['pending', 'accepted', 'declined', 'cancelled'] },
                sentAt: { type: 'string', format: 'date-time' },
                respondedAt: { type: 'string', format: 'date-time' },
                message: { type: 'string' },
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
      const { eventId } = req.params as { eventId: string };
      const { senderId, recipientId, message } = req.body as any;
      
      const invitationData = {
        eventId,
        senderId,
        recipientId,
        status: 'pending' as const,
        sentAt: new Date(),
        message
      };
      
      const invitation = await eventsRepository.createEventInvitation(invitationData);
      res.status(201).send({ success: true, data: invitation });
    } catch (error) {
      logger.error('Error creating event invitation:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get event invitations by event
  fastify.get('/events/:eventId/invitations', {
    schema: {
      description: 'Get all invitations for an event',
      tags: ['Events'],
      params: Joi.object({
        eventId: Joi.string().required()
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
                  eventId: { type: 'string' },
                  senderId: { type: 'string' },
                  recipientId: { type: 'string' },
                  status: { type: 'string', enum: ['pending', 'accepted', 'declined', 'cancelled'] },
                  sentAt: { type: 'string', format: 'date-time' },
                  respondedAt: { type: 'string', format: 'date-time' },
                  message: { type: 'string' },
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
      const { eventId } = req.params as { eventId: string };
      
      const invitations = await eventsRepository.getEventInvitationsByEvent(eventId);
      res.status(200).send({ success: true, data: invitations });
    } catch (error) {
      logger.error('Error getting event invitations:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Create event reminder
  fastify.post('/events/:eventId/reminders', {
    schema: {
      description: 'Create an event reminder',
      tags: ['Events'],
      params: Joi.object({
        eventId: Joi.string().required()
      }),
      body: Joi.object({
        userId: Joi.string().required(),
        reminderTime: Joi.date().required(),
        method: Joi.string().valid('email', 'push', 'sms', 'in_app').required()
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
                eventId: { type: 'string' },
                userId: { type: 'string' },
                reminderTime: { type: 'string', format: 'date-time' },
                method: { type: 'string', enum: ['email', 'push', 'sms', 'in_app'] },
                sent: { type: 'boolean' },
                sentAt: { type: 'string', format: 'date-time' },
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
      const { eventId } = req.params as { eventId: string };
      const { userId, reminderTime, method } = req.body as any;
      
      const reminderData = {
        eventId,
        userId,
        reminderTime: new Date(reminderTime),
        method,
        sent: false,
        sentAt: undefined
      };
      
      const reminder = await eventsRepository.createEventReminder(reminderData);
      res.status(201).send({ success: true, data: reminder });
    } catch (error) {
      logger.error('Error creating event reminder:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get event reminders by user
  fastify.get('/users/:userId/reminders', {
    schema: {
      description: 'Get all event reminders for a user',
      tags: ['Events'],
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
                  eventId: { type: 'string' },
                  userId: { type: 'string' },
                  reminderTime: { type: 'string', format: 'date-time' },
                  method: { type: 'string', enum: ['email', 'push', 'sms', 'in_app'] },
                  sent: { type: 'boolean' },
                  sentAt: { type: 'string', format: 'date-time' },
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
      
      const reminders = await eventsRepository.getEventRemindersByUser(userId);
      res.status(200).send({ success: true, data: reminders });
    } catch (error) {
      logger.error('Error getting event reminders:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Create event feedback
  fastify.post('/events/:eventId/feedback', {
    schema: {
      description: 'Create event feedback',
      tags: ['Events'],
      params: Joi.object({
        eventId: Joi.string().required()
      }),
      body: Joi.object({
        userId: Joi.string().required(),
        rating: Joi.number().integer().min(1).max(5).required(),
        comment: Joi.string().optional().max(1000),
        anonymous: Joi.boolean().default(false)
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
                eventId: { type: 'string' },
                userId: { type: 'string' },
                rating: { type: 'number' },
                comment: { type: 'string' },
                anonymous: { type: 'boolean' },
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
      const { eventId } = req.params as { eventId: string };
      const { userId, rating, comment, anonymous = false } = req.body as any;
      
      const feedbackData = {
        eventId,
        userId,
        rating,
        comment,
        anonymous
      };
      
      const feedback = await eventsRepository.createEventFeedback(feedbackData);
      res.status(201).send({ success: true, data: feedback });
    } catch (error) {
      logger.error('Error creating event feedback:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get event feedback by event
  fastify.get('/events/:eventId/feedback', {
    schema: {
      description: 'Get all feedback for an event',
      tags: ['Events'],
      params: Joi.object({
        eventId: Joi.string().required()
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
                  eventId: { type: 'string' },
                  userId: { type: 'string' },
                  rating: { type: 'number' },
                  comment: { type: 'string' },
                  anonymous: { type: 'boolean' },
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
      const { eventId } = req.params as { eventId: string };
      
      const feedback = await eventsRepository.getEventFeedbackByEvent(eventId);
      res.status(200).send({ success: true, data: feedback });
    } catch (error) {
      logger.error('Error getting event feedback:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get event average rating
  fastify.get('/events/:eventId/rating', {
    schema: {
      description: 'Get average rating for an event',
      tags: ['Events'],
      params: Joi.object({
        eventId: Joi.string().required()
      }),
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'number'
            }
          }
        }
      }
    }
  }, async (req, res) => {
    try {
      const { eventId } = req.params as { eventId: string };
      
      const avgRating = await eventsRepository.getEventAverageRating(eventId);
      res.status(200).send({ success: true, data: avgRating });
    } catch (error) {
      logger.error('Error getting event rating:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });
});