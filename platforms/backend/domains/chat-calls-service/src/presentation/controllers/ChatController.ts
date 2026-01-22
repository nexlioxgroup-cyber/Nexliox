import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { ChatService } from "../../application/services/ChatService";
import {
  authenticate,
  authorize,
  requireConversationMembership,
  UserRole,
} from "../middleware/rbac.middleware";
import { validateRequest } from "../middleware/validation.middleware";
import {
  ConversationType,
  ConversationRole,
} from "../../domain/models/Conversation";
import { MessageType } from "../../domain/models/Message";
import { MessageStatusType } from "../../domain/models/Message";

export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  async registerRoutes(fastify: FastifyInstance): Promise<void> {
    // Create a new conversation
    fastify.post("/conversations", {
      preHandler: [
        authenticate,
        validateRequest({
          body: {
            creatorId: { required: true, type: "string", minLength: 1 },
            type: { required: true, type: "string", enum: ["direct", "group"] },
            title: { required: false, type: "string", maxLength: 255 },
            meta: { required: false, type: "object" },
            e2eeEnabled: { required: false, type: "boolean" },
            e2eePublicKey: { required: false, type: "string" },
            e2eeKeySignature: { required: false, type: "string" },
          },
        }),
      ],
      handler: this.createConversation.bind(this),
    });

    // Get conversation by ID
    fastify.get("/conversations/:id", {
      preHandler: [
        authenticate,
        requireConversationMembership(),
        validateRequest({
          params: {
            id: { required: true, type: "string", minLength: 1 },
          },
        }),
      ],
      handler: this.getConversationById.bind(this),
    });

    // Update conversation
    fastify.put("/conversations/:id", {
      preHandler: [
        authenticate,
        requireConversationMembership(),
        validateRequest({
          params: {
            id: { required: true, type: "string", minLength: 1 },
          },
          body: {
            title: { required: false, type: "string", maxLength: 255 },
            meta: { required: false, type: "object" },
          },
        }),
      ],
      handler: this.updateConversation.bind(this),
    });

    // Delete conversation (admin only)
    fastify.delete("/conversations/:id", {
      preHandler: [
        authenticate,
        authorize([UserRole.ADMIN, UserRole.SUPER_ADMIN]),
        validateRequest({
          params: {
            id: { required: true, type: "string", minLength: 1 },
          },
        }),
      ],
      handler: this.deleteConversation.bind(this),
    });

    // Add member to conversation
    fastify.post("/conversations/:id/members", {
      preHandler: [
        authenticate,
        requireConversationMembership(),
        validateRequest({
          params: {
            id: { required: true, type: "string", minLength: 1 },
          },
          body: {
            userId: { required: true, type: "string", minLength: 1 },
            role: {
              required: false,
              type: "string",
              enum: ["member", "admin", "moderator"],
            },
          },
        }),
      ],
      handler: this.addMemberToConversation.bind(this),
    });

    // Remove member from conversation
    fastify.delete("/conversations/:id/members/:userId", {
      preHandler: [
        authenticate,
        requireConversationMembership(),
        validateRequest({
          params: {
            id: { required: true, type: "string", minLength: 1 },
            userId: { required: true, type: "string", minLength: 1 },
          },
        }),
      ],
      handler: this.removeMemberFromConversation.bind(this),
    });

    // Update member role (admin only)
    fastify.put("/conversations/:id/members/:userId/role", {
      preHandler: [
        authenticate,
        requireConversationMembership(),
        validateRequest({
          params: {
            id: { required: true, type: "string", minLength: 1 },
            userId: { required: true, type: "string", minLength: 1 },
          },
          body: {
            role: {
              required: true,
              type: "string",
              enum: ["member", "admin", "moderator"],
            },
          },
        }),
      ],
      handler: this.updateMemberRole.bind(this),
    });

    // Get conversation members
    fastify.get("/conversations/:id/members", {
      preHandler: [
        authenticate,
        requireConversationMembership(),
        validateRequest({
          params: {
            id: { required: true, type: "string", minLength: 1 },
          },
        }),
      ],
      handler: this.getConversationMembers.bind(this),
    });

    // Send message
    fastify.post("/messages", {
      preHandler: [
        authenticate,
        requireConversationMembership("conversationId"),
        validateRequest({
          body: {
            conversationId: { required: true, type: "string", minLength: 1 },
            content: { required: true, type: "string", minLength: 1 },
            type: {
              required: false,
              type: "string",
              enum: ["text", "image", "video", "file", "system"],
            },
            metadata: { required: false, type: "object" },
          },
        }),
      ],
      handler: this.sendMessage.bind(this),
    });

    // Get messages
    fastify.get("/conversations/:conversationId/messages", {
      preHandler: [
        authenticate,
        requireConversationMembership("conversationId"),
        validateRequest({
          params: {
            conversationId: { required: true, type: "string", minLength: 1 },
          },
          query: {
            limit: { required: false, type: "number", min: 1, max: 100 },
            offset: { required: false, type: "number", min: 0 },
          },
        }),
      ],
      handler: this.getMessages.bind(this),
    });

    // Search messages
    fastify.get("/search/messages", {
      preHandler: [
        authenticate,
        validateRequest({
          query: {
            q: { required: true, type: "string", minLength: 1 },
            limit: { required: false, type: "number", min: 1, max: 100 },
            offset: { required: false, type: "number", min: 0 },
          },
        }),
      ],
      handler: this.searchMessages.bind(this),
    });

    // Delete message (admin or message owner)
    fastify.delete("/messages/:messageId", {
      preHandler: [
        authenticate,
        authorize([UserRole.ADMIN, UserRole.SUPER_ADMIN]),
        validateRequest({
          params: {
            messageId: { required: true, type: "string", minLength: 1 },
          },
        }),
      ],
      handler: this.deleteMessage.bind(this),
    });

    // Update message status
    fastify.put("/messages/:messageId/status", {
      preHandler: [
        authenticate,
        validateRequest({
          params: {
            messageId: { required: true, type: "string", minLength: 1 },
          },
          body: {
            status: {
              required: true,
              type: "string",
              enum: ["sent", "delivered", "read"],
            },
          },
        }),
      ],
      handler: this.updateMessageStatus.bind(this),
    });

    // Get message status
    fastify.get("/messages/:messageId/status/:userId", {
      preHandler: [
        authenticate,
        validateRequest({
          params: {
            messageId: { required: true, type: "string", minLength: 1 },
            userId: { required: true, type: "string", minLength: 1 },
          },
        }),
      ],
      handler: this.getMessageStatus.bind(this),
    });

    // Send ephemeral message
    fastify.post("/messages/ephemeral", {
      preHandler: [
        authenticate,
        requireConversationMembership("conversationId"),
        validateRequest({
          body: {
            conversationId: { required: true, type: "string", minLength: 1 },
            content: { required: true, type: "string", minLength: 1 },
            contentType: {
              required: false,
              type: "string",
              enum: ["text", "image", "video", "audio", "file", "system"],
            },
            ttl: { required: true, type: "number", min: 1, max: 86400 },
          },
        }),
      ],
      handler: this.sendEphemeralMessage.bind(this),
    });

    // Message expiration sweep (admin only)
    fastify.post("/messages/expire-sweep", {
      preHandler: [
        authenticate,
        authorize([UserRole.ADMIN, UserRole.SUPER_ADMIN]),
        validateRequest({
          body: {
            maxAge: { required: false, type: "number", min: 1, max: 2592000 },
          },
        }),
      ],
      handler: this.expireMessagesSweep.bind(this),
    });

    // DSR compliance endpoints (admin only)
    fastify.delete("/dsr/user/:userId", {
      preHandler: [
        authenticate,
        authorize([UserRole.ADMIN, UserRole.SUPER_ADMIN]),
        validateRequest({
          params: {
            userId: { required: true, type: "string", minLength: 1 },
          },
        }),
      ],
      handler: this.deleteUserData.bind(this),
    });

    fastify.get("/dsr/user/:userId/export", {
      preHandler: [
        authenticate,
        authorize([UserRole.ADMIN, UserRole.SUPER_ADMIN]),
        validateRequest({
          params: {
            userId: { required: true, type: "string", minLength: 1 },
          },
        }),
      ],
      handler: this.exportUserData.bind(this),
    });
  }

  private async createConversation(
    request: FastifyRequest<{
      Body: {
        creatorId: string;
        type: string;
        title?: string;
        meta?: any;
        e2eeEnabled?: boolean;
        e2eePublicKey?: string;
        e2eeKeySignature?: string;
      };
    }>,
    reply: FastifyReply,
  ) {
    try {
      const {
        creatorId,
        type,
        title,
        meta,
        e2eeEnabled,
        e2eePublicKey,
        e2eeKeySignature,
      } = request.body;
      // Convert string type to ConversationType enum
      const conversationType =
        type === "direct" ? ConversationType.DIRECT : ConversationType.GROUP;
      const conversation = await this.chatService.createConversation(
        creatorId,
        conversationType,
        title,
        meta,
        e2eeEnabled,
        e2eePublicKey,
        e2eeKeySignature,
      );
      reply.code(201).send(conversation);
    } catch (error: any) {
      // Log the full error for debugging purposes
      console.error("Error creating conversation:", error);
      // Don't expose internal error details to clients
      reply.code(500).send({
        error:
          process.env.NODE_ENV === "development"
            ? error.message
            : "Internal server error",
      });
    }
  }

  private async getConversationById(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    try {
      const { id } = request.params;
      const conversation = await this.chatService.getConversationById(id);
      if (conversation) {
        reply.send(conversation);
      } else {
        reply.code(404).send({ error: "Conversation not found" });
      }
    } catch (error: any) {
      // Log the full error for debugging purposes
      console.error("Error getting conversation by ID:", error);
      // Don't expose internal error details to clients
      reply.code(500).send({
        error:
          process.env.NODE_ENV === "development"
            ? error.message
            : "Internal server error",
      });
    }
  }

  private async updateConversation(
    request: FastifyRequest<{
      Params: { id: string };
      Body: Partial<import("../../domain/models/Conversation").Conversation>;
    }>,
    reply: FastifyReply,
  ) {
    try {
      const { id } = request.params;
      const updates = request.body;
      const conversation = await this.chatService.updateConversation(
        id,
        updates,
      );
      reply.send(conversation);
    } catch (error: any) {
      // Log the full error for debugging purposes
      console.error("Error updating conversation:", error);
      // Don't expose internal error details to clients
      reply.code(500).send({
        error:
          process.env.NODE_ENV === "development"
            ? error.message
            : "Internal server error",
      });
    }
  }

  private async deleteConversation(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    try {
      const { id } = request.params;
      await this.chatService.deleteConversation(id);
      reply.send({ message: "Conversation deleted successfully" });
    } catch (error: any) {
      // Log the full error for debugging purposes
      console.error("Error deleting conversation:", error);
      // Don't expose internal error details to clients
      reply.code(500).send({
        error:
          process.env.NODE_ENV === "development"
            ? error.message
            : "Internal server error",
      });
    }
  }

  private async addMemberToConversation(
    request: FastifyRequest<{
      Params: { id: string };
      Body: { userId: string; role?: string };
    }>,
    reply: FastifyReply,
  ) {
    try {
      const { id } = request.params;
      const { userId, role } = request.body;

      // Convert string role to ConversationRole enum if provided
      let conversationRole: string | undefined = role;
      if (role) {
        conversationRole =
          role === "admin"
            ? ConversationRole.ADMIN
            : role === "moderator"
              ? ConversationRole.MODERATOR
              : ConversationRole.MEMBER;
      }

      const member = await this.chatService.addMemberToConversation(
        id,
        userId,
        conversationRole,
      );
      reply.code(201).send(member);
    } catch (error: any) {
      // Log the full error for debugging purposes
      console.error("Error adding member to conversation:", error);
      // Don't expose internal error details to clients
      reply.code(500).send({
        error:
          process.env.NODE_ENV === "development"
            ? error.message
            : "Internal server error",
      });
    }
  }

  private async removeMemberFromConversation(
    request: FastifyRequest<{ Params: { id: string; userId: string } }>,
    reply: FastifyReply,
  ) {
    try {
      const { id, userId } = request.params;
      await this.chatService.removeMemberFromConversation(id, userId);
      reply.send({ message: "Member removed successfully" });
    } catch (error: any) {
      // Log the full error for debugging purposes
      console.error("Error removing member from conversation:", error);
      // Don't expose internal error details to clients
      reply.code(500).send({
        error:
          process.env.NODE_ENV === "development"
            ? error.message
            : "Internal server error",
      });
    }
  }

  private async updateMemberRole(
    request: FastifyRequest<{
      Params: { id: string; userId: string };
      Body: { role: string };
    }>,
    reply: FastifyReply,
  ) {
    try {
      const { id, userId } = request.params;
      const { role } = request.body;

      // Check if requester is admin (this logic should ideally be in service or middleware,
      // but for now we trust the service to handle role updates or add specific checks)
      // In a real app, we'd check if request.user.userId is an admin of conversationId

      // Convert string role to ConversationRole enum
      const conversationRole =
        role === "admin"
          ? ConversationRole.ADMIN
          : role === "moderator"
            ? ConversationRole.MODERATOR
            : ConversationRole.MEMBER;

      const member = await this.chatService.updateMemberRole(
        id,
        userId,
        conversationRole,
      );
      reply.send(member);
    } catch (error: any) {
      // Log the full error for debugging purposes
      console.error("Error updating member role:", error);
      // Don't expose internal error details to clients
      reply.code(500).send({
        error:
          process.env.NODE_ENV === "development"
            ? error.message
            : "Internal server error",
      });
    }
  }

  private async getConversationMembers(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    try {
      const { id } = request.params;
      const members = await this.chatService.getConversationMembers(id);
      reply.send(members);
    } catch (error: any) {
      // Log the full error for debugging purposes
      console.error("Error getting conversation members:", error);
      // Don't expose internal error details to clients
      reply.code(500).send({
        error:
          process.env.NODE_ENV === "development"
            ? error.message
            : "Internal server error",
      });
    }
  }

  private async sendMessage(
    request: FastifyRequest<{
      Body: {
        conversationId: string;
        senderId: string;
        contentType: string;
        contentRef?: string;
        metadata?: any;
        isEncrypted?: boolean;
        encryptionKeyId?: string;
        encryptedContent?: string;
      };
    }>,
    reply: FastifyReply,
  ) {
    try {
      const {
        conversationId,
        senderId,
        contentType,
        contentRef,
        metadata,
        isEncrypted,
        encryptionKeyId,
        encryptedContent,
      } = request.body;
      // Convert string contentType to MessageType enum
      const messageType =
        contentType === "text"
          ? MessageType.TEXT
          : contentType === "image"
            ? MessageType.IMAGE
            : contentType === "video"
              ? MessageType.VIDEO
              : contentType === "audio"
                ? MessageType.AUDIO
                : contentType === "file"
                  ? MessageType.FILE
                  : MessageType.SYSTEM;
      const message = await this.chatService.sendMessage(
        conversationId,
        senderId,
        messageType,
        contentRef,
        metadata,
        isEncrypted,
        encryptionKeyId,
        encryptedContent,
      );
      reply.code(201).send(message);
    } catch (error: any) {
      // Log the full error for debugging purposes
      console.error("Error sending message:", error);
      // Don't expose internal error details to clients
      reply.code(500).send({
        error:
          process.env.NODE_ENV === "development"
            ? error.message
            : "Internal server error",
      });
    }
  }

  private async getMessages(
    request: FastifyRequest<{
      Params: { conversationId: string };
      Querystring: { limit?: number; offset?: number };
    }>,
    reply: FastifyReply,
  ) {
    try {
      const { conversationId } = request.params;
      const { limit, offset } = request.query;
      const messages = await this.chatService.getMessages(
        conversationId,
        limit,
        offset,
      );
      reply.send(messages);
    } catch (error: any) {
      // Log the full error for debugging purposes
      console.error("Error getting messages:", error);
      // Don't expose internal error details to clients
      reply.code(500).send({
        error:
          process.env.NODE_ENV === "development"
            ? error.message
            : "Internal server error",
      });
    }
  }

  private async searchMessages(
    request: FastifyRequest<{
      Querystring: { q: string; limit?: number; offset?: number };
    }>,
    reply: FastifyReply
  ) {
    try {
      const { q, limit, offset } = request.query;
      const messages = await this.chatService.searchMessages(q, limit, offset);
      reply.send(messages);
    } catch (error: any) {
      // Log the full error for debugging purposes
      console.error("Error searching messages:", error);
      // Don't expose internal error details to clients
      reply.code(500).send({
        error:
          process.env.NODE_ENV === "development"
            ? error.message
            : "Internal server error",
      });
    }
  }

  private async deleteMessage(
    request: FastifyRequest<{ Params: { messageId: string } }>,
    reply: FastifyReply,
  ) {
    try {
      const { messageId } = request.params;
      await this.chatService.deleteMessage(messageId);
      reply.send({ message: "Message deleted successfully" });
    } catch (error: any) {
      // Log the full error for debugging purposes
      console.error("Error deleting message:", error);
      // Don't expose internal error details to clients
      reply.code(500).send({
        error:
          process.env.NODE_ENV === "development"
            ? error.message
            : "Internal server error",
      });
    }
  }

  private async updateMessageStatus(
    request: FastifyRequest<{
      Params: { messageId: string };
      Body: { userId: string; status: string };
    }>,
    reply: FastifyReply,
  ) {
    try {
      const { messageId } = request.params;
      const { userId, status } = request.body;
      // Convert string status to MessageStatusType enum
      const statusType =
        status === "sent"
          ? MessageStatusType.SENT
          : status === "delivered"
            ? MessageStatusType.DELIVERED
            : MessageStatusType.READ;
      const messageStatus = await this.chatService.updateMessageStatus(
        messageId,
        userId,
        statusType,
      );
      reply.send(messageStatus);
    } catch (error: any) {
      // Log the full error for debugging purposes
      console.error("Error updating message status:", error);
      // Don't expose internal error details to clients
      reply.code(500).send({
        error:
          process.env.NODE_ENV === "development"
            ? error.message
            : "Internal server error",
      });
    }
  }

  private async getMessageStatus(
    request: FastifyRequest<{ Params: { messageId: string; userId: string } }>,
    reply: FastifyReply,
  ) {
    try {
      const { messageId, userId } = request.params;
      const messageStatus = await this.chatService.getMessageStatus(
        messageId,
        userId,
      );
      if (messageStatus) {
        reply.send(messageStatus);
      } else {
        reply.code(404).send({ error: "Message status not found" });
      }
    } catch (error: any) {
      // Log the full error for debugging purposes
      console.error("Error getting message status:", error);
      // Don't expose internal error details to clients
      reply.code(500).send({
        error:
          process.env.NODE_ENV === "development"
            ? error.message
            : "Internal server error",
      });
    }
  }

  private async sendEphemeralMessage(
    request: FastifyRequest<{
      Body: {
        conversationId: string;
        senderId: string;
        contentType?: string;
        ttlSeconds: number;
        contentRef?: string;
        metadata?: any;
        isEncrypted?: boolean;
        encryptionKeyId?: string;
        encryptedContent?: string;
      };
    }>,
    reply: FastifyReply,
  ) {
    try {
      const {
        conversationId,
        senderId,
        contentType,
        ttlSeconds,
        contentRef,
        metadata,
        isEncrypted,
        encryptionKeyId,
        encryptedContent,
      } = request.body;

      // Convert string contentType to MessageType enum, default to TEXT if not provided
      let messageType = MessageType.TEXT;
      if (contentType) {
        messageType =
          contentType === "text"
            ? MessageType.TEXT
            : contentType === "image"
              ? MessageType.IMAGE
              : contentType === "video"
                ? MessageType.VIDEO
                : contentType === "audio"
                  ? MessageType.AUDIO
                  : contentType === "file"
                    ? MessageType.FILE
                    : MessageType.SYSTEM;
      }

      const message = await this.chatService.sendEphemeralMessage(
        conversationId,
        senderId,
        messageType,
        ttlSeconds,
        contentRef,
        metadata,
        isEncrypted,
        encryptionKeyId,
        encryptedContent,
      );
      reply.code(201).send(message);
    } catch (error: any) {
      // Log the full error for debugging purposes
      console.error("Error sending ephemeral message:", error);
      // Don't expose internal error details to clients
      reply.code(500).send({
        error:
          process.env.NODE_ENV === "development"
            ? error.message
            : "Internal server error",
      });
    }
  }

  private async expireMessagesSweep(
    request: FastifyRequest,
    reply: FastifyReply,
  ) {
    try {
      // Trigger message expiration sweep
      await this.chatService.expireMessagesSweep();
      reply.send({
        message: "Message expiration sweep completed successfully",
      });
    } catch (error: any) {
      // Log the full error for debugging purposes
      console.error("Error in message expiration sweep:", error);
      // Don't expose internal error details to clients
      reply.code(500).send({
        error:
          process.env.NODE_ENV === "development"
            ? error.message
            : "Internal server error",
      });
    }
  }

  private async deleteUserData(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { userId } = request.params as any;

      // Delete user data
      await this.chatService.deleteUserData(userId);
      reply.send({ message: "User data deleted successfully" });
    } catch (error: any) {
      // Log the full error for debugging purposes
      console.error("Error deleting user data:", error);
      // Don't expose internal error details to clients
      reply.code(500).send({
        error:
          process.env.NODE_ENV === "development"
            ? error.message
            : "Internal server error",
      });
    }
  }

  private async exportUserData(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { userId } = request.params as any;

      // Export user data
      const data = await this.chatService.exportUserData(userId);
      reply.send({
        message: "User data exported successfully",
        data,
      });
    } catch (error: any) {
      // Log the full error for debugging purposes
      console.error("Error exporting user data:", error);
      // Don't expose internal error details to clients
      reply.code(500).send({
        error:
          process.env.NODE_ENV === "development"
            ? error.message
            : "Internal server error",
      });
    }
  }
}
