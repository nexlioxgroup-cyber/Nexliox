import { FastifyPluginAsync } from 'fastify';
import fp from 'fastify-plugin';
import Joi from 'joi';
import { ChatRepository } from '../repositories/ChatRepository';
import { Message, Conversation } from '../models';

const chatRoutes: FastifyPluginAsync = async (fastify) => {
  const chatRepository = new ChatRepository();

  // Create a new conversation
  fastify.post('/conversations', {
    schema: {
      description: 'Create a new conversation',
      tags: ['Chats'],
      body: Joi.object({
        type: Joi.string().valid('direct', 'group').required(),
        name: Joi.string().optional(),
        participants: Joi.array().items(Joi.string()).min(1).required(),
        participantPersonas: Joi.array().items(
          Joi.object({
            userId: Joi.string().required(),
            personaId: Joi.string().required()
          })
        ).required(),
        isEphemeral: Joi.boolean().default(false),
        ephemeralTtl: Joi.date().optional()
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
                type: { type: 'string' },
                name: { type: 'string' },
                participants: { type: 'array', items: { type: 'string' } },
                participantPersonas: { 
                  type: 'array', 
                  items: {
                    type: 'object',
                    properties: {
                      userId: { type: 'string' },
                      personaId: { type: 'string' }
                    }
                  }
                },
                isEphemeral: { type: 'boolean' },
                ephemeralTtl: { type: 'string', format: 'date-time' },
                lastMessageId: { type: 'string' },
                lastMessageContent: { type: 'string' },
                lastMessageAt: { type: 'string', format: 'date-time' },
                unreadCount: { type: 'number' },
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
      const { type, name, participants, participantPersonas, isEphemeral, ephemeralTtl } = req.body as any;
      
      const conversationData = {
        type,
        name,
        participants,
        participantPersonas,
        isEphemeral: isEphemeral || false,
        ephemeralTtl: ephemeralTtl ? new Date(ephemeralTtl) : undefined
      };
      
      const conversation = await chatRepository.createConversation(conversationData);
      
      res.status(201).send({ success: true, data: conversation });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get conversation by ID
  fastify.get('/conversations/:id', {
    schema: {
      description: 'Get a conversation by ID',
      tags: ['Chats'],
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
                type: { type: 'string' },
                name: { type: 'string' },
                participants: { type: 'array', items: { type: 'string' } },
                participantPersonas: { 
                  type: 'array', 
                  items: {
                    type: 'object',
                    properties: {
                      userId: { type: 'string' },
                      personaId: { type: 'string' }
                    }
                  }
                },
                isEphemeral: { type: 'boolean' },
                ephemeralTtl: { type: 'string', format: 'date-time' },
                lastMessageId: { type: 'string' },
                lastMessageContent: { type: 'string' },
                lastMessageAt: { type: 'string', format: 'date-time' },
                unreadCount: { type: 'number' },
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
      
      const conversation = await chatRepository.getConversationById(id);
      
      if (!conversation) {
        res.status(404).send({ success: false, message: 'Conversation not found' });
        return;
      }
      
      res.status(200).send({ success: true, data: conversation });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get conversations for a user
  fastify.get('/conversations', {
    schema: {
      description: 'Get conversations for a user',
      tags: ['Chats'],
      querystring: Joi.object({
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
                  type: { type: 'string' },
                  name: { type: 'string' },
                  participants: { type: 'array', items: { type: 'string' } },
                  participantPersonas: { 
                    type: 'array', 
                    items: {
                      type: 'object',
                      properties: {
                        userId: { type: 'string' },
                        personaId: { type: 'string' }
                      }
                    }
                  },
                  isEphemeral: { type: 'boolean' },
                  ephemeralTtl: { type: 'string', format: 'date-time' },
                  lastMessageId: { type: 'string' },
                  lastMessageContent: { type: 'string' },
                  lastMessageAt: { type: 'string', format: 'date-time' },
                  unreadCount: { type: 'number' },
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
      const { userId } = req.query as { userId: string };
      
      const conversations = await chatRepository.getConversationsByUserId(userId);
      
      res.status(200).send({ success: true, data: conversations });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Send a message
  fastify.post('/messages', {
    schema: {
      description: 'Send a message',
      tags: ['Chats'],
      body: Joi.object({
        conversationId: Joi.string().required(),
        senderId: Joi.string().required(),
        senderPersonaId: Joi.string().required(),
        recipientId: Joi.string().optional(),
        recipientPersonaId: Joi.string().optional(),
        groupId: Joi.string().optional(),
        type: Joi.string().valid('text', 'image', 'video', 'audio', 'file', 'location', 'contact', 'system').required(),
        content: Joi.string().max(10000).required(),
        mediaUrl: Joi.string().optional(),
        replyToMessageId: Joi.string().optional(),
        isEphemeral: Joi.boolean().default(false),
        ephemeralTtl: Joi.date().optional()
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
                conversationId: { type: 'string' },
                senderId: { type: 'string' },
                senderPersonaId: { type: 'string' },
                recipientId: { type: 'string' },
                recipientPersonaId: { type: 'string' },
                groupId: { type: 'string' },
                type: { type: 'string' },
                content: { type: 'string' },
                mediaUrl: { type: 'string' },
                replyToMessageId: { type: 'string' },
                isEphemeral: { type: 'boolean' },
                ephemeralTtl: { type: 'string', format: 'date-time' },
                status: { type: 'string' },
                reactions: { type: 'array', items: { type: 'object' } },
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
      const { 
        conversationId, senderId, senderPersonaId, recipientId, recipientPersonaId, 
        groupId, type, content, mediaUrl, replyToMessageId, isEphemeral, ephemeralTtl 
      } = req.body as any;
      
      const messageData = {
        conversationId,
        senderId,
        senderPersonaId,
        recipientId,
        recipientPersonaId,
        groupId,
        type,
        content,
        mediaUrl,
        replyToMessageId,
        isEphemeral: isEphemeral || false,
        ephemeralTtl: ephemeralTtl ? new Date(ephemeralTtl) : undefined
      };
      
      const message = await chatRepository.createMessage(messageData);
      
      res.status(201).send({ success: true, data: message });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get messages in a conversation
  fastify.get('/conversations/:conversationId/messages', {
    schema: {
      description: 'Get messages in a conversation',
      tags: ['Chats'],
      params: Joi.object({
        conversationId: Joi.string().required()
      }),
      querystring: Joi.object({
        limit: Joi.number().default(50),
        offset: Joi.number().default(0)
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
                  conversationId: { type: 'string' },
                  senderId: { type: 'string' },
                  senderPersonaId: { type: 'string' },
                  recipientId: { type: 'string' },
                  recipientPersonaId: { type: 'string' },
                  groupId: { type: 'string' },
                  type: { type: 'string' },
                  content: { type: 'string' },
                  mediaUrl: { type: 'string' },
                  replyToMessageId: { type: 'string' },
                  isEphemeral: { type: 'boolean' },
                  ephemeralTtl: { type: 'string', format: 'date-time' },
                  status: { type: 'string' },
                  reactions: { type: 'array', items: { type: 'object' } },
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
      const { conversationId } = req.params as { conversationId: string };
      const { limit = 50, offset = 0 } = req.query as { limit?: number, offset?: number };
      
      const messages = await chatRepository.getMessagesByConversationId(conversationId, limit, offset);
      
      res.status(200).send({ success: true, data: messages });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Mark conversation as read
  fastify.patch('/conversations/:conversationId/read', {
    schema: {
      description: 'Mark a conversation as read',
      tags: ['Chats'],
      params: Joi.object({
        conversationId: Joi.string().required()
      }),
      body: Joi.object({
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
      const { conversationId } = req.params as { conversationId: string };
      const { userId } = req.body as any;
      
      const success = await chatRepository.markConversationAsRead(conversationId, userId);
      
      if (success) {
        res.status(200).send({ success: true, message: 'Conversation marked as read' });
      } else {
        res.status(500).send({ success: false, message: 'Failed to mark conversation as read' });
      }
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Set typing indicator
  fastify.post('/typing', {
    schema: {
      description: 'Set typing indicator',
      tags: ['Chats'],
      body: Joi.object({
        userId: Joi.string().required(),
        conversationId: Joi.string().required(),
        isTyping: Joi.boolean().required()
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
                conversationId: { type: 'string' },
                isTyping: { type: 'boolean' },
                createdAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      }
    }
  }, async (req, res) => {
    try {
      const { userId, conversationId, isTyping } = req.body as any;
      
      const typingIndicator = await chatRepository.setTypingIndicator({
        userId,
        conversationId,
        isTyping
      });
      
      res.status(200).send({ success: true, data: typingIndicator });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });
};

export const chatRoutes = fp(chatRoutes);