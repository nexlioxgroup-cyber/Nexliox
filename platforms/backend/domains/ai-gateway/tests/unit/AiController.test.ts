import { describe, it, expect, beforeEach } from "@jest/globals";
import { AiController } from "../../src/presentation/controllers/AiController";
import { ModelService } from "../../src/application/services/ModelService";
import { FeatureFlagService } from "../../src/application/services/FeatureFlagService";
import { ModelCostRepository } from "../../src/domain/repositories/ModelCostRepository";
import { ModelVersionRepository } from "../../src/domain/repositories/ModelVersionRepository";
import { EmbeddingCacheRepository } from "../../src/domain/repositories/EmbeddingCacheRepository";

// Mock Fastify
const mockFastify = {
  post: jest.fn(),
  get: jest.fn(),
};

// Mock repositories
const mockModelCostRepository = {} as ModelCostRepository;
const mockModelVersionRepository = {} as ModelVersionRepository;
const mockEmbeddingCacheRepository = {} as EmbeddingCacheRepository;

describe("AiController", () => {
  let aiController: AiController;
  let modelService: ModelService;
  let featureFlagService: FeatureFlagService;

  beforeEach(() => {
    featureFlagService = new FeatureFlagService();
    modelService = new ModelService(featureFlagService);
    aiController = new AiController(
      modelService,
      featureFlagService,
      mockModelCostRepository,
      mockModelVersionRepository,
      mockEmbeddingCacheRepository
    );
  });

  describe("registerRoutes", () => {
    it("should register all AI routes", async () => {
      await aiController.registerRoutes(mockFastify as any);
      
      // Verify that the expected routes were registered
      expect(mockFastify.post).toHaveBeenCalledWith("/ai/moderate", expect.any(Function));
      expect(mockFastify.post).toHaveBeenCalledWith("/ai/embeddings", expect.any(Function));
      expect(mockFastify.post).toHaveBeenCalledWith("/ai/embeddings/batch", expect.any(Function));
      expect(mockFastify.post).toHaveBeenCalledWith("/ai/rank", expect.any(Function));
      expect(mockFastify.post).toHaveBeenCalledWith("/ai/caption", expect.any(Function));
      expect(mockFastify.post).toHaveBeenCalledWith("/ai/summarize", expect.any(Function));
      expect(mockFastify.post).toHaveBeenCalledWith("/ai/chatbot/query", expect.any(Function));
      expect(mockFastify.post).toHaveBeenCalledWith("/ai/classify", expect.any(Function));
      expect(mockFastify.get).toHaveBeenCalledWith("/ai/models", expect.any(Function));
    });
  });

  describe("moderate", () => {
    it("should have a moderate method", () => {
      expect(aiController).toHaveProperty("moderate");
    });
  });

  describe("generateEmbedding", () => {
    it("should have a generateEmbedding method", () => {
      expect(aiController).toHaveProperty("generateEmbedding");
    });
  });

  describe("generateBatchEmbeddings", () => {
    it("should have a generateBatchEmbeddings method", () => {
      expect(aiController).toHaveProperty("generateBatchEmbeddings");
    });
  });

  describe("rank", () => {
    it("should have a rank method", () => {
      expect(aiController).toHaveProperty("rank");
    });
  });

  describe("generateCaption", () => {
    it("should have a generateCaption method", () => {
      expect(aiController).toHaveProperty("generateCaption");
    });
  });

  describe("summarize", () => {
    it("should have a summarize method", () => {
      expect(aiController).toHaveProperty("summarize");
    });
  });

  describe("chatbotQuery", () => {
    it("should have a chatbotQuery method", () => {
      expect(aiController).toHaveProperty("chatbotQuery");
    });
  });

  describe("classify", () => {
    it("should have a classify method", () => {
      expect(aiController).toHaveProperty("classify");
    });
  });

  describe("getAvailableModels", () => {
    it("should have a getAvailableModels method", () => {
      expect(aiController).toHaveProperty("getAvailableModels");
    });
  });
});