import { Pool, QueryResult } from "pg";
import { ChatServiceImpl } from "../../src/application/services/ChatService";
import { PostgreSQLConversationRepository } from "../../src/infrastructure/repositories/PostgreSQLConversationRepository";
import { PostgreSQLMessageRepository } from "../../src/infrastructure/repositories/PostgreSQLMessageRepository";
import { PostgreSQLConversationMemberRepository } from "../../src/infrastructure/repositories/PostgreSQLConversationMemberRepository";
import { PostgreSQLMessageStatusRepository } from "../../src/infrastructure/repositories/PostgreSQLMessageStatusRepository";
import { Message, MessageType } from "../../src/domain/models/Message";
import {
  Conversation,
  ConversationType,
} from "../../src/domain/models/Conversation";
import { SpamDetectionService } from "../../src/application/services/SpamDetectionService";
import { NotificationService } from "../../src/application/services/NotificationService";
import { EphemeralMessageService } from "../../src/application/services/EphemeralMessageService";

// Mock database pool
const mockDbPool = {
  query: jest.fn(),
  connect: jest.fn().mockImplementation(() => ({
    query: jest.fn().mockImplementation((sql, params) => {
      // Return appropriate mock results based on the SQL query
      if (sql.includes('SELECT * FROM conversations')) {
        return Promise.resolve({
          rows: [],
          rowCount: 0,
        });
      } else if (sql.includes('SELECT * FROM convo_members')) {
        return Promise.resolve({
          rows: [],
          rowCount: 0,
        });
      } else if (sql.includes('INSERT INTO messages')) {
        return Promise.resolve({
          rows: [{
            id: 'msg-1',
            conversation_id: 'conv-1',
            sequence_number: 1,
            content_type: 'text',
            content_ref: 'content-ref',
            metadata: '{}',
            expires_at: null,
            created_at: new Date(),
            updated_at: new Date(),
            deleted_at: null,
          }],
          rowCount: 1,
        });
      } else if (sql.includes('UPDATE conversations')) {
        return Promise.resolve({
          rows: [],
          rowCount: 0,
        });
      } else if (sql.includes('DELETE FROM messages')) {
        return Promise.resolve({
          rows: [],
          rowCount: 1,
        });
      }
      // Default response
      return Promise.resolve({
        rows: [],
        rowCount: 0,
      });
    }),
    release: jest.fn(),
  })),
} as unknown as Pool;

