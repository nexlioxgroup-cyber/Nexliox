import { ChatServiceImpl } from "../../src/application/services/ChatService";
import {
  Conversation,
  ConversationType,
} from "../../src/domain/models/Conversation";
import { ConversationMember } from "../../src/domain/models/ConversationMember";
import {
  Message,
  MessageType,
  MessageStatus,
  MessageStatusType,
} from "../../src/domain/models/Message";
import { ConversationRepository } from "../../src/domain/repositories/ConversationRepository";
import { ConversationMemberRepository } from "../../src/domain/repositories/ConversationMemberRepository";
import { MessageRepository } from "../../src/domain/repositories/MessageRepository";
import { MessageStatusRepository } from "../../src/domain/repositories/MessageStatusRepository";
import { SpamDetectionService } from "../../src/application/services/SpamDetectionService";
import { NotificationService } from "../../src/application/services/NotificationService";
import { EphemeralMessageService } from "../../src/application/services/EphemeralMessageService";

// Mock repository implementations for e2e test
class MockConversationRepository implements ConversationRepository {
  private conversations: Conversation[] = [];

  async create(
    conversation: Omit<Conversation, "id" | "createdAt" | "updatedAt">,
  ): Promise<Conversation> {
    const newConversation: Conversation = {
      id: `conv-${this.conversations.length + 1}`,
      type: conversation.type,
      title: conversation.title,
      creatorId: conversation.creatorId,
      meta: conversation.meta || {},
      e2eeEnabled: conversation.e2eeEnabled,
      e2eePublicKey: conversation.e2eePublicKey,
      e2eeKeySignature: conversation.e2eeKeySignature,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.conversations.push(newConversation);
    return newConversation;
  }

  async findById(id: string): Promise<Conversation | null> {
    return this.conversations.find((c) => c.id === id) || null;
  }

  async findByCreatorId(creatorId: string): Promise<Conversation[]> {
    return this.conversations.filter((c) => c.creatorId === creatorId);
  }

  async findByType(type: ConversationType): Promise<Conversation[]> {
    return this.conversations.filter((c) => c.type === type);
  }

  async update(
    id: string,
    updates: Partial<Conversation>,
  ): Promise<Conversation> {
    const conversation = this.conversations.find((c) => c.id === id);
    if (!conversation) throw new Error("Conversation not found");

    Object.assign(conversation, updates);
    conversation.updatedAt = new Date();
    return conversation;
  }

  async delete(id: string): Promise<void> {
    const index = this.conversations.findIndex((c) => c.id === id);
    if (index !== -1) {
      this.conversations.splice(index, 1);
    }
  }

  async softDelete(id: string): Promise<void> {
    const index = this.conversations.findIndex((c) => c.id === id);
    if (index !== -1) {
      this.conversations[index].deletedAt = new Date();
    }
  }

  async deleteByUserId(userId: string): Promise<void> {
    // For testing purposes, we'll just clear all conversations
    this.conversations = [];
  }

  async exportByUserId(userId: string): Promise<Conversation[]> {
    // For testing purposes, we'll return all conversations
    return [...this.conversations];
  }

  async findConversationsWithOldMessages(
    cutoffDate: Date,
    minMessageCount: number,
  ): Promise<Conversation[]> {
    // For testing purposes, we'll return all conversations
    return [...this.conversations];
  }
}

class MockConversationMemberRepository implements ConversationMemberRepository {
  private members: ConversationMember[] = [];

