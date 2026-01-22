import { describe, it, expect, beforeEach } from "@jest/globals";
import { DsrComplianceService } from "../../src/application/compliance/DsrComplianceService";

// Mock repositories
const mockAiRequestRepository = {
  findAllByStatus: jest.fn(),
  deleteById: jest.fn()
};

const mockExportRequestRepository = {
  save: jest.fn(),
  findById: jest.fn()
};

const mockDeletionRequestRepository = {
  save: jest.fn(),
  findById: jest.fn()
};

const mockAnonymizationRequestRepository = {
  save: jest.fn(),
  findById: jest.fn()
};

describe("DsrComplianceService", () => {
  let dsrComplianceService: DsrComplianceService;

  beforeEach(() => {
    dsrComplianceService = new DsrComplianceService(
      mockAiRequestRepository as any,
      mockExportRequestRepository as any,
      mockDeletionRequestRepository as any,
      mockAnonymizationRequestRepository as any
    );
    
    // Clear all mocks
    jest.clearAllMocks();
  });

  describe("exportUserData", () => {
    it("should create export request and return file path", async () => {
      mockAiRequestRepository.findAllByStatus.mockResolvedValue([]);
      mockExportRequestRepository.save.mockImplementation(async (request) => request);
      
      const userId = "test-user-id";
      const filePath = await dsrComplianceService.exportUserData(userId);
      
      expect(filePath).toContain(".json");
      expect(mockExportRequestRepository.save).toHaveBeenCalled();
      expect(mockAiRequestRepository.findAllByStatus).toHaveBeenCalledWith("completed");
    });

    it("should handle errors gracefully", async () => {
      mockAiRequestRepository.findAllByStatus.mockRejectedValue(new Error("Database error"));
      
      const userId = "test-user-id";
      await expect(dsrComplianceService.exportUserData(userId)).rejects.toThrow("Database error");
    });
  });

  describe("deleteUserData", () => {
    it("should create deletion request and delete user data", async () => {
      mockAiRequestRepository.findAllByStatus.mockResolvedValue([
        { id: "request-1", userId: "test-user-id" },
        { id: "request-2", userId: "other-user-id" }
      ]);
      mockDeletionRequestRepository.save.mockImplementation(async (request) => request);
      mockAiRequestRepository.deleteById.mockResolvedValue(undefined);
      
      const userId = "test-user-id";
      await dsrComplianceService.deleteUserData(userId);
      
      expect(mockDeletionRequestRepository.save).toHaveBeenCalled();
      expect(mockAiRequestRepository.deleteById).toHaveBeenCalledWith("request-1");
      expect(mockAiRequestRepository.deleteById).toHaveBeenCalledTimes(1);
    });

    it("should handle errors gracefully", async () => {
      mockAiRequestRepository.findAllByStatus.mockRejectedValue(new Error("Database error"));
      
      const userId = "test-user-id";
      await expect(dsrComplianceService.deleteUserData(userId)).rejects.toThrow("Database error");
    });
  });

  describe("anonymizeUserData", () => {
    it("should create anonymization request", async () => {
      mockAiRequestRepository.findAllByStatus.mockResolvedValue([
        { id: "request-1", userId: "test-user-id" }
      ]);
      mockAnonymizationRequestRepository.save.mockImplementation(async (request) => request);
      
      const userId = "test-user-id";
      await dsrComplianceService.anonymizeUserData(userId);
      
      expect(mockAnonymizationRequestRepository.save).toHaveBeenCalled();
    });

    it("should handle errors gracefully", async () => {
      mockAiRequestRepository.findAllByStatus.mockRejectedValue(new Error("Database error"));
      
      const userId = "test-user-id";
      await expect(dsrComplianceService.anonymizeUserData(userId)).rejects.toThrow("Database error");
    });
  });

  describe("checkUserDataExists", () => {
    it("should return true when user data exists", async () => {
      mockAiRequestRepository.findAllByStatus.mockResolvedValue([
        { id: "request-1", userId: "test-user-id" }
      ]);
      
      const userId = "test-user-id";
      const exists = await dsrComplianceService.checkUserDataExists(userId);
      
      expect(exists).toBe(true);
      expect(mockAiRequestRepository.findAllByStatus).toHaveBeenCalledWith("completed");
    });

    it("should return false when user data does not exist", async () => {
      mockAiRequestRepository.findAllByStatus.mockResolvedValue([
        { id: "request-1", userId: "other-user-id" }
      ]);
      
      const userId = "test-user-id";
      const exists = await dsrComplianceService.checkUserDataExists(userId);
      
      expect(exists).toBe(false);
    });

    it("should handle errors gracefully", async () => {
      mockAiRequestRepository.findAllByStatus.mockRejectedValue(new Error("Database error"));
      
      const userId = "test-user-id";
      await expect(dsrComplianceService.checkUserDataExists(userId)).rejects.toThrow("Database error");
    });
  });

  describe("getExportRequestStatus", () => {
    it("should retrieve export request status", async () => {
      const mockExportRequest = { id: "export-1", status: "completed" };
      mockExportRequestRepository.findById.mockResolvedValue(mockExportRequest);
      
      const status = await dsrComplianceService.getExportRequestStatus("export-1");
      
      expect(status).toEqual(mockExportRequest);
      expect(mockExportRequestRepository.findById).toHaveBeenCalledWith("export-1");
    });

    it("should handle errors gracefully", async () => {
      mockExportRequestRepository.findById.mockRejectedValue(new Error("Database error"));
      
      await expect(dsrComplianceService.getExportRequestStatus("export-1")).rejects.toThrow("Database error");
    });
  });

  describe("getDeletionRequestStatus", () => {
    it("should retrieve deletion request status", async () => {
      const mockDeletionRequest = { id: "deletion-1", status: "completed" };
      mockDeletionRequestRepository.findById.mockResolvedValue(mockDeletionRequest);
      
      const status = await dsrComplianceService.getDeletionRequestStatus("deletion-1");
      
      expect(status).toEqual(mockDeletionRequest);
      expect(mockDeletionRequestRepository.findById).toHaveBeenCalledWith("deletion-1");
    });

    it("should handle errors gracefully", async () => {
      mockDeletionRequestRepository.findById.mockRejectedValue(new Error("Database error"));
      
      await expect(dsrComplianceService.getDeletionRequestStatus("deletion-1")).rejects.toThrow("Database error");
    });
  });

  describe("getAnonymizationRequestStatus", () => {
    it("should retrieve anonymization request status", async () => {
      const mockAnonymizationRequest = { id: "anonymization-1", status: "completed" };
      mockAnonymizationRequestRepository.findById.mockResolvedValue(mockAnonymizationRequest);
      
      const status = await dsrComplianceService.getAnonymizationRequestStatus("anonymization-1");
      
      expect(status).toEqual(mockAnonymizationRequest);
      expect(mockAnonymizationRequestRepository.findById).toHaveBeenCalledWith("anonymization-1");
    });

    it("should handle errors gracefully", async () => {
      mockAnonymizationRequestRepository.findById.mockRejectedValue(new Error("Database error"));
      
      await expect(dsrComplianceService.getAnonymizationRequestStatus("anonymization-1")).rejects.toThrow("Database error");
    });
  });
});