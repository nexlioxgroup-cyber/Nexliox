import { describe, it, expect, beforeEach, jest } from "@jest/globals";
import { CostAggregationJob } from "../../src/background-jobs/CostAggregationJob";
import { ModelCostRepository } from "../../src/domain/repositories/ModelCostRepository";
import { ModelCostEntity } from "../../src/domain/models/ModelCost";

describe("CostAggregationJob", () => {
  let costAggregationJob: CostAggregationJob;
  let mockCostRepository: jest.Mocked<ModelCostRepository>;

  beforeEach(() => {
    // Mock the ModelCostRepository
    mockCostRepository = {
      findAll: jest.fn(),
      save: jest.fn(),
      findByModelId: jest.fn(),
      findByProviderAndModel: jest.fn(),
      deleteById: jest.fn(),
      updateCost: jest.fn(),
      close: jest.fn(),
    } as unknown as jest.Mocked<ModelCostRepository>;
    
    costAggregationJob = new CostAggregationJob(mockCostRepository);
  });

  describe("execute", () => {
    it("should aggregate costs by modelId and log results", async () => {
      const now = new Date();
      const costs = [
        new ModelCostEntity("cost-1", "model-1", 10, 5.50, "2023-10", now, now),
        new ModelCostEntity("cost-2", "model-1", 15, 8.25, "2023-09", now, now),
        new ModelCostEntity("cost-3", "model-2", 20, 12.00, "2023-10", now, now),
      ];

      mockCostRepository.findAll.mockResolvedValue(costs);

      // Spy on console.log to verify it's called
      const consoleSpy = jest.spyOn(console, "log").mockImplementation(() => {});

      await costAggregationJob.execute();

      expect(mockCostRepository.findAll).toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalledWith(
        "Aggregated model costs:",
        expect.objectContaining({
          "model-1": expect.objectContaining({
            totalUsageCount: 25,
            totalCostUsd: 13.75,
          }),
          "model-2": expect.objectContaining({
            totalUsageCount: 20,
            totalCostUsd: 12.00,
          }),
        })
      );

      consoleSpy.mockRestore();
    });

    it("should handle empty cost data", async () => {
      mockCostRepository.findAll.mockResolvedValue([]);

      // Spy on console.log to verify it's called
      const consoleSpy = jest.spyOn(console, "log").mockImplementation(() => {});

      await costAggregationJob.execute();

      expect(mockCostRepository.findAll).toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalledWith(
        "Aggregated model costs:",
        {}
      );

      consoleSpy.mockRestore();
    });

    it("should throw error when repository throws error", async () => {
      const errorMessage = "Database error";
      mockCostRepository.findAll.mockRejectedValue(new Error(errorMessage));

      // Spy on console.error to verify it's called
      const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});

      await expect(costAggregationJob.execute()).rejects.toThrow(errorMessage);

      expect(mockCostRepository.findAll).toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalledWith(
        "Error in CostAggregationJob:",
        expect.any(Error)
      );

      consoleSpy.mockRestore();
    });
  });
});