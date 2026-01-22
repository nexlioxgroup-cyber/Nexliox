import { ModelCostRepository } from "../domain/repositories/ModelCostRepository";
import { ModelCostEntity } from "../domain/models/ModelCost";

export class CostAggregationJob {
  constructor(private costRepository: ModelCostRepository) {}

  async execute(): Promise<void> {
    try {
      const costs = await this.costRepository.findAll();

      // Aggregate costs by modelId
      const aggregatedCosts: Record<
        string,
        { totalUsageCount: number; totalCostUsd: number; periods: string[] }
      > = {};

      for (const cost of costs) {
        const key = cost.modelId;
        if (!aggregatedCosts[key]) {
          aggregatedCosts[key] = {
            totalUsageCount: 0,
            totalCostUsd: 0,
            periods: [],
          };
        }
        aggregatedCosts[key].totalUsageCount += cost.usageCount;
        aggregatedCosts[key].totalCostUsd += cost.costUsd;
        if (!aggregatedCosts[key].periods.includes(cost.period)) {
          aggregatedCosts[key].periods.push(cost.period);
        }
      }

      // Log aggregated results
      console.log("Aggregated model costs:", aggregatedCosts);

      // In a real implementation, we would store these aggregations for reporting
      // For now, we'll just log them but in a production system you might want to:
      // 1. Store aggregated results in a separate table for faster reporting
      // 2. Generate reports or alerts based on cost thresholds
      // 3. Archive old detailed records
    } catch (error) {
      console.error("Error in CostAggregationJob:", error);
      throw error;
    }
  }
}
