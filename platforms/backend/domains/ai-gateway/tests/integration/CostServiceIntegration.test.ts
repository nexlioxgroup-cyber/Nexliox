import { describe, it, expect, beforeAll, afterAll } from "@jest/globals";
import { CostService } from "../../src/application/services/CostService";

describe("CostService Integration Tests", () => {
  let costService: CostService;

  beforeAll(() => {
    // Initialize real instances for integration testing
    costService = new CostService();
  });

  it("should record usage and retrieve cost data", () => {
    // Act
    const modelId = "test-model";
    const cost = 0.001;
    const period = "2023-10";
    
    const result = costService.recordUsage(modelId, cost, period);

    // Assert
    expect(result).toBeDefined();
    expect(result.modelId).toBe(modelId);
    expect(result.costUsd).toBe(cost);
    expect(result.period).toBe(period);
  });

  it("should get cost for a specific period", () => {
    // Arrange
    const modelId = "test-model-2";
    const cost = 0.002;
    const period = "2023-11";
    
    costService.recordUsage(modelId, cost, period);

    // Act
    const result = costService.getCostForPeriod(modelId, period);

    // Assert
    expect(result).toBeDefined();
    expect(result!.modelId).toBe(modelId);
    expect(result!.costUsd).toBe(cost);
    expect(result!.period).toBe(period);
  });

  it("should get all costs", () => {
    // Arrange
    const modelId1 = "test-model-3";
    const cost1 = 0.003;
    const period1 = "2023-12";
    
    const modelId2 = "test-model-4";
    const cost2 = 0.004;
    const period2 = "2023-12";
    
    costService.recordUsage(modelId1, cost1, period1);
    costService.recordUsage(modelId2, cost2, period2);

    // Act
    const result = costService.getAllCosts();

    // Assert
    expect(result).toBeDefined();
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThanOrEqual(2);
  });

  afterAll(() => {
    // Clean up test data if needed
  });
});