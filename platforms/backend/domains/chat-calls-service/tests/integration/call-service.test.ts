import {
  CallService,
  CallServiceImpl,
} from "../../src/application/services/CallService";
import { CallSessionRepository } from "../../src/domain/repositories/CallSessionRepository";

// Mock repositories
const mockCallSessionRepository: jest.Mocked<CallSessionRepository> = {
  create: jest.fn(),
  findById: jest.fn(),
  findByConversationId: jest.fn(),
  update: jest.fn(),
  endSession: jest.fn(),
  delete: jest.fn(),
  findCallSessionsWithUnprocessedRecordings: jest.fn(),
  findCallSessionsWithExpiredRecordings: jest.fn(),
};

describe("CallService Integration", () => {
  let callService: CallService;

  beforeEach(() => {
    const mockCallQualityService: any = {
      clearCallData: jest.fn(),
      recordMetrics: jest.fn(),
      analyzeAndApplyQoS: jest.fn().mockResolvedValue(null),
      getRecentMetrics: jest.fn().mockResolvedValue([]),
      getQoSActions: jest.fn().mockResolvedValue([]),
    };
    callService = new CallServiceImpl(mockCallSessionRepository, mockCallQualityService);

    // Clear all mocks
    jest.clearAllMocks();
  });

  describe("startCall", () => {
    it("should start a call session", async () => {
      const conversationId = "conv-123";
      const initiatorId = "user-123";
      const participants = [{ userId: "user-456", role: "participant" }];
      const callSessionId = "call-123";

      // Mock repository responses
      mockCallSessionRepository.create.mockResolvedValue({
        id: callSessionId,
        conversationId,
        participants: [...participants, { userId: initiatorId, role: "host" }],
        startedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const result = await callService.startCall(
        conversationId,
        initiatorId,
        participants,
      );

      expect(result.id).toBe(callSessionId);
      expect(mockCallSessionRepository.create).toHaveBeenCalled();
    });
  });

  describe("endCall", () => {
    it("should end a call session", async () => {
      const callSessionId = "call-123";

      // Mock repository responses
      mockCallSessionRepository.endSession.mockResolvedValue({
        id: callSessionId,
        conversationId: "conv-123",
        participants: [{ userId: "user-123", role: "host" }],
        startedAt: new Date(),
        endedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const result = await callService.endCall(callSessionId);

      expect(result.id).toBe(callSessionId);
      expect(result.endedAt).toBeDefined();
      expect(mockCallSessionRepository.endSession).toHaveBeenCalledWith(
        callSessionId,
        expect.any(Date),
      );
    });
  });
});
