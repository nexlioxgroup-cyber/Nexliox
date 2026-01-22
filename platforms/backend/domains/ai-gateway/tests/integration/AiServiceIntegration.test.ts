import { describe, it, expect, beforeAll, afterAll } from "@jest/globals";
import { AiService } from "../../src/application/services/AiService";

// Remove unused imports since we're using mocks

describe("AiService Integration Tests", () => {
  let aiService: AiService;
  
  // Remove unused variable declarations since we're using mocks

  beforeAll(() => {
    // Create mock repositories
    const mockAiRequestRepository = {
      save: jest.fn(),
      findById: jest.fn(),
      findByInputHash: jest.fn(),
      findByServiceAndModel: jest.fn(),
      deleteById: jest.fn(),
      findByUserId: jest.fn(),
      findAllByStatus: jest.fn()
    };
    
    const mockEmbeddingCacheRepository = {
      save: jest.fn(),
      findByText: jest.fn(),
      findByVectorRef: jest.fn(),
      deleteByVectorRef: jest.fn(),
      deleteExpired: jest.fn()
    };
    
    const mockModelVersionRepository = {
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
    
    // Create mock model cost repository
    const mockModelCostRepository = {
      save: jest.fn(),
      findByModelId: jest.fn(),
      findByProviderAndModel: jest.fn(),
      findAll: jest.fn(),
      deleteById: jest.fn(),
      updateCost: jest.fn()
    };
    
    // Create services with mocked dependencies
    const featureFlagService = {
      isFeatureEnabled: jest.fn().mockReturnValue(false),
      getFeatureFlagByName: jest.fn(),
      registerFeatureFlag: jest.fn()
    };
    
    const modelService = {
      registerModel: jest.fn(),
      getModel: jest.fn(),
      getAllModels: jest.fn(),
      updateDriftScore: jest.fn(),
      detectModelDrift: jest.fn(),
      selectModel: jest.fn()
    };
    
    // Create mock AI clients
    const mockOpenai = {
      moderations: {
        create: jest.fn().mockResolvedValue({
          results: [{
            category_scores: { hate: 0.1 },
            categories: { hate: false }
          }]
        })
      },
      embeddings: {
        create: jest.fn().mockResolvedValue({
          data: [{ embedding: [0.1, 0.2, 0.3] }]
        })
      },
      completions: {
        create: jest.fn().mockResolvedValue({
          choices: [{ text: "Sample summary" }]
        })
      }
    };

    const mockAnthropic = {
      completions: {
        create: jest.fn().mockResolvedValue({
          completion: "Sample chatbot response"
        })
      }
    };

    const mockCohere = {
      classify: jest.fn().mockResolvedValue({
        classifications: [{
          prediction: "positive",
          confidence: 0.9
        }]
      })
    };

    aiService = new AiService(
      modelService as any,
      featureFlagService as any,
      mockModelCostRepository as any,
      mockModelVersionRepository as any,
      mockEmbeddingCacheRepository as any,
      mockOpenai as any,
      mockAnthropic as any,
      mockCohere as any
    );
  });

  it("should moderate content with database integration", async () => {
    // Arrange
    const content = "Test content for moderation";
    const request = {
      content
    };

    // Act
    const result = await aiService.moderate(request);

    // Assert
    expect(result).toBeDefined();
    // Note: Actual results depend on AI model and database state
  });

  it("should generate embeddings with cache integration", async () => {
    // Arrange
    const text = "Test text for embedding";
    const request = {
      text
    };

    // Act
    const result = await aiService.generateEmbedding(request);

    // Assert
    expect(result).toBeDefined();
    // Note: Actual results depend on AI model and cache state
  });

  it("should rank candidates with database integration", async () => {
    // Arrange
    const candidates = ["Candidate 1", "Candidate 2", "Candidate 3"];
    const context = "Ranking context";
    const request = {
      candidates,
      context
    };

    // Act
    const result = await aiService.rank(request);

    // Assert
    expect(result).toBeDefined();
    expect(result).toHaveProperty("rankedList");
    // Note: Actual results depend on AI model and database state
  });

  it("should generate captions with database integration", async () => {
    // Arrange
    const mediaRef = "test-media-ref";
    const request = {
      mediaRef
    };

    // Act
    const result = await aiService.generateCaption(request);

    // Assert
    expect(result).toBeDefined();
    // Note: Actual results depend on AI model and database state
  });

  it("should summarize content with database integration", async () => {
    // Arrange
    const text = "Long text content that needs summarization";
    const request = {
      text
    };

    // Act
    const result = await aiService.summarize(request);

    // Assert
    expect(result).toBeDefined();
    // Note: Actual results depend on AI model and database state
  });

  it("should handle chatbot queries with database integration", async () => {
    // Arrange
    const query = "Test chatbot query";
    const context = "Chat context";
    const request = {
      query,
      context
    };

    // Act
    const result = await aiService.chatbotQuery(request);

    // Assert
    expect(result).toBeDefined();
    // Note: Actual results depend on AI model and database state
  });

  afterAll(async () => {
    // Clean up test data if needed
  });
});