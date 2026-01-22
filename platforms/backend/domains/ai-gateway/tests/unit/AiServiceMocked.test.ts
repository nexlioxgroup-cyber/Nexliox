// Mock external API clients
jest.mock('openai', () => {
  return {
    OpenAI: jest.fn().mockImplementation(() => ({
      moderations: {
        create: jest.fn().mockResolvedValue({
          results: [{
            categories: {},
            category_scores: {}
          }]
        })
      },
      embeddings: {
        create: jest.fn().mockResolvedValue({
          data: [{
            embedding: [0.1, 0.2, 0.3]
          }]
        })
      },
      completions: {
        create: jest.fn().mockResolvedValue({
          choices: [{
            text: "Test summary"
          }]
        })
      }
    }))
  };
});

jest.mock('@anthropic-ai/sdk', () => {
  return jest.fn().mockImplementation(() => ({
    completions: {
      create: jest.fn().mockResolvedValue({
        completion: "Test response"
      })
    }
  }));
});

jest.mock('cohere-ai', () => {
  return {
    CohereClient: jest.fn().mockImplementation(() => ({
      classify: jest.fn().mockResolvedValue({
        classifications: [{
          prediction: "test",
          confidence: 0.9
        }]
      })
    }))
  };
});

// Import after mocks
import { AiService } from "../../src/application/services/AiService";
import { AiRequestEntity } from "../../src/domain/models/AiRequest";
import { ModelService } from "../../src/application/services/ModelService";
import { FeatureFlagService } from "../../src/application/services/FeatureFlagService";
import { ModelCostRepository } from "../../src/domain/repositories/ModelCostRepository";
import { ModelVersionRepository } from "../../src/domain/repositories/ModelVersionRepository";
import { EmbeddingCacheRepository } from "../../src/domain/repositories/EmbeddingCacheRepository";

describe("AiService (Mocked)", () => {
  let aiService: AiService;

  beforeEach(() => {
    // Create mock repositories
    const mockModelCostRepository = {} as ModelCostRepository;
    const mockModelVersionRepository = {} as ModelVersionRepository;
    const mockEmbeddingCacheRepository = {} as EmbeddingCacheRepository;
  
    // Create services with mocked dependencies
    const featureFlagService = new FeatureFlagService();
    const modelService = new ModelService(featureFlagService);
  
    aiService = new AiService(
      modelService,
      featureFlagService,
      mockModelCostRepository,
      mockModelVersionRepository,
      mockEmbeddingCacheRepository
    );
  });

  describe("getAvailableModels", () => {
    it("should return a list of available models", async () => {
      const models = await aiService.getAvailableModels();

      expect(models).toBeInstanceOf(Array);
      expect(models.length).toBeGreaterThan(0);

      // Check that each model has the required properties
      models.forEach((model) => {
        expect(model).toHaveProperty("id");
        expect(model).toHaveProperty("name");
        expect(model).toHaveProperty("version");
        expect(model).toHaveProperty("latencyClass");
      });
    });
  });
});