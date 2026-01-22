import { AttachmentScanner } from "../../../src/background-jobs/AttachmentScanner";
import { AttachmentRepository } from "../../../src/domain/repositories/AttachmentRepository";
import { AiIntegrationService } from "../../../src/application/services/AiIntegrationService";
import {
  AttachmentScanStatus,
  AttachmentWithScanStatus,
} from "../../../src/domain/models/Attachment";

describe("AttachmentScanner", () => {
  let attachmentScanner: AttachmentScanner;
  let mockAttachmentRepository: jest.Mocked<AttachmentRepository>;
  let mockAiIntegrationService: jest.Mocked<AiIntegrationService>;

  beforeEach(() => {
    mockAttachmentRepository = {
      findUnscannedAttachments: jest.fn(),
      updateScanStatus: jest.fn(),
      findById: jest.fn(),
      findByMessageId: jest.fn(),
    };

    mockAiIntegrationService = {
      scanAttachment: jest.fn(),
      generateSmartReplies: jest.fn(),
      voiceToText: jest.fn(),
      detectSpam: jest.fn(),
    } as any;

    attachmentScanner = new AttachmentScanner(
      mockAttachmentRepository,
      mockAiIntegrationService,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
    attachmentScanner.stop();
  });

  describe("scanAttachments", () => {
    it("should scan pending attachments and update status", async () => {
      const mockAttachments: AttachmentWithScanStatus[] = [
        {
          id: "1",
          messageId: "msg1",
          storageRef: "http://example.com/image.jpg",
          size: 1024,
          createdAt: new Date(),
          scanStatus: AttachmentScanStatus.PENDING,
        },
      ];

      mockAttachmentRepository.findUnscannedAttachments.mockResolvedValue(
        mockAttachments,
      );
      mockAiIntegrationService.scanAttachment.mockResolvedValue(
        AttachmentScanStatus.CLEAN,
      );

      // Access private method for testing
      await (attachmentScanner as any).scanAttachments();

      expect(
        mockAttachmentRepository.findUnscannedAttachments,
      ).toHaveBeenCalled();
      expect(mockAiIntegrationService.scanAttachment).toHaveBeenCalledWith(
        "http://example.com/image.jpg",
      );

      expect(mockAttachmentRepository.updateScanStatus).toHaveBeenCalledWith(
        "1",
        AttachmentScanStatus.CLEAN,
      );
    });

    it("should handle infected attachments", async () => {
      const mockAttachments: AttachmentWithScanStatus[] = [
        {
          id: "1",
          messageId: "msg1",
          storageRef: "http://example.com/virus.exe",
          size: 1024,
          createdAt: new Date(),
          scanStatus: AttachmentScanStatus.PENDING,
        },
      ];

      mockAttachmentRepository.findUnscannedAttachments
        .mockResolvedValueOnce(mockAttachments)
        .mockResolvedValue([]);
      mockAiIntegrationService.scanAttachment.mockResolvedValue(
        AttachmentScanStatus.INFECTED,
      );

      await (attachmentScanner as any).scanAttachments();

      expect(mockAiIntegrationService.scanAttachment).toHaveBeenCalledWith(
        "http://example.com/virus.exe",
      );

      expect(mockAttachmentRepository.updateScanStatus).toHaveBeenCalledWith(
        "1",
        AttachmentScanStatus.INFECTED,
      );
    });

    it("should handle errors when querying for unscanned attachments", async () => {
      const error = new Error("Database error");
      mockAttachmentRepository.findUnscannedAttachments.mockRejectedValue(error);

      await expect((attachmentScanner as any).scanAttachments()).rejects.toThrow(
        "Database error",
      );

      expect(
        mockAttachmentRepository.findUnscannedAttachments,
      ).toHaveBeenCalled();
      expect(mockAiIntegrationService.scanAttachment).not.toHaveBeenCalled();
    });

    it("should handle errors when scanning individual attachments", async () => {
      const mockAttachments: AttachmentWithScanStatus[] = [
        {
          id: "1",
          messageId: "msg1",
          storageRef: "http://example.com/image.jpg",
          size: 1024,
          createdAt: new Date(),
          scanStatus: AttachmentScanStatus.PENDING,
        },
      ];

      mockAttachmentRepository.findUnscannedAttachments.mockResolvedValue(
        mockAttachments,
      );
      mockAiIntegrationService.scanAttachment.mockRejectedValue(
        new Error("Scan service unavailable"),
      );

      await (attachmentScanner as any).scanAttachments();

      expect(mockAiIntegrationService.scanAttachment).toHaveBeenCalledWith(
        "http://example.com/image.jpg",
      );

      // Should mark attachment as pending review when scan fails
      expect(mockAttachmentRepository.updateScanStatus).toHaveBeenCalledWith(
        "1",
        AttachmentScanStatus.PENDING_REVIEW,
      );
    });

    it("should not scan attachments when none are found", async () => {
      mockAttachmentRepository.findUnscannedAttachments.mockResolvedValue([]);

      await (attachmentScanner as any).scanAttachments();

      expect(
        mockAttachmentRepository.findUnscannedAttachments,
      ).toHaveBeenCalled();
      expect(mockAiIntegrationService.scanAttachment).not.toHaveBeenCalled();
      expect(mockAttachmentRepository.updateScanStatus).not.toHaveBeenCalled();
    });
  });
});