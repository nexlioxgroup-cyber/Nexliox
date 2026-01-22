export interface ModelCost {
  id: string;
  modelId: string;
  usageCount: number;
  costUsd: number;
  period: string; // e.g., '2023-10'
  createdAt: Date;
  updatedAt: Date;
}

export class ModelCostEntity implements ModelCost {
  id: string;
  modelId: string;
  usageCount: number;
  costUsd: number;
  period: string;
  createdAt: Date;
  updatedAt: Date;

  constructor(
    id: string,
    modelId: string,
    usageCount: number,
    costUsd: number,
    period: string,
    createdAt: Date,
    updatedAt: Date,
  ) {
    this.id = id;
    this.modelId = modelId;
    this.usageCount = usageCount;
    this.costUsd = costUsd;
    this.period = period;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static create(modelId: string, period: string): ModelCostEntity {
    const now = new Date();
    return new ModelCostEntity(
      this.generateId(),
      modelId,
      0,
      0,
      period,
      now,
      now,
    );
  }

  private static generateId(): string {
    return `cost_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  incrementUsage(cost: number): void {
    this.usageCount += 1;
    this.costUsd += cost;
    this.updatedAt = new Date();
  }
}
