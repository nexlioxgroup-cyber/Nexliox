import fastify from "fastify";
import { AiController } from "../../src/presentation/controllers/AiController";
import { ModelService } from "../../src/application/services/ModelService";
import { FeatureFlagService } from "../../src/application/services/FeatureFlagService";
import { ModelCostRepository } from "../../src/domain/repositories/ModelCostRepository";
import { ModelVersionRepository } from "../../src/domain/repositories/ModelVersionRepository";
import { EmbeddingCacheRepository } from "../../src/domain/repositories/EmbeddingCacheRepository";

// Mock repository implementations
const mockModelCostRepository: ModelCostRepository = {
  save: jest.fn(),
  findByModelId: jest.fn(),
  findByProviderAndModel: jest.fn(),
  findAll: jest.fn(),
  deleteById: jest.fn(),
  updateCost: jest.fn()
};

const mockModelVersionRepository: ModelVersionRepository = {
  save: jest.fn(),
  findById: jest.fn(),
  findByNameAndVersion: jest.fn(),
  findAll: jest.fn(),
  deleteById: jest.fn(),
  updateDriftScore: jest.fn(),
  recordSuccess: jest.fn(),
  recordError: jest.fn(),
  updateEnabledStatus: jest.fn()
};

const mockEmbeddingCacheRepository: EmbeddingCacheRepository = {
  save: jest.fn(),
  findByText: jest.fn(),
  findByVectorRef: jest.fn(),
  deleteByVectorRef: jest.fn(),
  deleteExpired: jest.fn()
};

describe("End-to-End Tests: Moderate Flow", () => {
  let server: any;

  beforeAll(async () => {
    server = fastify();
    
    // Create services with mocked dependencies
    const featureFlagService = new FeatureFlagService();
    const modelService = new ModelService(featureFlagService);
    
    // Create mock AI service
    const mockAiService = {
      moderate: jest.fn().mockResolvedValue({
        score: 0.1,
        labels: ['hate'],
        confidence: 0.9
      }),
      generateEmbedding: jest.fn().mockResolvedValue({
        vectorRef: 'test-vector-ref',
        vectorMeta: {}
      }),
      generateBatchEmbeddings: jest.fn().mockResolvedValue({
        vectors: [
          { vectorRef: 'test-vector-ref-1', vectorMeta: {} },
          { vectorRef: 'test-vector-ref-2', vectorMeta: {} }
        ]
      }),
      rank: jest.fn().mockResolvedValue({
        rankedList: ['item1', 'item2', 'item3']
      }),
      generateCaption: jest.fn().mockResolvedValue({
        captions: ['Test caption'],
        transcripts: ['Test transcript']
      }),
      summarize: jest.fn().mockResolvedValue({
        summary: 'Test summary'
      }),
      chatbotQuery: jest.fn().mockResolvedValue({
        response: 'Test chatbot response'
      }),
      classifyText: jest.fn().mockResolvedValue({
        classification: 'positive',
        confidence: 0.9
      }),
      getAvailableModels: jest.fn().mockReturnValue([
        {
          id: 'test-model',
          name: 'Test Model',
          version: '1.0',
          latencyClass: 'real-time'
        }
      ])
    };
    
    const aiController = new AiController(
      modelService,
      featureFlagService,
      mockModelCostRepository,
      mockModelVersionRepository,
      mockEmbeddingCacheRepository,
      mockAiService as any
    );
    await aiController.registerRoutes(server);
    
    // Listen on a random port for testing
    await server.listen({ port: 0 });
  });

  afterAll(async () => {
    await server.close();
  });

  describe("POST /ai/moderate", () => {
    it("should moderate content and return results", async () => {
      const requestBody = {
        content: "This is a test message that should be moderated",
      };

      const response = await server.inject({
        method: "POST",
        url: "/ai/moderate",
        payload: requestBody,
      });

      expect(response.statusCode).toBe(200);
      const result = response.json();

      expect(result).toHaveProperty("score");
      expect(result).toHaveProperty("labels");
      expect(result).toHaveProperty("confidence");

      // Validate types
      expect(typeof result.score).toBe("number");
      expect(Array.isArray(result.labels)).toBe(true);
      expect(typeof result.confidence).toBe("number");
    });

    it("should handle empty content", async () => {
      const requestBody = {
        content: "",
      };

      const response = await server.inject({
        method: "POST",
        url: "/ai/moderate",
        payload: requestBody,
      });

      expect(response.statusCode).toBe(400); // Should be 400 for validation error
    });

    it("should handle error cases gracefully", async () => {
      // Test with invalid payload
      const response = await server.inject({
        method: "POST",
        url: "/ai/moderate",
        payload: {}, // Missing content
      });

      // Depending on implementation, this might be a 400 or 500
      expect([400, 500]).toContain(response.statusCode);
    });
  });
});