  async create(
    member: Omit<ConversationMember, "id" | "createdAt" | "updatedAt">,
  ): Promise<ConversationMember> {
    const newMember: ConversationMember = {
      id: `member-${this.members.length + 1}`,
      conversationId: member.conversationId,
      userId: member.userId,
      role: member.role,
      joinedAt: member.joinedAt,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.members.push(newMember);
    return newMember;
  }

  async findByConversationId(
    conversationId: string,
  ): Promise<ConversationMember[]> {
    return this.members.filter((m) => m.conversationId === conversationId);
  }

  async findByUserId(userId: string): Promise<ConversationMember[]> {
    return this.members.filter((m) => m.userId === userId);
  }

  async findByConversationIdAndUserId(
    conversationId: string,
    userId: string,
  ): Promise<ConversationMember | null> {
    return (
      this.members.find(
        (m) => m.conversationId === conversationId && m.userId === userId,
      ) || null
    );
  }

  async update(
    id: string,
    updates: Partial<ConversationMember>,
  ): Promise<ConversationMember> {
    const member = this.members.find((m) => m.id === id);
    if (!member) throw new Error("Member not found");

    Object.assign(member, updates);
    member.updatedAt = new Date();
    return member;
  }

  async delete(id: string): Promise<void> {
    const index = this.members.findIndex((m) => m.id === id);
    if (index !== -1) {
      this.members.splice(index, 1);
    }
  }

  async deleteByConversationId(conversationId: string): Promise<void> {
    this.members = this.members.filter(
      (m) => m.conversationId !== conversationId,
    );
  }

  async deleteByUserId(userId: string): Promise<void> {
    // For testing purposes, we'll just clear all members
    this.members = [];
  }

  async exportByUserId(userId: string): Promise<ConversationMember[]> {
    // For testing purposes, we'll return all members
    return [...this.members];
  }
}

class MockMessageRepository implements MessageRepository {
  private messages: Message[] = [];

  async create(
    message: Omit<Message, "id" | "createdAt" | "updatedAt" | "sequenceNumber">,
  ): Promise<Message> {
    const newMessage: Message = {
      id: `msg-${this.messages.length + 1}`,
      conversationId: message.conversationId,
      senderId: message.senderId,
      sequenceNumber: this.messages.filter(m => m.conversationId === message.conversationId).length + 1,
      contentType: message.contentType,
      contentRef: message.contentRef,
      metadata: message.metadata || {},
      isEncrypted: message.isEncrypted,
      encryptionKeyId: message.encryptionKeyId,
      encryptedContent: message.encryptedContent,
      expiresAt: message.expiresAt,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.messages.push(newMessage);
    return newMessage;
  }

  async findById(id: string): Promise<Message | null> {
    return this.messages.find((m) => m.id === id) || null;
  }

  async findByConversationId(
    conversationId: string,
    limit?: number,
    offset?: number,
  ): Promise<Message[]> {
    let messages = this.messages.filter(
      (m) => m.conversationId === conversationId,
    );

    if (offset) {
      messages = messages.slice(offset);
    }

    if (limit) {
      messages = messages.slice(0, limit);
    }

    return messages;
  }

  async findByContentType(contentType: MessageType): Promise<Message[]> {
    return this.messages.filter((m) => m.contentType === contentType);
  }

  async searchMessages(query: string, limit?: number, offset?: number): Promise<Message[]> {
    // Simple implementation for testing - search in metadata content
    let messages = this.messages.filter((m) =>
      m.metadata && typeof m.metadata === 'object' && 
      m.metadata.content && typeof m.metadata.content === 'string' &&
      m.metadata.content.includes(query)
    );

    if (offset) {
      messages = messages.slice(offset);
    }

    if (limit) {
      messages = messages.slice(0, limit);
    }

    return messages;
  }

  async update(id: string, updates: Partial<Message>): Promise<Message> {
    const message = this.messages.find((m) => m.id === id);
    if (!message) throw new Error("Message not found");

    Object.assign(message, updates);
    message.updatedAt = new Date();
    return message;
  }

  async delete(id: string): Promise<void> {
    const index = this.messages.findIndex((m) => m.id === id);
    if (index !== -1) {
      this.messages.splice(index, 1);
    }
  }

  async softDelete(id: string): Promise<void> {
    const index = this.messages.findIndex((m) => m.id === id);
    if (index !== -1) {
      this.messages[index].deletedAt = new Date();
    }
  }

  async findExpiredMessages(limit?: number): Promise<Message[]> {
    const now = new Date();
    let expiredMessages = this.messages.filter(
      (m) => m.expiresAt && m.expiresAt < now
    );
    
    if (limit) {
      expiredMessages = expiredMessages.slice(0, limit);
    }
    
    return expiredMessages;
  }

  async deleteByUserId(userId: string): Promise<void> {
    // For testing purposes, we'll just clear all messages
    this.messages = [];
  }

  async exportByUserId(userId: string): Promise<Message[]> {
    // For testing purposes, we'll return all messages
    return [...this.messages];
  }

  async archiveOldMessages(conversationId: string, cutoffDate: Date): Promise<number> {
    // For testing purposes, we'll just count messages that would be archived
    const count = this.messages.filter(
      (m) => m.conversationId === conversationId && m.createdAt < cutoffDate
    ).length;
    
    return count;
  }
}

class MockMessageStatusRepository implements MessageStatusRepository {
  private statuses: MessageStatus[] = [];

