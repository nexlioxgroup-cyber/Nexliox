import { describe, it, expect, beforeEach } from "@jest/globals";
import { ModelService } from "../../src/application/services/ModelService";
import { FeatureFlagService } from "../../src/application/services/FeatureFlagService";

describe("ModelService", () => {
  let modelService: ModelService;
  let featureFlagService: FeatureFlagService;

  beforeEach(() => {
    featureFlagService = new FeatureFlagService();
    modelService = new ModelService(featureFlagService);
  });

  describe("registerModel", () => {
    it("should register a new model", () => {
      const model = modelService.registerModel("openai", "gpt-3.5-turbo", "1.0");
      
      expect(model).toBeDefined();
      expect(model.provider).toBe("openai");
      expect(model.modelName).toBe("gpt-3.5-turbo");
      expect(model.version).toBe("1.0");
      expect(model.id).toBeDefined();
    });
  });

  describe("getModel", () => {
    it("should retrieve a registered model", () => {
      const registeredModel = modelService.registerModel("openai", "gpt-3.5-turbo", "1.0");
      const retrievedModel = modelService.getModel(registeredModel.id);
      
      expect(retrievedModel).toBeDefined();
      expect(retrievedModel?.id).toBe(registeredModel.id);
      expect(retrievedModel?.provider).toBe("openai");
    });

    it("should return undefined for non-existent model", () => {
      const model = modelService.getModel("non-existent-id");
      expect(model).toBeUndefined();
    });
  });

  describe("getAllModels", () => {
    it("should return all registered models", () => {
      modelService.registerModel("openai", "gpt-3.5-turbo", "1.0");
      modelService.registerModel("anthropic", "claude-2", "1.0");
      
      const models = modelService.getAllModels();
      expect(models).toHaveLength(2);
      expect(models[0].provider).toBe("openai");
      expect(models[1].provider).toBe("anthropic");
    });

    it("should return empty array when no models registered", () => {
      const models = modelService.getAllModels();
      expect(models).toHaveLength(0);
    });
  });

  describe("updateDriftScore", () => {
    it("should update drift score for existing model", () => {
      const model = modelService.registerModel("openai", "gpt-3.5-turbo", "1.0");
      modelService.updateDriftScore(model.id, 0.75);
      
      const updatedModel = modelService.getModel(model.id);
      expect(updatedModel?.driftScore).toBe(0.75);
    });

    it("should not update drift score for non-existent model", () => {
      expect(() => {
        modelService.updateDriftScore("non-existent-id", 0.75);
      }).not.toThrow();
    });
  });

  describe("detectModelDrift", () => {
    it("should detect model drift when score exceeds threshold", () => {
      const model = modelService.registerModel("openai", "gpt-3.5-turbo", "1.0");
      modelService.updateDriftScore(model.id, 0.75);
      
      const isDrifted = modelService.detectModelDrift(model.id, 0.5);
      expect(isDrifted).toBe(true);
    });

    it("should not detect model drift when score is below threshold", () => {
      const model = modelService.registerModel("openai", "gpt-3.5-turbo", "1.0");
      modelService.updateDriftScore(model.id, 0.25);
      
      const isDrifted = modelService.detectModelDrift(model.id, 0.5);
      expect(isDrifted).toBe(false);
    });

    it("should return false for non-existent model", () => {
      const isDrifted = modelService.detectModelDrift("non-existent-id", 0.5);
      expect(isDrifted).toBe(false);
    });
  });

  describe("selectModel", () => {
    it("should return undefined when no models exist for given name", () => {
      const model = modelService.selectModel("non-existent-model");
      expect(model).toBeUndefined();
    });

    it("should return the model when only one exists for given name", () => {
      const registeredModel = modelService.registerModel("openai", "gpt-3.5-turbo", "1.0");
      const selectedModel = modelService.selectModel("gpt-3.5-turbo");
      
      expect(selectedModel).toBeDefined();
      expect(selectedModel?.id).toBe(registeredModel.id);
    });

    it("should return the first model when multiple models exist for given name", () => {
      const model1 = modelService.registerModel("openai", "gpt-3.5-turbo", "1.0");
      const model2 = modelService.registerModel("openai", "gpt-3.5-turbo", "1.1");
      const selectedModel = modelService.selectModel("gpt-3.5-turbo");
      
      expect(selectedModel).toBeDefined();
      expect(selectedModel?.id).toBe(model1.id);
    });
  });
});