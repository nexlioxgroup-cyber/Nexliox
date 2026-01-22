import { describe, it, expect, beforeEach } from "@jest/globals";
import { ModelHealthService } from "../../src/application/services/ModelHealthService";

// Mock model repository
const mockModelRepository = {
  findAll: jest.fn(),
  updateEnabledStatus: jest.fn()
};

describe("ModelHealthService", () => {
  let modelHealthService: ModelHealthService;

  beforeEach(() => {
    modelHealthService = new ModelHealthService(
      mockModelRepository as any
    );
    
    // Clear all mocks
    jest.clearAllMocks();
  });

  describe("checkModelHealth", () => {
    it("should disable model when error rate exceeds threshold", async () => {
      const mockModels = [
        {
          id: "model-1",
          modelName: "gpt-3.5-turbo",
          version: "1.0",
          isEnabled: true,
          errorCount: 15, // 15% error rate
          successCount: 85,
          totalCount: 100,
          provider: "openai",
          driftScore: 0.1,
          lastChecked: new Date(),
          createdAt: new Date(),
          updatedAt: new Date(),
          getErrorRate: jest.fn().mockReturnValue(0.15) // 15% error rate
        }
      ];
      
      mockModelRepository.findAll.mockResolvedValue(mockModels);
      mockModelRepository.updateEnabledStatus.mockResolvedValue(undefined);
      
      await modelHealthService.checkModelHealth();
      
      expect(mockModelRepository.updateEnabledStatus).toHaveBeenCalledWith("model-1", false);
    });

    it("should enable model when error rate improves", async () => {
      const mockModels = [
        {
          id: "model-1",
          modelName: "gpt-3.5-turbo",
          version: "1.0",
          isEnabled: false,
          errorCount: 5,
          successCount: 95,
          totalCount: 100,
          provider: "openai",
          driftScore: 0.1,
          lastChecked: new Date(),
          createdAt: new Date(),
          updatedAt: new Date(),
          getErrorRate: jest.fn().mockReturnValue(0.05) // 5% error rate
        }
      ];
      
      mockModelRepository.findAll.mockResolvedValue(mockModels);
      mockModelRepository.updateEnabledStatus.mockResolvedValue(undefined);
      
      await modelHealthService.checkModelHealth();
      
      expect(mockModelRepository.updateEnabledStatus).toHaveBeenCalledWith("model-1", true);
    });

    it("should skip health check for models with insufficient requests", async () => {
      const mockModels = [
        {
          id: "model-1",
          modelName: "gpt-3.5-turbo",
          version: "1.0",
          isEnabled: true,
          errorCount: 0,
          successCount: 20, // Less than minimum threshold of 25
          totalCount: 20,
          provider: "openai",
          driftScore: 0.1,
          lastChecked: new Date(),
          createdAt: new Date(),
          updatedAt: new Date(),
          getErrorRate: jest.fn().mockReturnValue(0)
        }
      ];
      
      mockModelRepository.findAll.mockResolvedValue(mockModels);
      
      await modelHealthService.checkModelHealth();
      
      expect(mockModelRepository.updateEnabledStatus).not.toHaveBeenCalled();
    });

    it("should handle errors gracefully", async () => {
      mockModelRepository.findAll.mockRejectedValue(new Error("Database error"));
      
      // The service logs the error and rethrows it, so we expect it to reject
      await expect(modelHealthService.checkModelHealth()).rejects.toThrow("Database error");
    });
  });
});