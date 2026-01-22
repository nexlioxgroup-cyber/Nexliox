import { describe, it, expect, beforeEach } from "@jest/globals";
import { ModelDriftDetectionService } from "../../src/application/services/ModelDriftDetectionService";
import { ModelVersionEntity } from "../../src/domain/models/ModelVersion";

// Mock model repository
const mockModelRepository = {
  findAll: jest.fn(),
  updateDriftScore: jest.fn()
};

describe("ModelDriftDetectionService", () => {
  let driftDetectionService: ModelDriftDetectionService;

  beforeEach(() => {
    driftDetectionService = new ModelDriftDetectionService(
      mockModelRepository as any
    );
    
    // Clear all mocks
    jest.clearAllMocks();
  });

  describe("detectDrift", () => {
    it("should detect drift for a model with high drift score", async () => {
      const model = new ModelVersionEntity(
        "model-1",
        "openai",
        "gpt-3.5-turbo",
        "1.0",
        0.1,
        0,
        100,
        true,
        new Date(),
        new Date(),
        new Date()
      );

      // Create data with significant differences
      const referenceData = [1, 2, 3, 4, 5];
      const currentData = [10, 20, 30, 40, 50];

      const result = await driftDetectionService.detectDrift(model, referenceData, currentData);

      expect(result).toBeDefined();
      expect(result.modelId).toBe("model-1");
      expect(result.modelName).toBe("gpt-3.5-turbo");
      expect(result.modelVersion).toBe("1.0");
      expect(result.driftScore).toBeGreaterThan(0);
      expect(result.timestamp).toBeInstanceOf(Date);
      expect(result.details).toBeDefined();
    });

    it("should detect no drift for identical data", async () => {
      const model = new ModelVersionEntity(
        "model-1",
        "openai",
        "gpt-3.5-turbo",
        "1.0",
        0.1,
        0,
        100,
        true,
        new Date(),
        new Date(),
        new Date()
      );

      // Create identical data
      const referenceData = [1, 2, 3, 4, 5];
      const currentData = [1, 2, 3, 4, 5];

      const result = await driftDetectionService.detectDrift(model, referenceData, currentData);

      expect(result).toBeDefined();
      expect(result.modelId).toBe("model-1");
      expect(result.driftScore).toBeGreaterThanOrEqual(0);
    });

    it("should handle empty data arrays", async () => {
      const model = new ModelVersionEntity(
        "model-1",
        "openai",
        "gpt-3.5-turbo",
        "1.0",
        0.1,
        0,
        100,
        true,
        new Date(),
        new Date(),
        new Date()
      );

      const referenceData: any[] = [];
      const currentData: any[] = [];

      const result = await driftDetectionService.detectDrift(model, referenceData, currentData);

      expect(result).toBeDefined();
      expect(result.driftScore).toBe(0);
    });
  });

  describe("detectDriftForAllModels", () => {
    it("should detect drift for all models", async () => {
      const mockModels = [
        new ModelVersionEntity(
          "model-1",
          "openai",
          "gpt-3.5-turbo",
          "1.0",
          0.1,
          0,
          100,
          true,
          new Date(),
          new Date(),
          new Date()
        ),
        new ModelVersionEntity(
          "model-2",
          "anthropic",
          "claude-2",
          "1.0",
          0.2,
          5,
          100,
          true,
          new Date(),
          new Date(),
          new Date()
        )
      ];

      mockModelRepository.findAll.mockResolvedValue(mockModels);
      mockModelRepository.updateDriftScore.mockResolvedValue(undefined);

      const results = await driftDetectionService.detectDriftForAllModels();

      expect(results).toHaveLength(2);
      expect(results[0].modelId).toBe("model-1");
      expect(results[1].modelId).toBe("model-2");
      expect(mockModelRepository.updateDriftScore).toHaveBeenCalledTimes(2);
    });

    it("should handle empty model list", async () => {
      mockModelRepository.findAll.mockResolvedValue([]);

      const results = await driftDetectionService.detectDriftForAllModels();

      expect(results).toHaveLength(0);
      expect(mockModelRepository.updateDriftScore).not.toHaveBeenCalled();
    });
  });

  describe("generateDriftAlert", () => {
    it("should generate alert for drifted model with medium severity", () => {
      const driftResult = {
        modelId: "model-1",
        modelName: "gpt-3.5-turbo",
        modelVersion: "1.0",
        driftScore: 0.3,
        isDrifted: true,
        timestamp: new Date(),
        details: {}
      };

      const alert = driftDetectionService.generateDriftAlert(driftResult);

      expect(alert).not.toBeNull();
      expect(alert!.modelId).toBe("model-1");
      expect(alert!.severity).toBe("medium");
      expect(alert!.resolved).toBe(false);
      expect(alert!.message).toContain("MEDIUM drift score: 0.3000");
    });

    it("should generate alert for drifted model with high severity", () => {
      const driftResult = {
        modelId: "model-1",
        modelName: "gpt-3.5-turbo",
        modelVersion: "1.0",
        driftScore: 0.6,
        isDrifted: true,
        timestamp: new Date(),
        details: {}
      };

      const alert = driftDetectionService.generateDriftAlert(driftResult);

      expect(alert).not.toBeNull();
      expect(alert!.severity).toBe("high");
      expect(alert!.message).toContain("HIGH drift score: 0.6000");
    });

    it("should generate alert for drifted model with critical severity", () => {
      const driftResult = {
        modelId: "model-1",
        modelName: "gpt-3.5-turbo",
        modelVersion: "1.0",
        driftScore: 0.85,
        isDrifted: true,
        timestamp: new Date(),
        details: {}
      };

      const alert = driftDetectionService.generateDriftAlert(driftResult);

      expect(alert).not.toBeNull();
      expect(alert!.severity).toBe("critical");
      expect(alert!.message).toContain("CRITICAL drift score: 0.8500");
    });

    it("should return null for non-drifted model", () => {
      const driftResult = {
        modelId: "model-1",
        modelName: "gpt-3.5-turbo",
        modelVersion: "1.0",
        driftScore: 0.1,
        isDrifted: false,
        timestamp: new Date(),
        details: {}
      };

      const alert = driftDetectionService.generateDriftAlert(driftResult);

      expect(alert).toBeNull();
    });
  });

  describe("calculateMeanDifference", () => {
    it("should calculate mean difference correctly", () => {
      const referenceData = [1, 2, 3, 4, 5]; // mean = 3
      const currentData = [6, 7, 8, 9, 10]; // mean = 8
      // Expected difference = |3 - 8| = 5

      // Access private method through casting
      const meanDifference = (driftDetectionService as any).calculateMeanDifference(referenceData, currentData);
      
      expect(meanDifference).toBe(5);
    });

    it("should handle empty arrays", () => {
      const referenceData: any[] = [];
      const currentData: any[] = [];

      // Access private method through casting
      const meanDifference = (driftDetectionService as any).calculateMeanDifference(referenceData, currentData);
      
      expect(meanDifference).toBe(0);
    });
  });

  describe("calculateVarianceDifference", () => {
    it("should calculate variance difference correctly", () => {
      const referenceData = [1, 1, 1, 1, 1]; // variance = 0
      const currentData = [2, 2, 2, 2, 2]; // variance = 0
      // Expected difference = |0 - 0| = 0

      // Access private method through casting
      const varianceDifference = (driftDetectionService as any).calculateVarianceDifference(referenceData, currentData);
      
      expect(varianceDifference).toBe(0);
    });

    it("should handle empty arrays", () => {
      const referenceData: any[] = [];
      const currentData: any[] = [];

      // Access private method through casting
      const varianceDifference = (driftDetectionService as any).calculateVarianceDifference(referenceData, currentData);
      
      expect(varianceDifference).toBe(0);
    });
  });

  describe("calculateKLDivergence", () => {
    it("should calculate KL divergence correctly", () => {
      const referenceData = [1, 2, 3, 4, 5];
      const currentData = [1, 2, 3, 4, 5];

      // Access private method through casting
      const klDivergence = (driftDetectionService as any).calculateKLDivergence(referenceData, currentData);
      
      expect(klDivergence).toBeGreaterThanOrEqual(0);
    });

    it("should handle empty arrays", () => {
      const referenceData: any[] = [];
      const currentData: any[] = [];

      // Access private method through casting
      const klDivergence = (driftDetectionService as any).calculateKLDivergence(referenceData, currentData);
      
      expect(klDivergence).toBe(0);
    });
  });

  describe("calculateKolmogorovSmirnovStatistic", () => {
    it("should calculate KS statistic correctly", () => {
      const referenceData = [1, 2, 3, 4, 5];
      const currentData = [1, 2, 3, 4, 5];

      // Access private method through casting
      const ksStatistic = (driftDetectionService as any).calculateKolmogorovSmirnovStatistic(referenceData, currentData);
      
      expect(ksStatistic).toBeGreaterThanOrEqual(0);
    });

    it("should handle empty arrays", () => {
      const referenceData: any[] = [];
      const currentData: any[] = [];

      // Access private method through casting
      const ksStatistic = (driftDetectionService as any).calculateKolmogorovSmirnovStatistic(referenceData, currentData);
      
      expect(ksStatistic).toBe(0);
    });
  });
});