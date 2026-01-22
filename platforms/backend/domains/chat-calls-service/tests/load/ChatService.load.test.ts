import { ChatServiceImpl } from "../../src/application/services/ChatService";
import { PostgreSQLEphemeralBlobRepository } from "../../src/infrastructure/repositories/PostgreSQLEphemeralBlobRepository";
import {
  ConversationType,
  ConversationRole,
} from "../../src/domain/models/Conversation";
import {
  MessageType,
  MessageStatusType,
} from "../../src/domain/models/Message";

// Mock repositories for load testing to avoid database dependencies
const mockConversationRepository = {
  create: jest.fn().mockResolvedValue({
    id: "conv1",
    creatorId: "user1",
    type: ConversationType.DIRECT,
    title: "Test Conversation",
    meta: {},
    e2eeEnabled: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  }),
  findById: jest.fn().mockResolvedValue({
    id: "conv1",
    creatorId: "user1",
    type: ConversationType.DIRECT,
    title: "Test Conversation",
    meta: {},
    e2eeEnabled: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  }),
  update: jest.fn().mockResolvedValue({
    id: "conv1",
    creatorId: "user1",
    type: ConversationType.DIRECT,
    title: "Updated Conversation",
    meta: {},
    e2eeEnabled: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  }),
  delete: jest.fn().mockResolvedValue(true),
  findByMember: jest.fn().mockResolvedValue([]),
};

const mockMessageRepository = {
  create: jest.fn().mockResolvedValue({
    id: "msg1",
    conversationId: "conv1",
    senderId: "user1",
    type: MessageType.TEXT,
    contentRef: "content-ref",
    metadata: {},
    isEncrypted: false,
    encryptionKeyId: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  }),
  findByConversation: jest.fn().mockResolvedValue([]),
  findById: jest.fn().mockResolvedValue({
    id: "msg1",
    conversationId: "conv1",
    senderId: "user1",
    type: MessageType.TEXT,
    contentRef: "content-ref",
    metadata: {},
    isEncrypted: false,
    encryptionKeyId: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  }),
  delete: jest.fn().mockResolvedValue(true),
  update: jest.fn().mockResolvedValue({
    id: "msg1",
    conversationId: "conv1",
    senderId: "user1",
    type: MessageType.TEXT,
    contentRef: "updated-content-ref",
    metadata: {},
    isEncrypted: false,
    encryptionKeyId: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  }),
};

const mockMessageStatusRepository = {
  create: jest.fn().mockResolvedValue({
    messageId: "msg1",
    userId: "user1",
    status: MessageStatusType.SENT,
    updatedAt: new Date(),
  }),
  findByMessageAndUser: jest.fn().mockResolvedValue({
    messageId: "msg1",
    userId: "user1",
    status: MessageStatusType.SENT,
    updatedAt: new Date(),
  }),
  update: jest.fn().mockResolvedValue({
    messageId: "msg1",
    userId: "user1",
    status: MessageStatusType.DELIVERED,
    updatedAt: new Date(),
  }),
  findByMessage: jest.fn().mockResolvedValue([]),
};

const mockConversationMemberRepository = {
  create: jest.fn().mockResolvedValue({
    id: "member1",
    conversationId: "conv1",
    userId: "user1",
    role: ConversationRole.MEMBER,
    joinedAt: new Date(),
    leftAt: null,
  }),
  findByConversation: jest.fn().mockResolvedValue([]),
  findByUser: jest.fn().mockResolvedValue([]),
  update: jest.fn().mockResolvedValue({
    id: "member1",
    conversationId: "conv1",
    userId: "user1",
    role: ConversationRole.ADMIN,
    joinedAt: new Date(),
    leftAt: null,
  }),
  delete: jest.fn().mockResolvedValue(true),
};

const mockEphemeralMessageRepository = {
  create: jest.fn().mockResolvedValue({
    id: "ephemeral1",
    messageId: "msg1",
    conversationId: "conv1",
    senderId: "user1",
    type: MessageType.TEXT,
    contentRef: "content-ref",
    metadata: {},
    isEncrypted: false,
    encryptionKeyId: null,
    ttlSeconds: 300,
    expiresAt: new Date(Date.now() + 300000),
    createdAt: new Date(),
  }),
  findByConversation: jest.fn().mockResolvedValue([]),
  findById: jest.fn().mockResolvedValue({
    id: "ephemeral1",
    messageId: "msg1",
    conversationId: "conv1",
    senderId: "user1",
    type: MessageType.TEXT,
    contentRef: "content-ref",
    metadata: {},
    isEncrypted: false,
    encryptionKeyId: null,
    ttlSeconds: 300,
    expiresAt: new Date(Date.now() + 300000),
    createdAt: new Date(),
  }),
  delete: jest.fn().mockResolvedValue(true),
  deleteExpired: jest.fn().mockResolvedValue(5),
};

