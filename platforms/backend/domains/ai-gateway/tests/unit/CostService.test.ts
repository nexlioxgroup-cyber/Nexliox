import { describe, it, expect, beforeEach } from "@jest/globals";
import { CostService } from "../../src/application/services/CostService";

describe("CostService", () => {
  let costService: CostService;

  beforeEach(() => {
    costService = new CostService();
  });

  describe("recordUsage", () => {
    it("should record usage for a model", () => {
      const costEntry = costService.recordUsage("openai-gpt-3.5", 0.002);
      
      expect(costEntry).toBeDefined();
      expect(costEntry.modelId).toBe("openai-gpt-3.5");
      expect(costEntry.costUsd).toBe(0.002);
      expect(costEntry.createdAt).toBeDefined();
      expect(costEntry.id).toBeDefined();
    });

    it("should generate unique IDs for each cost entry", () => {
      const entry1 = costService.recordUsage("model-1", 0.001);
      const entry2 = costService.recordUsage("model-2", 0.002);
      
      expect(entry1.id).not.toBe(entry2.id);
    });
  });

  describe("getCostForPeriod", () => {
    it("should return undefined for model with no usage", () => {
      const modelCost = costService.getCostForPeriod("non-existent-model", "2023-01");
      expect(modelCost).toBeUndefined();
    });

    it("should return cost entry for specific model and period", () => {
      costService.recordUsage("model-1", 0.001);
      
      // Get the current period (e.g., "2023-12")
      const now = new Date();
      const currentPeriod = `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, "0")}`;
      
      const modelCost = costService.getCostForPeriod("model-1", currentPeriod);
      expect(modelCost).toBeDefined();
      expect(modelCost?.modelId).toBe("model-1");
    });
  });

  describe("getAllCosts", () => {
    it("should return empty array when no usage recorded", () => {
      const allCosts = costService.getAllCosts();
      expect(allCosts).toEqual([]);
    });

    it("should return all recorded costs", () => {
      costService.recordUsage("model-1", 0.001);
      costService.recordUsage("model-2", 0.002);
      costService.recordUsage("model-1", 0.0005);
      
      const allCosts = costService.getAllCosts();
      expect(allCosts.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe("getTotalCostForPeriod", () => {
    it("should return zero when no usage recorded", () => {
      const totalCost = costService.getTotalCostForPeriod("2023-12");
      expect(totalCost).toBe(0);
    });

    it("should calculate total cost for specific period", () => {
      costService.recordUsage("model-1", 0.001);
      costService.recordUsage("model-2", 0.002);
      costService.recordUsage("model-1", 0.0005);
      
      // Get the current period (e.g., "2023-12")
      const now = new Date();
      const currentPeriod = `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, "0")}`;
      
      const totalCost = costService.getTotalCostForPeriod(currentPeriod);
      expect(totalCost).toBeCloseTo(0.0035);
    });
  });
});