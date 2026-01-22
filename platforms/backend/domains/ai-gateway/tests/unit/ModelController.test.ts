import { describe, it, expect, beforeEach, jest } from "@jest/globals";
import { ModelController } from "../../src/presentation/controllers/ModelController";
import { ModelService } from "../../src/application/services/ModelService";
import { FeatureFlagService } from "../../src/application/services/FeatureFlagService";

// Mock Fastify
const mockFastify = {
  post: jest.fn(),
  get: jest.fn(),
  put: jest.fn(),
};

describe("ModelController", () => {
  let modelController: ModelController;
  let modelService: ModelService;

  beforeEach(() => {
    // Mock the ModelService methods
    modelService = {
      registerModel: jest.fn(),
      getModel: jest.fn(),
      getAllModels: jest.fn(),
      updateDriftScore: jest.fn(),
      detectModelDrift: jest.fn(),
    } as unknown as ModelService;

    // Override the modelService in the controller
    modelController = new ModelController();
    (modelController as any).modelService = modelService;
  });

  describe("constructor", () => {
    it("should create a ModelController instance", () => {
      const controller = new ModelController();
      expect(controller).toBeDefined();
      expect(controller).toBeInstanceOf(ModelController);
    });
  });

  describe("registerRoutes", () => {
    it("should register all model routes", async () => {
      await modelController.registerRoutes(mockFastify as any);
      
      // Verify that the expected routes were registered
      expect(mockFastify.post).toHaveBeenCalledWith("/models", expect.any(Function));
      expect(mockFastify.get).toHaveBeenCalledWith("/models/:id", expect.any(Function));
      expect(mockFastify.get).toHaveBeenCalledWith("/models", expect.any(Function));
      expect(mockFastify.put).toHaveBeenCalledWith("/models/:id/drift", expect.any(Function));
      expect(mockFastify.get).toHaveBeenCalledWith("/models/:id/drift", expect.any(Function));
    });
  });

  describe("registerModel", () => {
    it("should register a new model", async () => {
      const mockRequest = {
        body: {
          provider: "openai",
          modelName: "gpt-3.5-turbo",
          version: "1.0",
        },
      };
      
      const mockReply = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn(),
      };
      
      const mockModel = {
        id: "model-123",
        provider: "openai",
        modelName: "gpt-3.5-turbo",
        version: "1.0",
      };
      
      (modelService.registerModel as jest.Mock).mockReturnValue(mockModel);
      
      await modelController.registerModel(mockRequest as any, mockReply as any);
      
      expect(modelService.registerModel).toHaveBeenCalledWith(
        "openai",
        "gpt-3.5-turbo",
        "1.0"
      );
      expect(mockReply.status).toHaveBeenCalledWith(201);
      expect(mockReply.send).toHaveBeenCalledWith(mockModel);
    });

    it("should handle errors when registering a model", async () => {
      const mockRequest = {
        body: {
          provider: "openai",
          modelName: "gpt-3.5-turbo",
          version: "1.0",
        },
      };
      
      const mockReply = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn(),
      };
      
      const errorMessage = "Failed to register model";
      (modelService.registerModel as jest.Mock).mockImplementation(() => {
        throw new Error(errorMessage);
      });
      
      await modelController.registerModel(mockRequest as any, mockReply as any);
      
      expect(mockReply.status).toHaveBeenCalledWith(500);
      expect(mockReply.send).toHaveBeenCalledWith({
        error: "Failed to register model",
        details: errorMessage,
      });
    });
  });

  describe("getModel", () => {
    it("should retrieve a model by ID", async () => {
      const mockRequest = {
        params: {
          id: "model-123",
        },
      };
      
      const mockReply = {
        send: jest.fn(),
      };
      
      const mockModel = {
        id: "model-123",
        provider: "openai",
        modelName: "gpt-3.5-turbo",
        version: "1.0",
      };
      
      (modelService.getModel as jest.Mock).mockReturnValue(mockModel);
      
      await modelController.getModel(mockRequest as any, mockReply as any);
      
      expect(modelService.getModel).toHaveBeenCalledWith("model-123");
      expect(mockReply.send).toHaveBeenCalledWith(mockModel);
    });

    it("should return 404 when model is not found", async () => {
      const mockRequest = {
        params: {
          id: "non-existent-model",
        },
      };
      
      const mockReply = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn(),
      };
      
      (modelService.getModel as jest.Mock).mockReturnValue(null);
      
      await modelController.getModel(mockRequest as any, mockReply as any);
      
      expect(modelService.getModel).toHaveBeenCalledWith("non-existent-model");
      expect(mockReply.status).toHaveBeenCalledWith(404);
      expect(mockReply.send).toHaveBeenCalledWith({ error: "Model not found" });
    });

    it("should handle errors when retrieving a model", async () => {
      const mockRequest = {
        params: {
          id: "model-123",
        },
      };
      
      const mockReply = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn(),
      };
      
      const errorMessage = "Failed to retrieve model";
      (modelService.getModel as jest.Mock).mockImplementation(() => {
        throw new Error(errorMessage);
      });
      
      await modelController.getModel(mockRequest as any, mockReply as any);
      
      expect(mockReply.status).toHaveBeenCalledWith(500);
      expect(mockReply.send).toHaveBeenCalledWith({
        error: "Failed to retrieve model",
        details: errorMessage,
      });
    });
  });

  describe("getAllModels", () => {
    it("should retrieve all models", async () => {
      const mockRequest = {};
      
      const mockReply = {
        send: jest.fn(),
      };
      
      const mockModels = [
        {
          id: "model-123",
          provider: "openai",
          modelName: "gpt-3.5-turbo",
          version: "1.0",
        },
        {
          id: "model-456",
          provider: "anthropic",
          modelName: "claude-2",
          version: "1.0",
        },
      ];
      
      (modelService.getAllModels as jest.Mock).mockReturnValue(mockModels);
      
      await modelController.getAllModels(mockRequest as any, mockReply as any);
      
      expect(modelService.getAllModels).toHaveBeenCalled();
      expect(mockReply.send).toHaveBeenCalledWith(mockModels);
    });

    it("should handle errors when retrieving all models", async () => {
      const mockRequest = {};
      
      const mockReply = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn(),
      };
      
      const errorMessage = "Failed to retrieve models";
      (modelService.getAllModels as jest.Mock).mockImplementation(() => {
        throw new Error(errorMessage);
      });
      
      await modelController.getAllModels(mockRequest as any, mockReply as any);
      
      expect(mockReply.status).toHaveBeenCalledWith(500);
      expect(mockReply.send).toHaveBeenCalledWith({
        error: "Failed to retrieve models",
        details: errorMessage,
      });
    });
  });

  describe("updateDriftScore", () => {
    it("should update drift score for a model", async () => {
      const mockRequest = {
        params: {
          id: "model-123",
        },
        body: {
          driftScore: 0.75,
        },
      };
      
      const mockReply = {
        send: jest.fn(),
      };
      
      (modelService.updateDriftScore as jest.Mock).mockReturnValue(undefined);
      
      await modelController.updateDriftScore(mockRequest as any, mockReply as any);
      
      expect(modelService.updateDriftScore).toHaveBeenCalledWith("model-123", 0.75);
      expect(mockReply.send).toHaveBeenCalledWith({ message: "Drift score updated successfully" });
    });

    it("should handle errors when updating drift score", async () => {
      const mockRequest = {
        params: {
          id: "model-123",
        },
        body: {
          driftScore: 0.75,
        },
      };
      
      const mockReply = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn(),
      };
      
      const errorMessage = "Failed to update drift score";
      (modelService.updateDriftScore as jest.Mock).mockImplementation(() => {
        throw new Error(errorMessage);
      });
      
      await modelController.updateDriftScore(mockRequest as any, mockReply as any);
      
      expect(mockReply.status).toHaveBeenCalledWith(500);
      expect(mockReply.send).toHaveBeenCalledWith({
        error: "Failed to update drift score",
        details: errorMessage,
      });
    });
  });

  describe("detectModelDrift", () => {
    it("should detect model drift with default threshold", async () => {
      const mockRequest = {
        params: {
          id: "model-123",
        },
        query: {},
      };
      
      const mockReply = {
        send: jest.fn(),
      };
      
      (modelService.detectModelDrift as jest.Mock).mockReturnValue(true);
      
      await modelController.detectModelDrift(mockRequest as any, mockReply as any);
      
      expect(modelService.detectModelDrift).toHaveBeenCalledWith("model-123", 0.2);
      expect(mockReply.send).toHaveBeenCalledWith({ isDrifted: true, threshold: 0.2 });
    });

    it("should detect model drift with custom threshold", async () => {
      const mockRequest = {
        params: {
          id: "model-123",
        },
        query: {
          threshold: "0.5",
        },
      };
      
      const mockReply = {
        send: jest.fn(),
      };
      
      (modelService.detectModelDrift as jest.Mock).mockReturnValue(false);
      
      await modelController.detectModelDrift(mockRequest as any, mockReply as any);
      
      expect(modelService.detectModelDrift).toHaveBeenCalledWith("model-123", 0.5);
      expect(mockReply.send).toHaveBeenCalledWith({ isDrifted: false, threshold: 0.5 });
    });

    it("should handle errors when detecting model drift", async () => {
      const mockRequest = {
        params: {
          id: "model-123",
        },
        query: {},
      };
      
      const mockReply = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn(),
      };
      
      const errorMessage = "Failed to detect model drift";
      (modelService.detectModelDrift as jest.Mock).mockImplementation(() => {
        throw new Error(errorMessage);
      });
      
      await modelController.detectModelDrift(mockRequest as any, mockReply as any);
      
      expect(mockReply.status).toHaveBeenCalledWith(500);
      expect(mockReply.send).toHaveBeenCalledWith({
        error: "Failed to detect model drift",
        details: errorMessage,
      });
    });
  });
});