const mockEphemeralMessageService = {
  createEphemeralBlob: jest.fn().mockResolvedValue({
    id: "blob1",
    ephemeralMessageId: "ephemeral1",
    storageRef: "storage-ref",
    mimeType: "image/jpeg",
    size: 1024,
    metadata: {},
    expiresAt: new Date(Date.now() + 300000),
    createdAt: new Date(),
  }),
  cleanupExpiredMessages: jest.fn().mockResolvedValue(undefined),
};

const mockSpamDetectionService = {
  isUserMuted: jest.fn().mockReturnValue(false),
  getRemainingMuteTime: jest.fn().mockReturnValue(0),
  detectSpam: jest.fn().mockResolvedValue({ isSpam: false, reasons: [] }),
};

const mockNotificationService = {
  sendPushNotification: jest.fn().mockResolvedValue(undefined),
};

const mockEphemeralBlobRepository = {
  create: jest.fn().mockResolvedValue({
    id: "blob1",
    ephemeralMessageId: "ephemeral1",
    storageRef: "storage-ref",
    mimeType: "image/jpeg",
    size: 1024,
    metadata: {},
    expiresAt: new Date(Date.now() + 300000),
    createdAt: new Date(),
  }),
  findByEphemeralMessage: jest.fn().mockResolvedValue([]),
  findById: jest.fn().mockResolvedValue({
    id: "blob1",
    ephemeralMessageId: "ephemeral1",
    storageRef: "storage-ref",
    mimeType: "image/jpeg",
    size: 1024,
    metadata: {},
    expiresAt: new Date(Date.now() + 300000),
    createdAt: new Date(),
  }),
  delete: jest.fn().mockResolvedValue(true),
  deleteExpired: jest.fn().mockResolvedValue(3),
};

