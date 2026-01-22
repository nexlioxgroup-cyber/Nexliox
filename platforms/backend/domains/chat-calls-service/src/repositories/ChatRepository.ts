import { Pool } from 'pg';
import { config } from '../config';
import { logger } from '../utils/logger';
import { Message, MessageReaction, Conversation, TypingIndicator } from '../models';

export class ChatRepository {
  private pool: Pool;

  constructor() {
    this.pool = new Pool({
      connectionString: config.DATABASE_URL,
      ssl: config.DATABASE_SSL ? { rejectUnauthorized: false } : false,
    });

    // Test the connection
    this.pool.on('connect', () => {
      logger.info('Connected to PostgreSQL database');
    });

    this.pool.on('error', (err) => {
      logger.error('Database connection error', err);
    });
  }

  async createConversation(conversationData: Omit<Conversation, 'id' | 'lastMessageId' | 'lastMessageContent' | 'lastMessageAt' | 'unreadCount' | 'createdAt' | 'updatedAt'>): Promise<Conversation> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO conversations (id, type, name, participants, participant_personas, is_ephemeral, ephemeral_ttl, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
        RETURNING id, type, name, participants, participant_personas as "participantPersonas", is_ephemeral as "isEphemeral", ephemeral_ttl as "ephemeralTtl", last_message_id as "lastMessageId", last_message_content as "lastMessageContent", last_message_at as "lastMessageAt", unread_count as "unreadCount", created_at as "createdAt", updated_at as "updatedAt"
      `;
      const values = [
        require('uuid').v4(),
        conversationData.type,
        conversationData.name,
        JSON.stringify(conversationData.participants),
        JSON.stringify(conversationData.participantPersonas),
        conversationData.isEphemeral,
        conversationData.ephemeralTtl
      ];

      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getConversationById(conversationId: string): Promise<Conversation | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, type, name, participants, participant_personas as "participantPersonas", is_ephemeral as "isEphemeral", ephemeral_ttl as "ephemeralTtl", last_message_id as "lastMessageId", last_message_content as "lastMessageContent", last_message_at as "lastMessageAt", unread_count as "unreadCount", created_at as "createdAt", updated_at as "updatedAt"
        FROM conversations
        WHERE id = $1
      `;
      const result = await client.query(query, [conversationId]);
      return result.rows.length > 0 ? result.rows[0] : null;
    } finally {
      client.release();
    }
  }

  async getConversationsByUserId(userId: string): Promise<Conversation[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, type, name, participants, participant_personas as "participantPersonas", is_ephemeral as "isEphemeral", ephemeral_ttl as "ephemeralTtl", last_message_id as "lastMessageId", last_message_content as "lastMessageContent", last_message_at as "lastMessageAt", unread_count as "unreadCount", created_at as "createdAt", updated_at as "updatedAt"
        FROM conversations
        WHERE $1 = ANY(participants)
        ORDER BY updated_at DESC
      `;
      const result = await client.query(query, [userId]);
      return result.rows;
    } finally {
      client.release();
    }
  }

  async createMessage(messageData: Omit<Message, 'id' | 'status' | 'reactions' | 'createdAt' | 'updatedAt'>): Promise<Message> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO messages (id, conversation_id, sender_id, sender_persona_id, recipient_id, recipient_persona_id, group_id, type, content, media_url, reply_to_message_id, is_ephemeral, ephemeral_ttl, status, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, 'sent', NOW(), NOW())
        RETURNING id, conversation_id as "conversationId", sender_id as "senderId", sender_persona_id as "senderPersonaId", recipient_id as "recipientId", recipient_persona_id as "recipientPersonaId", group_id as "groupId", type, content, media_url as "mediaUrl", reply_to_message_id as "replyToMessageId", is_ephemeral as "isEphemeral", ephemeral_ttl as "ephemeralTtl", status, created_at as "createdAt", updated_at as "updatedAt"
      `;
      const values = [
        require('uuid').v4(),
        messageData.conversationId,
        messageData.senderId,
        messageData.senderPersonaId,
        messageData.recipientId,
        messageData.recipientPersonaId,
        messageData.groupId,
        messageData.type,
        messageData.content,
        messageData.mediaUrl,
        messageData.replyToMessageId,
        messageData.isEphemeral,
        messageData.ephemeralTtl
      ];

      const result = await client.query(query, values);
      
      // Update conversation with last message info
      await this.updateConversationLastMessage(messageData.conversationId, result.rows[0]);
      
      return {
        ...result.rows[0],
        reactions: [] // Initialize with empty reactions array
      };
    } finally {
      client.release();
    }
  }

  private async updateConversationLastMessage(conversationId: string, message: Message): Promise<void> {
    const client = await this.pool.connect();
    try {
      const query = `
        UPDATE conversations
        SET last_message_id = $1, last_message_content = $2, last_message_at = $3, updated_at = NOW()
        WHERE id = $4
      `;
      await client.query(query, [message.id, message.content, message.createdAt, conversationId]);
    } finally {
      client.release();
    }
  }

  async getMessagesByConversationId(conversationId: string, limit: number = 50, offset: number = 0): Promise<Message[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, conversation_id as "conversationId", sender_id as "senderId", sender_persona_id as "senderPersonaId", recipient_id as "recipientId", recipient_persona_id as "recipientPersonaId", group_id as "groupId", type, content, media_url as "mediaUrl", reply_to_message_id as "replyToMessageId", is_ephemeral as "isEphemeral", ephemeral_ttl as "ephemeralTtl", status, created_at as "createdAt", updated_at as "updatedAt"
        FROM messages
        WHERE conversation_id = $1
        ORDER BY created_at DESC
        LIMIT $2 OFFSET $3
      `;
      const result = await client.query(query, [conversationId, limit, offset]);
      return result.rows.map(msg => ({ ...msg, reactions: [] })); // Initialize with empty reactions
    } finally {
      client.release();
    }
  }

  async getMessageById(messageId: string): Promise<Message | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, conversation_id as "conversationId", sender_id as "senderId", sender_persona_id as "senderPersonaId", recipient_id as "recipientId", recipient_persona_id as "recipientPersonaId", group_id as "groupId", type, content, media_url as "mediaUrl", reply_to_message_id as "replyToMessageId", is_ephemeral as "isEphemeral", ephemeral_ttl as "ephemeralTtl", status, created_at as "createdAt", updated_at as "updatedAt"
        FROM messages
        WHERE id = $1
      `;
      const result = await client.query(query, [messageId]);
      return result.rows.length > 0 ? { ...result.rows[0], reactions: [] } : null; // Initialize with empty reactions
    } finally {
      client.release();
    }
  }

  async addMessageReaction(reactionData: Omit<MessageReaction, 'id' | 'createdAt'>): Promise<MessageReaction> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO message_reactions (id, message_id, user_id, reaction_type, created_at)
        VALUES ($1, $2, $3, $4, NOW())
        ON CONFLICT (message_id, user_id) 
        DO UPDATE SET reaction_type = $4, created_at = NOW()
        RETURNING id, message_id as "messageId", user_id as "userId", reaction_type as "reactionType", created_at as "createdAt"
      `;
      const values = [
        require('uuid').v4(),
        reactionData.messageId,
        reactionData.userId,
        reactionData.reactionType
      ];

      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getReactionsByMessageId(messageId: string): Promise<MessageReaction[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, message_id as "messageId", user_id as "userId", reaction_type as "reactionType", created_at as "createdAt"
        FROM message_reactions
        WHERE message_id = $1
        ORDER BY created_at DESC
      `;
      const result = await client.query(query, [messageId]);
      return result.rows;
    } finally {
      client.release();
    }
  }

  async updateMessageStatus(messageId: string, status: 'sent' | 'delivered' | 'read' | 'failed'): Promise<boolean> {
    const client = await this.pool.connect();
    try {
      const query = `
        UPDATE messages
        SET status = $1, updated_at = NOW()
        WHERE id = $2
        RETURNING id
      `;
      const result = await client.query(query, [status, messageId]);
      return result.rows.length > 0;
    } finally {
      client.release();
    }
  }

  async markConversationAsRead(conversationId: string, userId: string): Promise<boolean> {
    const client = await this.pool.connect();
    try {
      // Update all unread messages in the conversation for this user to 'read' status
      const query = `
        UPDATE messages
        SET status = 'read', updated_at = NOW()
        WHERE conversation_id = $1 AND status != 'read' AND sender_id != $2
        RETURNING id
      `;
      const result = await client.query(query, [conversationId, userId]);
      return result.rowCount !== null && result.rowCount > 0;
    } finally {
      client.release();
    }
  }

  async setTypingIndicator(typingData: Omit<TypingIndicator, 'id' | 'createdAt'>): Promise<TypingIndicator> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO typing_indicators (id, user_id, conversation_id, is_typing, created_at)
        VALUES ($1, $2, $3, $4, NOW())
        ON CONFLICT (user_id, conversation_id) 
        DO UPDATE SET is_typing = $4, created_at = NOW()
        RETURNING id, user_id as "userId", conversation_id as "conversationId", is_typing as "isTyping", created_at as "createdAt"
      `;
      const values = [
        require('uuid').v4(),
        typingData.userId,
        typingData.conversationId,
        typingData.isTyping
      ];

      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getTypingIndicators(conversationId: string): Promise<TypingIndicator[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, user_id as "userId", conversation_id as "conversationId", is_typing as "isTyping", created_at as "createdAt"
        FROM typing_indicators
        WHERE conversation_id = $1 AND is_typing = true
      `;
      const result = await client.query(query, [conversationId]);
      return result.rows;
    } finally {
      client.release();
    }
  }

  async deleteExpiredMessages(): Promise<number> {
    const client = await this.pool.connect();
    try {
      const query = 'DELETE FROM messages WHERE is_ephemeral = true AND ephemeral_ttl <= NOW()';
      const result = await client.query(query);
      return result.rowCount || 0;
    } finally {
      client.release();
    }
  }
}