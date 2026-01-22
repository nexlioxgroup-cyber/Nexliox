import { ConversationCompactor } from "../../../src/background-jobs/ConversationCompactor";
import { ConversationRepository } from "../../../src/domain/repositories/ConversationRepository";
import { MessageRepository } from "../../../src/domain/repositories/MessageRepository";
import {
  Conversation,
  ConversationType,
} from "../../../src/domain/models/Conversation";

describe("ConversationCompactor", () => {
  let conversationCompactor: ConversationCompactor;
  let mockConversationRepository: jest.Mocked<ConversationRepository>;
  let mockMessageRepository: jest.Mocked<MessageRepository>;

  beforeEach(() => {
    mockConversationRepository = {
      findConversationsWithOldMessages: jest.fn(),
      create: jest.fn(),
      findById: jest.fn(),
      findByCreatorId: jest.fn(),
      findByType: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      softDelete: jest.fn(),
      deleteByUserId: jest.fn(),
      exportByUserId: jest.fn(),
    };

    mockMessageRepository = {
      create: jest.fn(),
      findById: jest.fn(),
      findByConversationId: jest.fn(),
      findByContentType: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      softDelete: jest.fn(),
      deleteByUserId: jest.fn(),
      exportByUserId: jest.fn(),
      archiveOldMessages: jest.fn(),
      searchMessages: jest.fn(),
      findExpiredMessages: jest.fn(),
    };

    conversationCompactor = new ConversationCompactor(
      mockConversationRepository,
      mockMessageRepository,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
    conversationCompactor.stop();
  });

  describe("compactConversations", () => {
    it("should archive old messages for eligible conversations", async () => {
      const mockConversations: Conversation[] = [
        {
          id: "conv1",
          type: ConversationType.DIRECT,
          creatorId: "user1",
          meta: {},
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockConversationRepository.findConversationsWithOldMessages.mockResolvedValue(
        mockConversations,
      );
      mockMessageRepository.archiveOldMessages.mockResolvedValue(10);

      // Access private method for testing
      await (conversationCompactor as any).compactConversations();

      expect(
        mockConversationRepository.findConversationsWithOldMessages,
      ).toHaveBeenCalled();
      expect(mockMessageRepository.archiveOldMessages).toHaveBeenCalledWith(
        "conv1",
        expect.any(Date),
      );
    });

    it("should do nothing if no conversations need compaction", async () => {
      mockConversationRepository.findConversationsWithOldMessages.mockResolvedValue(
        [],
      );

      await (conversationCompactor as any).compactConversations();

      expect(
        mockConversationRepository.findConversationsWithOldMessages,
      ).toHaveBeenCalled();
      expect(mockMessageRepository.archiveOldMessages).not.toHaveBeenCalled();
    });
  });
});