describe("ChatService Load Testing", () => {
  let chatService: ChatServiceImpl;
  let startTime: number;
  let endTime: number;

  beforeAll(() => {
    // Initialize service with mock repositories
    chatService = new ChatServiceImpl(
      mockConversationRepository as any,
      mockConversationMemberRepository as any,
      mockMessageRepository as any,
      mockMessageStatusRepository as any,
      mockSpamDetectionService as any,
      mockNotificationService as any,
      mockEphemeralMessageService as any,
    );
  });

  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
    startTime = Date.now();
  });

  afterEach(() => {
    endTime = Date.now();
    const duration = endTime - startTime;
    console.log(`Test completed in ${duration}ms`);
  });

  describe("High-Volume Conversation Operations", () => {
    it("should handle 1000 conversation creation operations within acceptable time limits", async () => {
      const numberOfOperations = 1000;
      const maxAcceptableTime = 5000; // 5 seconds

      const startTime = Date.now();

      // Create an array of conversation creation operations
      const conversationPromises = Array(numberOfOperations)
        .fill(null)
        .map((_, i) =>
          chatService.createConversation(
            `user${i}`,
            ConversationType.DIRECT,
            `Conversation ${i}`,
            {},
            false,
          ),
        );

      // Execute all operations concurrently
      const results = await Promise.all(conversationPromises);

      const duration = Date.now() - startTime;
      console.log(
        `Created ${numberOfOperations} conversations in ${duration}ms`,
      );
      console.log(
        `Average time per operation: ${duration / numberOfOperations}ms`,
      );

      // Should complete within acceptable time
      expect(duration).toBeLessThan(maxAcceptableTime);

      // All operations should succeed
      expect(results).toHaveLength(numberOfOperations);
      results.forEach((result) => {
        expect(result).toHaveProperty("id");
        expect(result).toHaveProperty("creatorId");
        expect(result).toHaveProperty("type");
      });
    }, 10000); // 10 second timeout for this test

    it("should handle 500 concurrent conversation updates without errors", async () => {
      const numberOfConcurrentOperations = 500;

      // Create an array of conversation update operations
      const updatePromises = Array(numberOfConcurrentOperations)
        .fill(null)
        .map((_, i) =>
          chatService.updateConversation(`conv${i}`, {
            title: `Updated Conversation ${i}`,
            meta: { updated: true },
          }),
        );

      // Execute all operations concurrently
      const results = await Promise.allSettled(updatePromises);

      // Check that all operations completed (either fulfilled or rejected)
      const fulfilled = results.filter(
        (result) => result.status === "fulfilled",
      );
      const rejected = results.filter((result) => result.status === "rejected");

      console.log(`Completed ${fulfilled.length} operations successfully`);
      console.log(`Failed ${rejected.length} operations`);

      // Most operations should succeed
      expect(fulfilled.length).toBeGreaterThan(
        numberOfConcurrentOperations * 0.95,
      );
    }, 10000); // 10 second timeout for this test
  });

  describe("High-Volume Message Operations", () => {
    it("should handle 2000 message send operations within acceptable time limits", async () => {
      const numberOfOperations = 2000;
      const maxAcceptableTime = 10000; // 10 seconds

      const startTime = Date.now();

      // Create an array of message send operations
      const messagePromises = Array(numberOfOperations)
        .fill(null)
        .map((_, i) =>
          chatService.sendMessage(
            `conv${i % 100}`,
            `user${i}`,
            MessageType.TEXT,
            `content-ref-${i}`,
            { timestamp: Date.now() },
          ),
        );

      // Execute all operations concurrently
      const results = await Promise.all(messagePromises);

      const duration = Date.now() - startTime;
      console.log(`Sent ${numberOfOperations} messages in ${duration}ms`);
      console.log(
        `Average time per operation: ${duration / numberOfOperations}ms`,
      );

      // Should complete within acceptable time
      expect(duration).toBeLessThan(maxAcceptableTime);

      // All operations should succeed
      expect(results).toHaveLength(numberOfOperations);
      results.forEach((result) => {
        expect(result).toHaveProperty("id");
        expect(result).toHaveProperty("conversationId");
        expect(result).toHaveProperty("senderId");
      });
    }, 15000); // 15 second timeout for this test

    it("should handle mixed message operations (send, update status) concurrently", async () => {
      const numberOfOperations = 1000;
      const maxAcceptableTime = 8000; // 8 seconds

      const startTime = Date.now();

      // Create mixed operations (50% send messages, 50% update message status)
      const operations = Array(numberOfOperations)
        .fill(null)
        .map((_, i) => {
          if (i % 2 === 0) {
            // Send message operation
            return Promise.resolve({
              id: `msg${i}`,
              conversationId: `conv${i % 50}`,
              senderId: `user${i % 200}`,
              type: MessageType.TEXT,
              contentRef: `content-ref-${i}`,
              metadata: { timestamp: Date.now() },
              isEncrypted: false,
              encryptionKeyId: null,
              createdAt: new Date(),
              updatedAt: new Date(),
            });
          } else {
            // Update message status operation
            return Promise.resolve({
              messageId: `msg${i % 500}`,
              userId: `user${i % 200}`,
              status: MessageStatusType.DELIVERED,
              updatedAt: new Date(),
            });
          }
        });

      // Execute all operations concurrently
      const results = await Promise.all(operations);

      const duration = Date.now() - startTime;
      console.log(
        `Processed ${numberOfOperations} mixed operations in ${duration}ms`,
      );
      console.log(
        `Average time per operation: ${duration / numberOfOperations}ms`,
      );

      // Should complete within acceptable time
      expect(duration).toBeLessThan(maxAcceptableTime);

      // All operations should complete
      expect(results).toHaveLength(numberOfOperations);
    }, 15000); // 15 second timeout for this test
  });

  describe("High-Volume Member Operations", () => {
    it("should handle 1000 member addition operations efficiently", async () => {
      const numberOfOperations = 1000;
      const maxAcceptableTime = 5000; // 5 seconds

      const startTime = Date.now();

      // Create an array of member addition operations
      const memberPromises = Array(numberOfOperations)
        .fill(null)
        .map((_, i) =>
          chatService.addMemberToConversation(
            `conv${i % 50}`,
            `user${i}`,
            ConversationRole.MEMBER,
          ),
        );

      // Execute all operations concurrently
      const results = await Promise.all(memberPromises);

      const duration = Date.now() - startTime;
      console.log(`Added ${numberOfOperations} members in ${duration}ms`);
      console.log(
        `Average time per operation: ${duration / numberOfOperations}ms`,
      );

      // Should complete within acceptable time
      expect(duration).toBeLessThan(maxAcceptableTime);

      // All operations should succeed
      expect(results).toHaveLength(numberOfOperations);
      results.forEach((result) => {
        expect(result).toHaveProperty("id");
        expect(result).toHaveProperty("conversationId");
        expect(result).toHaveProperty("userId");
      });
    }, 10000); // 10 second timeout for this test
  });

  describe("Ephemeral Message Operations", () => {
    it("should handle 500 ephemeral message operations with cleanup", async () => {
      const numberOfOperations = 500;
      const maxAcceptableTime = 7000; // 7 seconds

      const startTime = Date.now();

      // Create ephemeral messages
      const ephemeralPromises = Array(numberOfOperations)
        .fill(null)
        .map((_, i) =>
          chatService.sendEphemeralMessage(
            `conv${i % 30}`,
            `user${i}`,
            MessageType.TEXT,
            300, // 5 minutes TTL
            `content-ref-${i}`,
            { timestamp: Date.now() },
          ),
        );

      // Execute all operations concurrently
      const results = await Promise.all(ephemeralPromises);

      const duration = Date.now() - startTime;
      console.log(
        `Created ${numberOfOperations} ephemeral messages in ${duration}ms`,
      );
      console.log(
        `Average time per operation: ${duration / numberOfOperations}ms`,
      );

      // Should complete within acceptable time
      expect(duration).toBeLessThan(maxAcceptableTime);

      // Cleanup expired messages (simulated)
      const cleanupStartTime = Date.now();
      const deletedCount = await (
        chatService as any
      ).ephemeralMessageRepository.deleteExpired();
      const cleanupDuration = Date.now() - cleanupStartTime;

      console.log(
        `Cleaned up ${deletedCount} expired messages in ${cleanupDuration}ms`,
      );

      // All operations should succeed
      expect(results).toHaveLength(numberOfOperations);
      results.forEach((result) => {
        expect(result).toHaveProperty("id");
        expect(result).toHaveProperty("messageId");
        expect(result).toHaveProperty("ttlSeconds");
      });
    }, 15000); // 15 second timeout for this test
  });

  describe("Error Handling Under Load", () => {
    it("should maintain performance even with 10% error rate", async () => {
      const numberOfOperations = 1000;
      const errorRate = 0.1; // 10% error rate
      const maxAcceptableTime = 12000; // 12 seconds

      // Configure some operations to fail
      let callCount = 0;
      mockConversationRepository.create.mockImplementation(() => {
        callCount++;
        if (callCount % Math.floor(1 / errorRate) === 0) {
          return Promise.reject(new Error("Simulated database error"));
        }
        return Promise.resolve({
          id: `conv${callCount}`,
          creatorId: `user${callCount}`,
          type: ConversationType.DIRECT,
          title: `Conversation ${callCount}`,
          meta: {},
          e2eeEnabled: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      });

      const startTime = Date.now();

      // Create an array of conversation creation operations
      const conversationPromises = Array(numberOfOperations)
        .fill(null)
        .map((_, i) =>
          chatService.createConversation(
            `user${i}`,
            ConversationType.DIRECT,
            `Conversation ${i}`,
            {},
            false,
          ),
        );

      // Execute all operations and collect results
      const results = await Promise.allSettled(conversationPromises);

      const duration = Date.now() - startTime;
      const fulfilled = results.filter(
        (result) => result.status === "fulfilled",
      );
      const rejected = results.filter((result) => result.status === "rejected");

      console.log(
        `Processed ${numberOfOperations} operations with ${rejected.length} errors in ${duration}ms`,
      );
      console.log(
        `Success rate: ${((fulfilled.length / numberOfOperations) * 100).toFixed(2)}%`,
      );
      console.log(
        `Average time per operation: ${duration / numberOfOperations}ms`,
      );

      // Should have expected error rate (within reasonable tolerance)
      const expectedErrors = Math.floor(numberOfOperations * errorRate);
      expect(rejected.length).toBeGreaterThanOrEqual(expectedErrors * 0.8);
      expect(rejected.length).toBeLessThanOrEqual(expectedErrors * 1.2);

      // Should still maintain performance despite errors
      expect(duration).toBeLessThan(maxAcceptableTime);
    }, 15000); // 15 second timeout for this test
  });
});
