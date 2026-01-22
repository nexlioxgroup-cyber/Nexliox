import { CallServiceImpl } from "../../src/application/services/CallService";

// Mock repository
const mockCallSessionRepository = {
  create: jest.fn(),
  findById: jest.fn(),
  findByConversationId: jest.fn(),
  update: jest.fn(),
  endSession: jest.fn(),
  delete: jest.fn(),
};

// Mock CallQualityService
const mockCallQualityService = {
  recordMetrics: jest.fn(),
  getRecentMetrics: jest.fn(),
  analyzeAndApplyQoS: jest.fn(),
  getQoSActions: jest.fn(),
  clearCallData: jest.fn(),
};

// Mock EventBus
const mockEventBus = {
  publish: jest.fn(),
};

describe("CallService", () => {
  let callService: CallServiceImpl;

  beforeEach(() => {
    // Clear all mocks
    jest.clearAllMocks();

    // Create new instance of CallService with mock repository and service
    callService = new CallServiceImpl(
      mockCallSessionRepository as any,
      mockCallQualityService as any,
    );
    
    // Set event bus
    callService.setEventBus(mockEventBus);
  });

  describe("startCall", () => {
    it("should start a call with provided participants", async () => {
      const participants = [
        { userId: "user-1", role: "host" },
        { userId: "user-2", role: "participant" },
      ];

      const callSession = {
        id: "call-1",
        conversationId: "conv-1",
        participants,
        startedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockCallSessionRepository.create.mockResolvedValue(callSession);

      const result = await callService.startCall(
        "conv-1",
        "user-1",
        participants,
      );

      expect(mockCallSessionRepository.create).toHaveBeenCalledWith({
        conversationId: "conv-1",
        participants,
        startedAt: expect.any(Date),
        updatedAt: expect.any(Date),
      });

      expect(result).toEqual(callSession);
    });

    it("should add initiator to participants if not already present", async () => {
      const participants = [{ userId: "user-2", role: "participant" }];

      const expectedParticipants = [
        { userId: "user-2", role: "participant" },
        { userId: "user-1", role: "host" },
      ];

      const callSession = {
        id: "call-1",
        conversationId: "conv-1",
        participants: expectedParticipants,
        startedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockCallSessionRepository.create.mockResolvedValue(callSession);

      const result = await callService.startCall(
        "conv-1",
        "user-1",
        participants,
      );

      expect(mockCallSessionRepository.create).toHaveBeenCalledWith({
        conversationId: "conv-1",
        participants: expectedParticipants,
        startedAt: expect.any(Date),
        updatedAt: expect.any(Date),
      });

      expect(result).toEqual(callSession);
    });
  });

  describe("endCall", () => {
    it("should end a call session and clear quality data", async () => {
      const endedAt = new Date();
      const callSession = {
        id: "call-1",
        conversationId: "conv-1",
        participants: [],
        startedAt: new Date(),
        endedAt,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockCallSessionRepository.endSession.mockResolvedValue(callSession);

      const result = await callService.endCall("call-1");

      expect(mockCallSessionRepository.endSession).toHaveBeenCalledWith(
        "call-1",
        expect.any(Date),
      );
      expect(mockCallQualityService.clearCallData).toHaveBeenCalledWith(
        "call-1",
      );
      expect(result).toEqual(callSession);
    });
  });

  describe("getCallSessionById", () => {
    it("should retrieve a call session by ID", async () => {
      const callSession = {
        id: "call-1",
        conversationId: "conv-1",
        participants: [],
        startedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockCallSessionRepository.findById.mockResolvedValue(callSession);

      const result = await callService.getCallSessionById("call-1");

      expect(mockCallSessionRepository.findById).toHaveBeenCalledWith("call-1");
      expect(result).toEqual(callSession);
    });

    it("should return null if call session is not found", async () => {
      mockCallSessionRepository.findById.mockResolvedValue(null);

      const result = await callService.getCallSessionById("call-1");

      expect(mockCallSessionRepository.findById).toHaveBeenCalledWith("call-1");
      expect(result).toBeNull();
    });
  });

  describe("updateCallSession", () => {
    it("should update a call session", async () => {
      const callSession = {
        id: "call-1",
        conversationId: "conv-1",
        participants: [],
        startedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const updates = {
        participants: [{ userId: "user-1", role: "host" }],
      };

      mockCallSessionRepository.update.mockResolvedValue(callSession);

      const result = await callService.updateCallSession("call-1", updates);

      expect(mockCallSessionRepository.update).toHaveBeenCalledWith(
        "call-1",
        updates,
      );
      expect(result).toEqual(callSession);
    });
  });

  describe("addRecordingToCall", () => {
    it("should add a recording reference to a call session", async () => {
      const callSession = {
        id: "call-1",
        conversationId: "conv-1",
        participants: [],
        recordingRef: "s3://bucket/recording.mp4",
        startedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockCallSessionRepository.update.mockResolvedValue(callSession);

      const result = await callService.addRecordingToCall(
        "call-1",
        "s3://bucket/recording.mp4",
      );

      expect(mockCallSessionRepository.update).toHaveBeenCalledWith("call-1", {
        recordingRef: "s3://bucket/recording.mp4",
      });
      expect(result).toEqual(callSession);
    });
  });

  describe("recordCallMetrics", () => {
    it("should record call metrics and return QoS actions", async () => {
      const metrics = {
        packetLoss: 10,
        rtt: 200,
        jitter: 15,
        bitrate: 1000,
        timestamp: Date.now(),
      };

      const qosAction = {
        type: "REDUCE_BITRATE" as const,
        reason: "high_packet_loss",
        severity: "MEDIUM" as const,
        timestamp: Date.now(),
      };

      mockCallQualityService.analyzeAndApplyQoS.mockResolvedValue(qosAction);

      const result = await callService.recordCallMetrics("call-1", metrics);

      expect(mockCallQualityService.recordMetrics).toHaveBeenCalledWith(
        "call-1",
        metrics,
      );
      expect(mockCallQualityService.analyzeAndApplyQoS).toHaveBeenCalledWith(
        "call-1",
      );
      expect(result).toEqual(qosAction);
    });

    it("should record call metrics and return null when no QoS action is needed", async () => {
      const metrics = {
        packetLoss: 2,
        rtt: 50,
        jitter: 5,
        bitrate: 2000,
        timestamp: Date.now(),
      };

      mockCallQualityService.analyzeAndApplyQoS.mockResolvedValue(null);

      const result = await callService.recordCallMetrics("call-1", metrics);

      expect(mockCallQualityService.recordMetrics).toHaveBeenCalledWith(
        "call-1",
        metrics,
      );
      expect(mockCallQualityService.analyzeAndApplyQoS).toHaveBeenCalledWith(
        "call-1",
      );
      expect(result).toBeNull();
    });
  });

  describe("getCallMetrics", () => {
    it("should retrieve call metrics", async () => {
      const metrics = [
        {
          packetLoss: 10,
          rtt: 200,
          jitter: 15,
          bitrate: 1000,
          timestamp: Date.now(),
        },
        {
          packetLoss: 8,
          rtt: 180,
          jitter: 20,
          bitrate: 800,
          timestamp: Date.now() - 3000,
        },
      ];

      mockCallQualityService.getRecentMetrics.mockResolvedValue(metrics);

      const result = await callService.getCallMetrics("call-1");

      expect(mockCallQualityService.getRecentMetrics).toHaveBeenCalledWith(
        "call-1",
        undefined,
      );
      expect(result).toEqual(metrics);
    });

    it("should retrieve call metrics with limit", async () => {
      const metrics = [
        {
          packetLoss: 10,
          rtt: 200,
          jitter: 15,
          bitrate: 1000,
          timestamp: Date.now(),
        },
      ];

      mockCallQualityService.getRecentMetrics.mockResolvedValue(metrics);

      const result = await callService.getCallMetrics("call-1", 1);

      expect(mockCallQualityService.getRecentMetrics).toHaveBeenCalledWith(
        "call-1",
        1,
      );
      expect(result).toEqual(metrics);
    });
  });

  describe("getQoSActions", () => {
    it("should retrieve QoS actions", async () => {
      const qosActions = [
        {
          type: "REDUCE_BITRATE" as const,
          reason: "high_packet_loss",
          severity: "MEDIUM" as const,
          timestamp: Date.now(),
        },
        {
          type: "NOTIFY_USER" as const,
          reason: "moderate_jitter",
          severity: "LOW" as const,
          timestamp: Date.now(),
        },
      ];

      mockCallQualityService.getQoSActions.mockResolvedValue(qosActions);

      const result = await callService.getQoSActions("call-1");

      expect(mockCallQualityService.getQoSActions).toHaveBeenCalledWith("call-1");
      expect(result).toEqual(qosActions);
    });
  });
});