  async create(
    status: Omit<MessageStatus, "id" | "createdAt" | "updatedAt">,
  ): Promise<MessageStatus> {
    const newStatus: MessageStatus = {
      id: `status-${this.statuses.length + 1}`,
      messageId: status.messageId,
      userId: status.userId,
      status: status.status,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.statuses.push(newStatus);
    return newStatus;
  }

  async findByMessageId(messageId: string): Promise<MessageStatus[]> {
    return this.statuses.filter((s) => s.messageId === messageId);
  }

  async findByUserId(userId: string): Promise<MessageStatus[]> {
    return this.statuses.filter((s) => s.userId === userId);
  }

  async findByMessageIdAndUserId(
    messageId: string,
    userId: string,
  ): Promise<MessageStatus | null> {
    return (
      this.statuses.find(
        (s) => s.messageId === messageId && s.userId === userId,
      ) || null
    );
  }

  async findUndeliveredMessages(
    limit?: number,
  ): Promise<Array<{ messageId: string; userId: string }>> {
    // For testing purposes, we'll return an empty array
    return [];
  }

  async update(
    id: string,
    updates: Partial<MessageStatus>,
  ): Promise<MessageStatus> {
    const status = this.statuses.find((s) => s.id === id);
    if (!status) throw new Error("Status not found");

    Object.assign(status, updates);
    status.updatedAt = new Date();
    return status;
  }

  async delete(id: string): Promise<void> {
    const index = this.statuses.findIndex((s) => s.id === id);
    if (index !== -1) {
      this.statuses.splice(index, 1);
    }
  }
}

// Mock services
const mockSpamDetectionService: jest.Mocked<SpamDetectionService> = {
  detectSpam: jest.fn().mockResolvedValue({ isSpam: false, reasons: [] }),
  isUserMuted: jest.fn().mockReturnValue(false),
  getRemainingMuteTime: jest.fn().mockReturnValue(0),
} as any;

const mockNotificationService: jest.Mocked<NotificationService> = {
  sendPushNotification: jest.fn().mockResolvedValue(undefined),
} as any;

const mockEphemeralMessageService: jest.Mocked<EphemeralMessageService> = {
  createEphemeralBlob: jest.fn().mockResolvedValue({ id: "blob-id", url: "blob-url" }),
  cleanupExpiredMessages: jest.fn().mockResolvedValue(undefined),
} as any;

describe("Chat & Calls Service End-to-End Flow", () => {
  let chatService: ChatServiceImpl;
  let mockConversationRepository: MockConversationRepository;
  let mockConversationMemberRepository: MockConversationMemberRepository;
  let mockMessageRepository: MockMessageRepository;
  let mockMessageStatusRepository: MockMessageStatusRepository;

  beforeEach(() => {
    mockConversationRepository = new MockConversationRepository();
    mockConversationMemberRepository = new MockConversationMemberRepository();
    mockMessageRepository = new MockMessageRepository();
    mockMessageStatusRepository = new MockMessageStatusRepository();

    chatService = new ChatServiceImpl(
      mockConversationRepository,
      mockConversationMemberRepository,
      mockMessageRepository,
      mockMessageStatusRepository,
      mockSpamDetectionService,
      mockNotificationService,
      mockEphemeralMessageService,
    );
  });

  describe("Complete Chat Flow", () => {
    it("should complete the full chat flow from conversation creation to message exchange", async () => {
      const creatorId = "user-1";
      const memberId = "user-2";

      // Step 1: Create a conversation
      const conversation = await chatService.createConversation(
        creatorId,
        ConversationType.DIRECT,
        "Test Conversation",
        { topic: "Testing" },
      );

      expect(conversation).toBeDefined();
      expect(conversation.type).toBe(ConversationType.DIRECT);
      expect(conversation.creatorId).toBe(creatorId);
      expect(conversation.title).toBe("Test Conversation");

      // Step 2: Add a member to the conversation
      const member = await chatService.addMemberToConversation(
        conversation.id,
        memberId,
        "member",
      );

      expect(member).toBeDefined();
      expect(member.conversationId).toBe(conversation.id);
      expect(member.userId).toBe(memberId);
      expect(member.role).toBe("member");

      // Step 3: Send a message
      const message = await chatService.sendMessage(
        conversation.id,
        creatorId,
        MessageType.TEXT,
        undefined,
        { content: "Hello, World!" },
      );

      expect(message).toBeDefined();
      expect(message.conversationId).toBe(conversation.id);
      expect(message.senderId).toBe(creatorId);
      expect(message.contentType).toBe(MessageType.TEXT);
      expect(message.metadata.content).toBe("Hello, World!");

      // Step 4: Retrieve messages
      const messages = await chatService.getMessages(conversation.id);
      expect(messages.length).toBe(1);
      expect(messages[0].id).toBe(message.id);

      // Step 5: Update message status (mark as read)
      const messageStatus = await chatService.updateMessageStatus(
        message.id,
        memberId,
        MessageStatusType.READ,
      );

      expect(messageStatus).toBeDefined();
      expect(messageStatus.messageId).toBe(message.id);
      expect(messageStatus.userId).toBe(memberId);
      expect(messageStatus.status).toBe(MessageStatusType.READ);

      // Step 6: Verify message status
      const retrievedStatus = await chatService.getMessageStatus(
        message.id,
        memberId,
      );
      expect(retrievedStatus).toBeDefined();
      expect(retrievedStatus?.id).toBe(messageStatus.id);
      expect(retrievedStatus?.status).toBe(MessageStatusType.READ);
    });
  });

  describe("Ephemeral Message Flow", () => {
    it("should handle ephemeral messages correctly", async () => {
      const creatorId = "user-3";
      const memberId = "user-4";

      // Step 1: Create a conversation
      const conversation = await chatService.createConversation(
        creatorId,
        ConversationType.DIRECT,
      );

      // Step 2: Add a member to the conversation
      await chatService.addMemberToConversation(
        conversation.id,
        memberId,
        "member",
      );

      // Step 3: Send an ephemeral message
      const ttlSeconds = 30;
      const ephemeralMessage = await chatService.sendEphemeralMessage(
        conversation.id,
        creatorId,
        MessageType.TEXT,
        ttlSeconds,
        undefined,
        { content: "This is a secret message!" },
      );

      expect(ephemeralMessage).toBeDefined();
      expect(ephemeralMessage.conversationId).toBe(conversation.id);
      expect(ephemeralMessage.senderId).toBe(creatorId);
      expect(ephemeralMessage.contentType).toBe(MessageType.TEXT);
      expect(ephemeralMessage.metadata.content).toBe(
        "This is a secret message!",
      );
      expect(ephemeralMessage.expiresAt).toBeDefined();
    });
  });
});
