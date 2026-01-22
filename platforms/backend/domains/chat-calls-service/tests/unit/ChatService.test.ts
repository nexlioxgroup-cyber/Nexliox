import { ChatServiceImpl } from "../../src/application/services/ChatService";
import { ConversationType } from "../../src/domain/models/Conversation";
import {
  MessageType,
  MessageStatusType,
} from "../../src/domain/models/Message";

// Mock repositories
const mockConversationRepository = {
  create: jest.fn(),
  findById: jest.fn(),
  findByCreatorId: jest.fn(),
  findByType: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  softDelete: jest.fn(),
  deleteByUserId: jest.fn(),
  exportByUserId: jest.fn(),
  deleteByConversationId: jest.fn(),
  findConversationsWithOldMessages: jest.fn(),
};

const mockConversationMemberRepository = {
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

const mockMessageRepository = {
  create: jest.fn(),
  findById: jest.fn(),
  findByConversationId: jest.fn(),
  findByContentType: jest.fn(),
  searchMessages: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  softDelete: jest.fn(),
  deleteByUserId: jest.fn(),
  exportByUserId: jest.fn(),
  findExpiredMessages: jest.fn(),
  archiveOldMessages: jest.fn(),
};

const mockMessageStatusRepository = {
  create: jest.fn(),
  findByMessageId: jest.fn(),
  findByUserId: jest.fn(),
  findByMessageIdAndUserId: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  findUndeliveredMessages: jest.fn(),
};

const mockSpamDetectionService = {
  detectSpam: jest.fn(),
  isUserMuted: jest.fn(),
  getRemainingMuteTime: jest.fn(),
};

const mockNotificationService = {
  sendPushNotification: jest.fn(),
  sendBulkPushNotifications: jest.fn(),
};

const mockEphemeralMessageService = {
  validateTtl: jest.fn(),
  createEphemeralBlob: jest.fn(),
  cleanupExpiredMessages: jest.fn(),
};

const mockEventBus = {
  publish: jest.fn(),
};

const mockCacheService = {
  get: jest.fn(),
  set: jest.fn(),
  delete: jest.fn(),
};

const mockMetricsService = {
  recordLatency: jest.fn(),
  incrementCounter: jest.fn(),
  recordGauge: jest.fn(),
};

const mockLogger = {
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};

describe("ChatService", () => {
  let chatService: ChatServiceImpl;

  beforeEach(() => {
    // Clear all mocks
    jest.clearAllMocks();

    // Setup default mock behaviors
    mockSpamDetectionService.detectSpam.mockResolvedValue({
      isSpam: false,
      reasons: [],
    });
    mockSpamDetectionService.isUserMuted.mockReturnValue(false);

    // Create new instance of ChatService with mock repositories
    chatService = new ChatServiceImpl(
      mockConversationRepository as any,
      mockConversationMemberRepository as any,
      mockMessageRepository as any,
      mockMessageStatusRepository as any,
      mockSpamDetectionService as any,
      mockNotificationService as any,
      mockEphemeralMessageService as any,
    );

    // Set up dependencies
    chatService.setEventBus(mockEventBus as any);
    chatService.setCacheService(mockCacheService as any);
    chatService.setMetricsService(mockMetricsService as any);
    chatService.setLogger(mockLogger as any);
  });

  describe("createConversation", () => {
    it("should create a conversation and add creator as admin member", async () => {
      const conversation = {
        id: "conv-1",
        type: ConversationType.DIRECT,
        creatorId: "user-1",
        meta: {},
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const member = {
        id: "member-1",
        conversationId: "conv-1",
        userId: "user-1",
        role: "admin",
        joinedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockConversationRepository.create.mockResolvedValue(conversation);
      mockConversationMemberRepository.create.mockResolvedValue(member);

      const result = await chatService.createConversation(
        "user-1",
        ConversationType.DIRECT,
        "Test Conversation",
      );

      expect(mockConversationRepository.create).toHaveBeenCalledWith({
        type: ConversationType.DIRECT,
        title: "Test Conversation",
        creatorId: "user-1",
        meta: {},
      });

      expect(mockConversationMemberRepository.create).toHaveBeenCalledWith({
        conversationId: "conv-1",
        userId: "user-1",
        role: "admin",
        joinedAt: expect.any(Date),
      });

      expect(result).toEqual(conversation);
    });
  });

  describe("getConversationById", () => {
    it("should retrieve a conversation by ID", async () => {
      const conversation = {
        id: "conv-1",
        type: ConversationType.DIRECT,
        creatorId: "user-1",
        meta: {},
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockCacheService.get.mockResolvedValue(null);
      mockConversationRepository.findById.mockResolvedValue(conversation);

      const result = await chatService.getConversationById("conv-1");

      expect(result).toEqual(conversation);
      expect(mockConversationRepository.findById).toHaveBeenCalledWith("conv-1");
    });
  });

  describe("updateConversation", () => {
    it("should update a conversation", async () => {
      const conversation = {
        id: "conv-1",
        type: ConversationType.DIRECT,
        creatorId: "user-1",
        meta: {},
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockConversationRepository.update.mockResolvedValue(conversation);

      const result = await chatService.updateConversation("conv-1", {
        title: "Updated Title",
      });

      expect(mockConversationRepository.update).toHaveBeenCalledWith("conv-1", {
        title: "Updated Title",
      });
      expect(result).toEqual(conversation);
      expect(mockCacheService.delete).toHaveBeenCalledWith("conversation:conv-1");
    });
  });

  describe("deleteConversation", () => {
    it("should delete a conversation and its members", async () => {
      await chatService.deleteConversation("conv-1");

      expect(
        mockConversationMemberRepository.deleteByConversationId,
      ).toHaveBeenCalledWith("conv-1");
      expect(mockConversationRepository.softDelete).toHaveBeenCalledWith("conv-1");
      expect(mockCacheService.delete).toHaveBeenCalledWith("conversation:conv-1");
    });
  });

  describe("addMemberToConversation", () => {
    it("should add a member to a conversation", async () => {
      const member = {
        id: "member-1",
        conversationId: "conv-1",
        userId: "user-2",
        role: "member",
        joinedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockConversationMemberRepository.create.mockResolvedValue(member);

      const result = await chatService.addMemberToConversation(
        "conv-1",
        "user-2",
        "member",
      );

      expect(mockConversationMemberRepository.create).toHaveBeenCalledWith({
        conversationId: "conv-1",
        userId: "user-2",
        role: "member",
        joinedAt: expect.any(Date),
      });
      expect(result).toEqual(member);
    });
  });

  describe("removeMemberFromConversation", () => {
    it("should remove a member from a conversation", async () => {
      const member = {
        id: "member-1",
        conversationId: "conv-1",
        userId: "user-2",
        role: "member",
        joinedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockConversationMemberRepository.findByConversationIdAndUserId.mockResolvedValue(
        member,
      );

      await chatService.removeMemberFromConversation("conv-1", "user-2");

      expect(
        mockConversationMemberRepository.findByConversationIdAndUserId,
      ).toHaveBeenCalledWith("conv-1", "user-2");
      expect(mockConversationMemberRepository.delete).toHaveBeenCalledWith(
        "member-1",
      );
    });

    it("should not remove a member if they are not in the conversation", async () => {
      mockConversationMemberRepository.findByConversationIdAndUserId.mockResolvedValue(
        null,
      );

      await chatService.removeMemberFromConversation("conv-1", "user-2");

      expect(
        mockConversationMemberRepository.findByConversationIdAndUserId,
      ).toHaveBeenCalledWith("conv-1", "user-2");
      expect(mockConversationMemberRepository.delete).not.toHaveBeenCalled();
    });
  });

  describe("updateMemberRole", () => {
    it("should update a member's role", async () => {
      const member = {
        id: "member-1",
        conversationId: "conv-1",
        userId: "user-2",
        role: "member",
        joinedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const updatedMember = {
        ...member,
        role: "admin",
      };

      mockConversationMemberRepository.findByConversationIdAndUserId.mockResolvedValue(
        member,
      );
      mockConversationMemberRepository.update.mockResolvedValue(updatedMember);

      const result = await chatService.updateMemberRole(
        "conv-1",
        "user-2",
        "admin",
      );

      expect(
        mockConversationMemberRepository.findByConversationIdAndUserId,
      ).toHaveBeenCalledWith("conv-1", "user-2");
      expect(mockConversationMemberRepository.update).toHaveBeenCalledWith(
        "member-1",
        { role: "admin" },
      );
      expect(result).toEqual(updatedMember);
    });

    it("should throw an error if user is not a member of the conversation", async () => {
      mockConversationMemberRepository.findByConversationIdAndUserId.mockResolvedValue(
        null,
      );

      await expect(
        chatService.updateMemberRole("conv-1", "user-2", "admin"),
      ).rejects.toThrow("User is not a member of this conversation");

      expect(
        mockConversationMemberRepository.findByConversationIdAndUserId,
      ).toHaveBeenCalledWith("conv-1", "user-2");
      expect(mockConversationMemberRepository.update).not.toHaveBeenCalled();
    });
  });

  describe("getConversationMembers", () => {
    it("should retrieve conversation members", async () => {
      const members = [
        {
          id: "member-1",
          conversationId: "conv-1",
          userId: "user-1",
          role: "admin",
          joinedAt: new Date(),
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: "member-2",
          conversationId: "conv-1",
          userId: "user-2",
          role: "member",
          joinedAt: new Date(),
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockCacheService.get.mockResolvedValue(null);
      mockConversationMemberRepository.findByConversationId.mockResolvedValue(
        members,
      );

      const result = await chatService.getConversationMembers("conv-1");

      expect(result).toEqual(members);
      expect(
        mockConversationMemberRepository.findByConversationId,
      ).toHaveBeenCalledWith("conv-1");
    });
  });

  describe("sendMessage", () => {
    it("should send a message if user is member of conversation", async () => {
      const message = {
        id: "msg-1",
        conversationId: "conv-1",
        senderId: "user-1",
        contentType: MessageType.TEXT,
        contentRef: undefined,
        metadata: {},
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const member = {
        id: "member-1",
        conversationId: "conv-1",
        userId: "user-1",
        role: "member",
        joinedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const conversation = {
        id: "conv-1",
        e2eeEnabled: false,
      };

      mockConversationMemberRepository.findByConversationIdAndUserId.mockResolvedValue(
        member,
      );
      mockConversationRepository.findById.mockResolvedValue(conversation);
      mockMessageRepository.create.mockResolvedValue(message);
      mockConversationMemberRepository.findByConversationId.mockResolvedValue([
        member,
      ]);

      const result = await chatService.sendMessage(
        "conv-1",
        "user-1",
        MessageType.TEXT,
        undefined,
        { test: "data" },
      );

      expect(
        mockConversationMemberRepository.findByConversationIdAndUserId,
      ).toHaveBeenCalledWith("conv-1", "user-1");
      expect(mockMessageRepository.create).toHaveBeenCalledWith({
        conversationId: "conv-1",
        senderId: "user-1",
        contentType: MessageType.TEXT,
        contentRef: undefined,
        metadata: { test: "data" },
        isEncrypted: undefined,
        encryptionKeyId: undefined,
        encryptedContent: undefined,
      });

      expect(result).toEqual(message);
    });

    it("should throw an error if user is not a member of conversation", async () => {
      mockConversationMemberRepository.findByConversationIdAndUserId.mockResolvedValue(
        null,
      );

      await expect(
        chatService.sendMessage("conv-1", "user-1", MessageType.TEXT),
      ).rejects.toThrow("User is not a member of this conversation");

      expect(
        mockConversationMemberRepository.findByConversationIdAndUserId,
      ).toHaveBeenCalledWith("conv-1", "user-1");
      expect(mockMessageRepository.create).not.toHaveBeenCalled();
    });

    it("should throw an error if user is muted", async () => {
      // First set up the member mock to return a valid member
      const member = {
        id: "member-1",
        conversationId: "conv-1",
        userId: "user-1",
        role: "member",
        joinedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockConversationMemberRepository.findByConversationIdAndUserId.mockResolvedValue(
        member,
      );
      
      // Then set up the mute mock
      mockSpamDetectionService.isUserMuted.mockReturnValue(true);
      mockSpamDetectionService.getRemainingMuteTime.mockReturnValue(5000);

      await expect(
        chatService.sendMessage("conv-1", "user-1", MessageType.TEXT),
      ).rejects.toThrow(
        "User is muted due to spam detection. Remaining mute time: 5 seconds",
      );

      expect(mockSpamDetectionService.isUserMuted).toHaveBeenCalledWith("user-1");
      expect(mockMessageRepository.create).not.toHaveBeenCalled();
    });

    it("should throw an error if message is detected as spam", async () => {
      // First set up the member mock to return a valid member
      const member = {
        id: "member-1",
        conversationId: "conv-1",
        userId: "user-1",
        role: "member",
        joinedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockConversationMemberRepository.findByConversationIdAndUserId.mockResolvedValue(
        member,
      );
      
      // Set up spam detection mock
      mockSpamDetectionService.detectSpam.mockResolvedValue({
        isSpam: true,
        reasons: ["Contains suspicious content"],
      });

      await expect(
        chatService.sendMessage(
          "conv-1",
          "user-1",
          MessageType.TEXT,
          undefined,
          { content: "Suspicious content" },
        ),
      ).rejects.toThrow(
        "Message blocked due to spam detection: Contains suspicious content",
      );

      expect(mockSpamDetectionService.detectSpam).toHaveBeenCalledWith(
        "user-1",
        "Suspicious content",
        "conv-1",
      );
      expect(mockMessageRepository.create).not.toHaveBeenCalled();
    });
  });

  describe("getMessages", () => {
    it("should retrieve messages for a conversation", async () => {
      const messages = [
        {
          id: "msg-1",
          conversationId: "conv-1",
          senderId: "user-1",
          contentType: MessageType.TEXT,
          contentRef: undefined,
          metadata: {},
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockCacheService.get.mockResolvedValue(null);
      mockMessageRepository.findByConversationId.mockResolvedValue(messages);

      const result = await chatService.getMessages("conv-1");

      expect(result).toEqual(messages);
      expect(
        mockMessageRepository.findByConversationId,
      ).toHaveBeenCalledWith("conv-1", undefined, undefined);
    });
  });

  describe("searchMessages", () => {
    it("should search for messages", async () => {
      const messages = [
        {
          id: "msg-1",
          conversationId: "conv-1",
          senderId: "user-1",
          contentType: MessageType.TEXT,
          contentRef: undefined,
          metadata: { content: "Hello world" },
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockCacheService.get.mockResolvedValue(null);
      mockMessageRepository.searchMessages.mockResolvedValue(messages);

      const result = await chatService.searchMessages("hello");

      expect(result).toEqual(messages);
      expect(mockMessageRepository.searchMessages).toHaveBeenCalledWith(
        "hello",
        undefined,
        undefined,
      );
    });
  });

  describe("deleteMessage", () => {
    it("should delete a message", async () => {
      const message = {
        id: "msg-1",
        conversationId: "conv-1",
        senderId: "user-1",
        contentType: MessageType.TEXT,
        contentRef: undefined,
        metadata: {},
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockMessageRepository.findById.mockResolvedValue(message);

      await chatService.deleteMessage("msg-1");

      expect(mockMessageRepository.findById).toHaveBeenCalledWith("msg-1");
      expect(mockMessageRepository.softDelete).toHaveBeenCalledWith("msg-1");
      expect(mockCacheService.delete).toHaveBeenCalledWith(
        "conversation:conv-1:messages",
      );
    });

    it("should throw an error if message is not found", async () => {
      mockMessageRepository.findById.mockResolvedValue(null);

      await expect(chatService.deleteMessage("msg-1")).rejects.toThrow(
        "Message not found",
      );

      expect(mockMessageRepository.findById).toHaveBeenCalledWith("msg-1");
      expect(mockMessageRepository.softDelete).not.toHaveBeenCalled();
    });
  });

  describe("updateMessageStatus", () => {
    it("should update existing message status", async () => {
      const existingStatus = {
        id: "status-1",
        messageId: "msg-1",
        userId: "user-1",
        status: MessageStatusType.SENT,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const updatedStatus = {
        ...existingStatus,
        status: MessageStatusType.READ,
      };

      mockMessageStatusRepository.findByMessageIdAndUserId.mockResolvedValue(
        existingStatus,
      );
      mockMessageStatusRepository.update.mockResolvedValue(updatedStatus);

      const result = await chatService.updateMessageStatus(
        "msg-1",
        "user-1",
        MessageStatusType.READ,
      );

      expect(
        mockMessageStatusRepository.findByMessageIdAndUserId,
      ).toHaveBeenCalledWith("msg-1", "user-1");
      expect(mockMessageStatusRepository.update).toHaveBeenCalledWith(
        "status-1",
        { status: MessageStatusType.READ },
      );
      expect(result).toEqual(updatedStatus);
    });

    it("should create new message status if it does not exist", async () => {
      const newStatus = {
        id: "status-1",
        messageId: "msg-1",
        userId: "user-1",
        status: MessageStatusType.READ,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockMessageStatusRepository.findByMessageIdAndUserId.mockResolvedValue(
        null,
      );
      mockMessageStatusRepository.create.mockResolvedValue(newStatus);

      const result = await chatService.updateMessageStatus(
        "msg-1",
        "user-1",
        MessageStatusType.READ,
      );

      expect(
        mockMessageStatusRepository.findByMessageIdAndUserId,
      ).toHaveBeenCalledWith("msg-1", "user-1");
      expect(mockMessageStatusRepository.create).toHaveBeenCalledWith({
        messageId: "msg-1",
        userId: "user-1",
        status: MessageStatusType.READ,
      });
      expect(result).toEqual(newStatus);
    });
  });

  describe("getMessageStatus", () => {
    it("should retrieve message status", async () => {
      const status = {
        id: "status-1",
        messageId: "msg-1",
        userId: "user-1",
        status: MessageStatusType.READ,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockMessageStatusRepository.findByMessageIdAndUserId.mockResolvedValue(
        status,
      );

      const result = await chatService.getMessageStatus("msg-1", "user-1");

      expect(result).toEqual(status);
      expect(
        mockMessageStatusRepository.findByMessageIdAndUserId,
      ).toHaveBeenCalledWith("msg-1", "user-1");
    });
  });

  describe("sendEphemeralMessage", () => {
    it("should send an ephemeral message", async () => {
      const blob = {
        id: "blob-1",
        url: "http://example.com/blob",
      };

      const message = {
        id: "msg-1",
        conversationId: "conv-1",
        senderId: "user-1",
        contentType: MessageType.TEXT,
        contentRef: undefined,
        metadata: {},
        expiresAt: new Date(Date.now() + 30000),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockEphemeralMessageService.createEphemeralBlob.mockResolvedValue(blob);
      mockMessageRepository.create.mockResolvedValue(message);

      const result = await chatService.sendEphemeralMessage(
        "conv-1",
        "user-1",
        MessageType.TEXT,
        30,
        undefined,
        { test: "data" },
      );

      expect(
        mockEphemeralMessageService.createEphemeralBlob,
      ).toHaveBeenCalledWith("", "checksum", 100, 30);
      expect(mockMessageRepository.create).toHaveBeenCalledWith({
        conversationId: "conv-1",
        senderId: "user-1",
        contentType: MessageType.TEXT,
        contentRef: undefined,
        metadata: { test: "data" },
        isEncrypted: undefined,
        encryptionKeyId: undefined,
        encryptedContent: undefined,
        expiresAt: expect.any(Date),
      });

      expect(result).toEqual(message);
    });
  });

  describe("expireMessagesSweep", () => {
    it("should delegate to ephemeral message service", async () => {
      await chatService.expireMessagesSweep();

      expect(
        mockEphemeralMessageService.cleanupExpiredMessages,
      ).toHaveBeenCalled();
    });
  });

  describe("deleteUserData", () => {
    it("should delete user data", async () => {
      await chatService.deleteUserData("user-1");

      expect(mockMessageRepository.deleteByUserId).toHaveBeenCalledWith(
        "user-1",
      );
      expect(
        mockConversationMemberRepository.deleteByUserId,
      ).toHaveBeenCalledWith("user-1");
    });
  });

  describe("exportUserData", () => {
    it("should export user data", async () => {
      const messages = [
        {
          id: "msg-1",
          conversationId: "conv-1",
          senderId: "user-1",
          contentType: MessageType.TEXT,
          contentRef: undefined,
          metadata: {},
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      const memberships = [
        {
          id: "member-1",
          conversationId: "conv-1",
          userId: "user-1",
          role: "member",
          joinedAt: new Date(),
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockMessageRepository.exportByUserId.mockResolvedValue(messages);
      mockConversationMemberRepository.findByUserId.mockResolvedValue(
        memberships,
      );

      const result = await chatService.exportUserData("user-1");

      expect(mockMessageRepository.exportByUserId).toHaveBeenCalledWith(
        "user-1",
      );
      expect(
        mockConversationMemberRepository.findByUserId,
      ).toHaveBeenCalledWith("user-1");
      expect(result).toEqual({
        messages,
        conversationMemberships: memberships,
      });
    });
  });
});