describe("MessageService Integration", () => {
  let chatService: ChatServiceImpl;
  let conversationRepository: PostgreSQLConversationRepository;
  let messageRepository: PostgreSQLMessageRepository;
  let conversationMemberRepository: PostgreSQLConversationMemberRepository;
  let messageStatusRepository: PostgreSQLMessageStatusRepository;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();

    // Initialize repositories
    conversationRepository = new PostgreSQLConversationRepository(mockDbPool);
    messageRepository = new PostgreSQLMessageRepository(mockDbPool);
    conversationMemberRepository = new PostgreSQLConversationMemberRepository(
      mockDbPool,
    );
    messageStatusRepository = new PostgreSQLMessageStatusRepository(mockDbPool);

    // Mock services
    const mockSpamDetectionService = {
      detectSpam: jest.fn().mockResolvedValue({ isSpam: false, reasons: [] }),
      isUserMuted: jest.fn().mockReturnValue(false),
      getRemainingMuteTime: jest.fn().mockReturnValue(0),
    } as unknown as SpamDetectionService;
      
    const mockNotificationService = {
      sendPushNotification: jest.fn().mockResolvedValue(true),
    } as unknown as NotificationService;
      
    const mockEphemeralMessageService = {
      validateTtl: jest.fn(),
    } as unknown as EphemeralMessageService;
    
    // Initialize chat service
    chatService = new ChatServiceImpl(
      conversationRepository,
      conversationMemberRepository,
      messageRepository,
      messageStatusRepository,
      mockSpamDetectionService,
      mockNotificationService,
      mockEphemeralMessageService,
    );
  });

  describe("sendMessage", () => {
    it("should send a message successfully", async () => {
      const conversationId = "conv-1";
      const senderId = "user-1";
      const contentRef = "content-ref";

      const mockConversation = {
        id: conversationId,
        type: ConversationType.DIRECT,
        title: null,
        creatorId: "user-2",
        meta: {},
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
      };

      const mockMember = {
        id: "member-1",
        conversationId: conversationId,
        userId: senderId,
        role: "member",
        joinedAt: new Date(),
        leftAt: null,
      };

      const mockMessage = {
        id: "msg-1",
        conversationId: conversationId,
        sequenceNumber: 1,
        contentType: MessageType.TEXT,
        contentRef: contentRef,
        metadata: {},
        expiresAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
      };

      // Update mockDbPool.connect to return appropriate responses for this test
      let callCount = 0;
      (mockDbPool.connect as jest.Mock).mockImplementation(() => ({
        query: jest.fn().mockImplementation((sql, params) => {
          callCount++;
          // Return appropriate mock results based on the SQL query and call count
          if (callCount === 1 && sql.includes('SELECT * FROM convo_members') && sql.includes('conversation_id = $1 AND user_id = $2')) {
            return Promise.resolve({
              rows: [mockMember],
              rowCount: 1,
            });
          } else if (callCount === 2 && sql.includes('SELECT * FROM conversations')) {
            return Promise.resolve({
              rows: [mockConversation],
              rowCount: 1,
            });
          } else if (callCount === 3 && sql.includes('INSERT INTO messages')) {
            return Promise.resolve({
              rows: [mockMessage],
              rowCount: 1,
            });
          } else if (callCount === 4 && sql.includes('UPDATE conversations')) {
            return Promise.resolve({
              rows: [],
              rowCount: 0,
            });
          }
          // Default response
          return Promise.resolve({
            rows: [],
            rowCount: 0,
          });
        }),
        release: jest.fn(),
      }));
      const message = await chatService.sendMessage(
        conversationId,
        senderId,
        MessageType.TEXT,
        contentRef,
      );

      expect(message).toBeDefined();
      expect(message.conversationId).toBe(conversationId);
      expect(message.contentType).toBe(MessageType.TEXT);
      expect(message.contentRef).toBe(contentRef);
    });

    it("should throw an error if conversation is not found", async () => {
      const conversationId = "non-existent-conv";
      const senderId = "user-1";
      const contentRef = "content-ref";

      // Update mockDbPool.connect to return appropriate responses for this test
      (mockDbPool.connect as jest.Mock).mockImplementation(() => ({
        query: jest.fn().mockImplementation((sql, params) => {
          // Return appropriate mock results based on the SQL query
          if (sql.includes('SELECT * FROM conversations')) {
            return Promise.resolve({
              rows: [],
              rowCount: 0,
            });
          }
          // Default response
          return Promise.resolve({
            rows: [],
            rowCount: 0,
          });
        }),
        release: jest.fn(),
      }));

      await expect(
        chatService.sendMessage(
          conversationId,
          senderId,
          MessageType.TEXT,
          contentRef,
        ),
      ).rejects.toThrow("User is not a member of this conversation");
    });

    it("should throw an error if user is not a member of conversation", async () => {
      const conversationId = "conv-1";
      const senderId = "user-1";
      const contentRef = "content-ref";

      const mockConversation = {
        id: conversationId,
        type: ConversationType.DIRECT,
        title: null,
        creatorId: "user-2",
        meta: {},
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
      };

      // Update mockDbPool.connect to return appropriate responses for this test
      (mockDbPool.connect as jest.Mock).mockImplementation(() => ({
        query: jest.fn().mockImplementation((sql, params) => {
          // Return appropriate mock results based on the SQL query
          if (sql.includes('SELECT * FROM conversations')) {
            return Promise.resolve({
              rows: [mockConversation],
              rowCount: 1,
            });
          } else if (sql.includes('SELECT * FROM convo_members')) {
            return Promise.resolve({
              rows: [],
              rowCount: 0,
            });
          }
          // Default response
          return Promise.resolve({
            rows: [],
            rowCount: 0,
          });
        }),
        release: jest.fn(),
      }));

      await expect(
        chatService.sendMessage(
          conversationId,
          senderId,
          MessageType.TEXT,
          contentRef,
        ),
      ).rejects.toThrow("User is not a member of this conversation");
    });
  });

  describe("getMessages", () => {
    it("should retrieve messages for a conversation", async () => {
      const conversationId = "conv-1";

      const mockMessages = [
        {
          id: "msg-1",
          conversationId: conversationId,
          sequenceNumber: 1,
          contentType: MessageType.TEXT,
          contentRef: "content-ref-1",
          metadata: {},
          expiresAt: null,
          createdAt: new Date(),
          updatedAt: new Date(),
          deletedAt: null,
        },
        {
          id: "msg-2",
          conversationId: conversationId,
          sequenceNumber: 2,
          contentType: MessageType.TEXT,
          contentRef: "content-ref-2",
          metadata: {},
          expiresAt: null,
          createdAt: new Date(),
          updatedAt: new Date(),
          deletedAt: null,
        },
      ];

      // Update mockDbPool.connect to return appropriate responses for this test
      (mockDbPool.connect as jest.Mock).mockImplementation(() => ({
        query: jest.fn().mockImplementation((sql, params) => {
          // Return appropriate mock results based on the SQL query
          if (sql.includes('SELECT * FROM messages') && sql.includes('conversation_id = $1')) {
            return Promise.resolve({
              rows: mockMessages,
              rowCount: 2,
            });
          }
          // Default response
          return Promise.resolve({
            rows: [],
            rowCount: 0,
          });
        }),
        release: jest.fn(),
      }));

      const messages = await chatService.getMessages(conversationId, 10, 0);

      expect(messages).toHaveLength(2);
      expect(messages[0].conversationId).toBe(conversationId);
      expect(messages[1].conversationId).toBe(conversationId);
      expect(messages[0].contentRef).toBe("content-ref-1");
      expect(messages[1].contentRef).toBe("content-ref-2");
    });

    it("should return empty array when no messages exist", async () => {
      const conversationId = "conv-with-no-messages";

      // Update mockDbPool.connect to return appropriate responses for this test
      (mockDbPool.connect as jest.Mock).mockImplementation(() => ({
        query: jest.fn().mockImplementation((sql, params) => {
          // Return appropriate mock results based on the SQL query
          if (sql.includes('SELECT * FROM messages') && sql.includes('conversation_id = $1')) {
            return Promise.resolve({
              rows: [],
              rowCount: 0,
            });
          }
          // Default response
          return Promise.resolve({
            rows: [],
            rowCount: 0,
          });
        }),
        release: jest.fn(),
      }));

      const messages = await chatService.getMessages(conversationId, 10, 0);

      expect(messages).toHaveLength(0);
    });
  });

  describe("deleteMessage", () => {
    it("should delete a message successfully", async () => {
      const messageId = "msg-1";

      // Update mockDbPool.connect to return appropriate responses for this test
      (mockDbPool.connect as jest.Mock).mockImplementation(() => ({
        query: jest.fn().mockImplementation((sql, params) => {
          // Return appropriate mock results based on the SQL query
          if (sql.includes('UPDATE messages') && sql.includes('SET deleted_at = NOW()')) {
            return Promise.resolve({
              rows: [],
              rowCount: 1,
            });
          } else if (sql.includes('SELECT * FROM messages') && sql.includes('WHERE id = $1')) {
            // For findById call in deleteMessage
            return Promise.resolve({
              rows: [{
                id: messageId,
                conversation_id: 'conv-1',
                sequence_number: 1,
                content_type: 'text',
                content_ref: 'content-ref',
                metadata: '{}',
                expires_at: null,
                created_at: new Date(),
                updated_at: new Date(),
                deleted_at: null,
              }],
              rowCount: 1,
            });
          }
          // Default response
          return Promise.resolve({
            rows: [],
            rowCount: 0,
          });
        }),
        release: jest.fn(),
      }));

      await expect(chatService.deleteMessage(messageId)).resolves.not.toThrow();
      expect(mockDbPool.connect).toHaveBeenCalled();
    });
  });
});
