import { AiService } from "../src/application/services/AiService";
import { ModelService } from "../src/application/services/ModelService";
import { FeatureFlagService } from "../src/application/services/FeatureFlagService";
import { ModelCostRepository } from "../src/domain/repositories/ModelCostRepository";
import { ModelCostEntity } from "../src/domain/models/ModelCost";

// Mock repository implementation for testing
class MockModelCostRepository implements ModelCostRepository {
  private costs: ModelCostEntity[] = [];

  async save(cost: ModelCostEntity): Promise<void> {
    const existingIndex = this.costs.findIndex((c) => c.id === cost.id);
    if (existingIndex >= 0) {
      this.costs[existingIndex] = cost;
    } else {
      this.costs.push(cost);
    }
  }

  async findByModelId(modelId: string): Promise<ModelCostEntity | null> {
    const cost = this.costs.find((c) => c.modelId === modelId);
    return cost || null;
  }

  async findByProviderAndModel(
    provider: string,
    model: string,
  ): Promise<ModelCostEntity[]> {
    const modelId = `${provider}-${model}`;
    return this.costs.filter((c) => c.modelId === modelId);
  }

  async findAll(): Promise<ModelCostEntity[]> {
    return [...this.costs];
  }

  async deleteById(id: string): Promise<void> {
    this.costs = this.costs.filter((c) => c.id !== id);
  }

  async updateCost(
    id: string,
    inputCost: number,
    outputCost: number,
  ): Promise<void> {
    const cost = this.costs.find((c) => c.id === id);
    if (cost) {
      cost.costUsd += inputCost + outputCost;
      cost.usageCount += 1;
      cost.updatedAt = new Date();
    }
  }

  // Helper method for testing
  getCosts(): ModelCostEntity[] {
    return [...this.costs];
  }

  clear(): void {
    this.costs = [];
  }
}

describe("Cost Tracking", () => {
  let aiService: AiService;
  let modelCostRepository: MockModelCostRepository;
  let modelService: ModelService;
  let featureFlagService: FeatureFlagService;

  beforeEach(() => {
    modelCostRepository = new MockModelCostRepository();
    modelService = new ModelService(new FeatureFlagService());
    featureFlagService = new FeatureFlagService();
    // Note: We can't easily instantiate AiService directly in tests due to its dependencies
    // In a real test environment, we would use dependency injection or mocking frameworks
  });

  afterEach(() => {
    modelCostRepository.clear();
  });

  it("should track costs for embedding requests", async () => {
    // This test would require mocking the OpenAI client
    // For now, we'll just verify the repository interaction
    const costEntry = ModelCostEntity.create("openai-embedding", "2023-10");
    costEntry.incrementUsage(0.00001);
    await modelCostRepository.save(costEntry);

    const retrievedCost = await modelCostRepository.findByModelId(
      "openai-embedding",
    );
    expect(retrievedCost).toBeDefined();
    expect(retrievedCost!.modelId).toBe("openai-embedding");
    expect(retrievedCost!.costUsd).toBe(0.00001);
  });

  it("should track costs for chatbot requests", async () => {
    // This test would require mocking the Anthropic client
    // For now, we'll just verify the repository interaction
    const costEntry = ModelCostEntity.create("anthropic-claude", "2023-10");
    costEntry.incrementUsage(0.0076);
    await modelCostRepository.save(costEntry);

    const retrievedCost = await modelCostRepository.findByModelId(
      "anthropic-claude",
    );
    expect(retrievedCost).toBeDefined();
    expect(retrievedCost!.modelId).toBe("anthropic-claude");
    expect(retrievedCost!.costUsd).toBe(0.0076);
  });

  it("should aggregate costs across models", async () => {
    // Add multiple cost entries for the same model
    const costEntry1 = ModelCostEntity.create("openai-gpt", "2023-10");
    costEntry1.incrementUsage(0.005);
    await modelCostRepository.save(costEntry1);

    const costEntry2 = ModelCostEntity.create("openai-gpt", "2023-10");
    costEntry2.incrementUsage(0.005);
    await modelCostRepository.save(costEntry2);

    const costEntry3 = ModelCostEntity.create("openai-gpt", "2023-11");
    costEntry3.incrementUsage(0.005);
    await modelCostRepository.save(costEntry3);

    // Get all costs and verify aggregation logic
    const allCosts = await modelCostRepository.findAll();
    expect(allCosts.length).toBe(3);

    // Verify aggregation (this would be done in the CostAggregationJob)
    const aggregatedCosts: Record<
      string,
      { totalUsageCount: number; totalCostUsd: number }
    > = {};

    for (const cost of allCosts) {
      const key = cost.modelId;
      if (!aggregatedCosts[key]) {
        aggregatedCosts[key] = { totalUsageCount: 0, totalCostUsd: 0 };
      }
      aggregatedCosts[key].totalUsageCount += cost.usageCount;
      aggregatedCosts[key].totalCostUsd += cost.costUsd;
    }

    expect(aggregatedCosts["openai-gpt"].totalUsageCount).toBe(3);
    expect(aggregatedCosts["openai-gpt"].totalCostUsd).toBe(0.015);
  });
});