import {
  ChatService,
  ChatServiceImpl,
} from "../../src/application/services/ChatService";
import { ConversationRepository } from "../../src/domain/repositories/ConversationRepository";
import { ConversationMemberRepository } from "../../src/domain/repositories/ConversationMemberRepository";
import { MessageRepository } from "../../src/domain/repositories/MessageRepository";
import { MessageStatusRepository } from "../../src/domain/repositories/MessageStatusRepository";
import { ConversationType } from "../../src/domain/models/Conversation";
import { MessageType } from "../../src/domain/models/Message";
import { SpamDetectionService } from "../../src/application/services/SpamDetectionService";
import { NotificationService } from "../../src/application/services/NotificationService";
import { EphemeralMessageService } from "../../src/application/services/EphemeralMessageService";

// Mock repositories
const mockConversationRepository: jest.Mocked<ConversationRepository> = {
  create: jest.fn(),
  findById: jest.fn(),
  findByCreatorId: jest.fn(),
  findByType: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  softDelete: jest.fn(),
  deleteByUserId: jest.fn(),
  exportByUserId: jest.fn(),
  findConversationsWithOldMessages: jest.fn(),
};

const mockConversationMemberRepository: jest.Mocked<ConversationMemberRepository> =
  {
    create: jest.fn(),
    findByConversationId: jest.fn(),
    findByUserId: jest.fn(),
    findByConversationIdAndUserId: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    deleteByConversationId: jest.fn(),
    deleteByUserId: jest.fn(),
    exportByUserId: jest.fn(),
  };

const mockMessageRepository: jest.Mocked<MessageRepository> = {
  create: jest.fn(),
  findById: jest.fn(),
  findByConversationId: jest.fn(),
  findByContentType: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  softDelete: jest.fn(),
  findExpiredMessages: jest.fn(),
  deleteByUserId: jest.fn(),
  exportByUserId: jest.fn(),
  archiveOldMessages: jest.fn(),
  searchMessages: jest.fn(),
};

const mockMessageStatusRepository: jest.Mocked<MessageStatusRepository> = {
  create: jest.fn(),
  findByMessageId: jest.fn(),
  findByUserId: jest.fn(),
  findByMessageIdAndUserId: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  findUndeliveredMessages: jest.fn(),
};

// Mock services
const mockSpamDetectionService: any = {
  detectSpam: jest.fn().mockResolvedValue({
    isSpam: false,
    confidence: 0,
    reasons: [],
  }),
  isUserMuted: jest.fn().mockReturnValue(false),
  getRemainingMuteTime: jest.fn().mockReturnValue(0),
};

const mockNotificationService: any = {
  sendPushNotification: jest.fn(),
  sendBulkPushNotifications: jest.fn(),
};

const mockEphemeralMessageService: any = {
  validateTtl: jest.fn(),
};

describe("ChatService Integration", () => {
  let chatService: ChatService;

  beforeEach(() => {
    chatService = new ChatServiceImpl(
      mockConversationRepository,
      mockConversationMemberRepository,
      mockMessageRepository,
      mockMessageStatusRepository,
      mockSpamDetectionService,
      mockNotificationService,
      mockEphemeralMessageService,
    );

    // Clear all mocks
    jest.clearAllMocks();
  });

  describe("createConversation", () => {
    it("should create a conversation and add creator as admin", async () => {
      const conversationId = "conv-123";
      const creatorId = "user-123";

      // Mock repository responses
      mockConversationRepository.create.mockResolvedValue({
        id: conversationId,
        type: ConversationType.DIRECT,
        creatorId,
        meta: {},
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      mockConversationMemberRepository.create.mockResolvedValue({
        id: "member-123",
        conversationId,
        userId: creatorId,
        role: "admin",
        joinedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const result = await chatService.createConversation(
        creatorId,
        ConversationType.DIRECT,
      );

      expect(result.id).toBe(conversationId);
      expect(mockConversationRepository.create).toHaveBeenCalled();
      expect(mockConversationMemberRepository.create).toHaveBeenCalledWith({
        conversationId,
        userId: creatorId,
        role: "admin",
        joinedAt: expect.any(Date),
      });
    });
  });

  describe("sendMessage", () => {
    it("should send a message when user is a member of the conversation", async () => {
      const conversationId = "conv-123";
      const senderId = "user-123";
      const messageId = "msg-123";

      // Mock repository responses
      mockConversationMemberRepository.findByConversationIdAndUserId.mockResolvedValue(
        {
          id: "member-123",
          conversationId,
          userId: senderId,
          role: "member",
          joinedAt: new Date(),
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      );
      
      mockConversationMemberRepository.findByConversationId.mockResolvedValue([
        {
          id: "member-123",
          conversationId,
          userId: senderId,
          role: "member",
          joinedAt: new Date(),
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ]);

      mockMessageRepository.create.mockResolvedValue({
        id: messageId,
        conversationId,
        senderId: "sender-123",
        sequenceNumber: 1,
        contentType: MessageType.TEXT,
        metadata: {},
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const result = await chatService.sendMessage(
        conversationId,
        senderId,
        MessageType.TEXT,
      );

      expect(result.id).toBe(messageId);
      expect(
        mockConversationMemberRepository.findByConversationIdAndUserId,
      ).toHaveBeenCalledWith(conversationId, senderId);
      expect(mockMessageRepository.create).toHaveBeenCalled();
    });

    it("should throw an error when user is not a member of the conversation", async () => {
      const conversationId = "conv-123";
      const senderId = "user-123";

      // Mock repository responses
      mockConversationMemberRepository.findByConversationIdAndUserId.mockResolvedValue(
        null,
      );

      await expect(
        chatService.sendMessage(conversationId, senderId, MessageType.TEXT),
      ).rejects.toThrow("User is not a member of this conversation");
    });
  });
});
