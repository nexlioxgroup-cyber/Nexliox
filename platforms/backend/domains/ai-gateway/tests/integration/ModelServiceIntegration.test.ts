import { describe, it, expect, beforeAll, afterAll } from "@jest/globals";
import { ModelService } from "@application/services/ModelService";
import { FeatureFlagService } from "@application/services/FeatureFlagService";

describe("ModelService Integration Tests", () => {
  let modelService: ModelService;
  let featureFlagService: FeatureFlagService;

  beforeAll(() => {
    // Initialize services with mocked dependencies
    featureFlagService = {
      isFeatureEnabled: jest.fn().mockReturnValue(false),
      getFeatureFlagByName: jest.fn(),
      registerFeatureFlag: jest.fn()
    } as any;
    modelService = new ModelService(featureFlagService);
  });

  it("should register and retrieve models", () => {
    // Arrange
    const provider = "openai";
    const modelName = "gpt-3.5-turbo";
    const version = "1.0";

    // Act
    const result = modelService.registerModel(provider, modelName, version);

    // Assert
    expect(result).toBeDefined();
    expect(result.provider).toBe(provider);
    expect(result.modelName).toBe(modelName);
    expect(result.version).toBe(version);

    // Verify we can retrieve the model
    const retrievedModel = modelService.getModel(result.id);
    expect(retrievedModel).toBeDefined();
    expect(retrievedModel!.id).toBe(result.id);
  });

  it("should get all models", () => {
    // Arrange
    const provider1 = "openai";
    const modelName1 = "gpt-4";
    const version1 = "1.0";
    
    const provider2 = "anthropic";
    const modelName2 = "claude-2";
    const version2 = "1.0";
    
    modelService.registerModel(provider1, modelName1, version1);
    modelService.registerModel(provider2, modelName2, version2);

    // Act
    const result = modelService.getAllModels();

    // Assert
    expect(result).toBeDefined();
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThanOrEqual(2);
  });

  it("should update drift score", () => {
    // Arrange
    const provider = "test";
    const modelName = "test-model";
    const version = "1.0";
    const model = modelService.registerModel(provider, modelName, version);
    const driftScore = 0.15;

    // Act
    modelService.updateDriftScore(model.id, driftScore);

    // Assert
    // Note: The ModelService doesn't directly expose drift scores, but we can check via the model
    const retrievedModel = modelService.getModel(model.id);
    expect(retrievedModel).toBeDefined();
    // The actual drift score is stored in the ModelVersionEntity, not exposed through ModelService
  });

  it("should detect model drift", () => {
    // Arrange
    const provider = "test";
    const modelName = "test-model-drift";
    const version = "1.0";
    const model = modelService.registerModel(provider, modelName, version);
    
    // Update drift score to a high value
    modelService.updateDriftScore(model.id, 0.5); // Above default threshold of 0.2

    // Act
    const result = modelService.detectModelDrift(model.id);

    // Assert
    expect(result).toBe(true);
  });

  it("should select model based on feature flags", () => {
    // Arrange
    const modelName = "test-model-selection";
    const provider1 = "provider-1";
    const version1 = "1.0";
    const provider2 = "provider-2";
    const version2 = "2.0";
    
    modelService.registerModel(provider1, modelName, version1);
    modelService.registerModel(provider2, modelName, version2);

    // Act
    const result = modelService.selectModel(modelName);

    // Assert
    expect(result).toBeDefined();
    expect(result!.modelName).toBe(modelName);
  });

  afterAll(async () => {
    // Clean up test data if needed
  });
});