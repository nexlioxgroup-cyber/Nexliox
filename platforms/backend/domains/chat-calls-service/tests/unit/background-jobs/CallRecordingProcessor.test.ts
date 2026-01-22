import { CallRecordingProcessor } from "../../../src/background-jobs/CallRecordingProcessor";
import { CallSessionRepository } from "../../../src/domain/repositories/CallSessionRepository";
import { StorageService } from "../../../src/application/services/StorageService";
import { CallSession } from "../../../src/domain/models/CallSession";

describe("CallRecordingProcessor", () => {
  let callRecordingProcessor: CallRecordingProcessor;
  let mockCallSessionRepository: jest.Mocked<CallSessionRepository>;
  let mockStorageService: jest.Mocked<StorageService>;

  beforeEach(() => {
    mockCallSessionRepository = {
      findCallSessionsWithUnprocessedRecordings: jest.fn(),
      findCallSessionsWithExpiredRecordings: jest.fn(),
      update: jest.fn(),
      create: jest.fn(),
      findById: jest.fn(),
      findByConversationId: jest.fn(),
      endSession: jest.fn(),
      delete: jest.fn(),
    };

    mockStorageService = {
      download: jest.fn(),
      upload: jest.fn(),
      delete: jest.fn(),
      getSignedUrl: jest.fn(),
    };

    callRecordingProcessor = new CallRecordingProcessor(
      mockCallSessionRepository,
      mockStorageService,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
    callRecordingProcessor.stop();
  });

  describe("processCallRecordings", () => {
    it("should process unprocessed recordings", async () => {
      const mockCallSessions: CallSession[] = [
        {
          id: "call1",
          conversationId: "conv1",
          participants: [
            { userId: "user1", role: "host" },
            { userId: "user2", role: "participant" },
          ],
          startedAt: new Date(),
          endedAt: new Date(),
          recordingRef: "temp/raw-recording.webm",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockCallSessionRepository.findCallSessionsWithUnprocessedRecordings.mockResolvedValue(
        mockCallSessions,
      );
      mockStorageService.download.mockResolvedValue(
        Buffer.from("mock content"),
      );
      mockStorageService.upload.mockResolvedValue(
        "s3://bucket/recordings/processed-recording.mp3",
      );

      // Access private method for testing
      await (callRecordingProcessor as any).processCallRecordings();

      expect(
        mockCallSessionRepository.findCallSessionsWithUnprocessedRecordings,
      ).toHaveBeenCalled();
      expect(mockStorageService.download).toHaveBeenCalledWith(
        "temp/raw-recording.webm",
      );
      expect(mockStorageService.upload).toHaveBeenCalled();
      expect(mockStorageService.delete).toHaveBeenCalledWith(
        "temp/raw-recording.webm",
      );
      expect(mockCallSessionRepository.update).toHaveBeenCalledWith("call1", {
        recordingRef: "s3://bucket/recordings/processed-recording.mp3",
      });
    });
  });

  describe("enforceRecordingRetention", () => {
    it("should delete expired recordings", async () => {
      const mockExpiredSessions: CallSession[] = [
        {
          id: "call1",
          conversationId: "conv1",
          participants: [
            { userId: "user1", role: "host" },
            { userId: "user2", role: "participant" },
          ],
          startedAt: new Date(),
          endedAt: new Date(),
          recordingRef: "s3://bucket/recordings/old-recording.mp3",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockCallSessionRepository.findCallSessionsWithExpiredRecordings.mockResolvedValue(
        mockExpiredSessions,
      );

      // Access private method for testing
      await (callRecordingProcessor as any).enforceRecordingRetention();

      expect(
        mockCallSessionRepository.findCallSessionsWithExpiredRecordings,
      ).toHaveBeenCalled();
      expect(mockStorageService.delete).toHaveBeenCalledWith(
        "s3://bucket/recordings/old-recording.mp3",
      );
      expect(mockCallSessionRepository.update).toHaveBeenCalledWith("call1", {
        recordingRef: undefined,
      });
    });
  });
});
