import { ModelCostEntity } from "../../domain/models/ModelCost";

export class CostService {
  private costs: Map<string, ModelCostEntity> = new Map();

  recordUsage(modelId: string, cost: number, period?: string): ModelCostEntity {
    const currentPeriod = period || this.getCurrentPeriod();
    const key = `${modelId}-${currentPeriod}`;

    let costEntry = this.costs.get(key);
    if (!costEntry) {
      costEntry = ModelCostEntity.create(modelId, currentPeriod);
      this.costs.set(key, costEntry);
    }

    costEntry.incrementUsage(cost);
    return costEntry;
  }

  getCostForPeriod(
    modelId: string,
    period: string,
  ): ModelCostEntity | undefined {
    const key = `${modelId}-${period}`;
    return this.costs.get(key);
  }

  getAllCosts(): ModelCostEntity[] {
    return Array.from(this.costs.values());
  }

  getTotalCostForPeriod(period: string): number {
    let total = 0;
    for (const cost of this.costs.values()) {
      if (cost.period === period) {
        total += cost.costUsd;
      }
    }
    return total;
  }

  private getCurrentPeriod(): string {
    const now = new Date();
    return `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, "0")}`;
  }
}
