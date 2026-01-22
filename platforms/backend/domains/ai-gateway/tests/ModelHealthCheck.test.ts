import { ModelHealthService } from "../src/application/services/ModelHealthService";
import { ModelVersionEntity } from "../src/domain/models/ModelVersion";

// Mock repository implementation for testing
class MockModelVersionRepository {
  private models: ModelVersionEntity[] = [];

  async findAll(): Promise<ModelVersionEntity[]> {
    return [...this.models];
  }

  async updateEnabledStatus(id: string, isEnabled: boolean): Promise<void> {
    const model = this.models.find((m) => m.id === id);
    if (model) {
      model.isEnabled = isEnabled;
      model.updatedAt = new Date();
    }
  }

  // Helper method for testing
  addModel(model: ModelVersionEntity): void {
    this.models.push(model);
  }

  getModelById(id: string): ModelVersionEntity | undefined {
    return this.models.find((m) => m.id === id);
  }

  clear(): void {
    this.models = [];
  }
}

describe("Model Health Check", () => {
  let modelHealthService: ModelHealthService;
  let mockRepository: MockModelVersionRepository;

  beforeEach(() => {
    mockRepository = new MockModelVersionRepository();
    modelHealthService = new ModelHealthService(mockRepository as any);
  });

  afterEach(() => {
    mockRepository.clear();
  });

  it("should not disable models with low error rates", async () => {
    // Create a model with low error rate (5%)
    const model = ModelVersionEntity.create("openai", "gpt-3.5-turbo", "1.0");
    model.errorCount = 5;
    model.totalCount = 100;
    mockRepository.addModel(model);

    // Run health check with 10% threshold
    await modelHealthService.checkModelHealth(0.1, 50);

    // Model should still be enabled
    const updatedModel = mockRepository.getModelById(model.id);
    expect(updatedModel?.isEnabled).toBe(true);
  });

  it("should disable models with high error rates", async () => {
    // Create a model with high error rate (15%)
    const model = ModelVersionEntity.create("openai", "gpt-3.5-turbo", "1.0");
    model.errorCount = 15;
    model.totalCount = 100;
    mockRepository.addModel(model);

    // Run health check with 10% threshold
    await modelHealthService.checkModelHealth(0.1, 50);

    // Model should be disabled
    const updatedModel = mockRepository.getModelById(model.id);
    expect(updatedModel?.isEnabled).toBe(false);
  });

  it("should not evaluate models with insufficient request count", async () => {
    // Create a model with high error rate but low request count
    const model = ModelVersionEntity.create("openai", "gpt-3.5-turbo", "1.0");
    model.errorCount = 5;
    model.totalCount = 25; // Below minimum threshold of 50
    mockRepository.addModel(model);

    // Run health check with 10% threshold and 50 minimum requests
    await modelHealthService.checkModelHealth(0.1, 50);

    // Model should still be enabled (not evaluated)
    const updatedModel = mockRepository.getModelById(model.id);
    expect(updatedModel?.isEnabled).toBe(true);
  });

  it("should re-enable models with improved error rates", async () => {
    // Create a disabled model with improved error rate (5%)
    const model = ModelVersionEntity.create("openai", "gpt-3.5-turbo", "1.0");
    model.errorCount = 5;
    model.totalCount = 100;
    model.isEnabled = false; // Currently disabled
    mockRepository.addModel(model);

    // Run health check with 10% threshold
    await modelHealthService.checkModelHealth(0.1, 50);

    // Model should be re-enabled
    const updatedModel = mockRepository.getModelById(model.id);
    expect(updatedModel?.isEnabled).toBe(true);
  });

  it("should calculate error rates correctly", async () => {
    const model = ModelVersionEntity.create("openai", "gpt-3.5-turbo", "1.0");
    model.errorCount = 20;
    model.totalCount = 100;

    expect(model.getErrorRate()).toBe(0.2); // 20%
  });

  it("should handle zero total count", async () => {
    const model = ModelVersionEntity.create("openai", "gpt-3.5-turbo", "1.0");
    // errorCount and totalCount are 0 by default

    expect(model.getErrorRate()).toBe(0); // Should be 0, not NaN
  });

  it("should get health statistics", async () => {
    // Create models with different error rates
    const model1 = ModelVersionEntity.create("openai", "gpt-3.5-turbo", "1.0");
    model1.errorCount = 10;
    model1.totalCount = 100;
    mockRepository.addModel(model1);

    const model2 = ModelVersionEntity.create("anthropic", "claude-2", "1.0");
    model2.errorCount = 5;
    model2.totalCount = 100;
    model2.isEnabled = false;
    mockRepository.addModel(model2);

    const stats = await modelHealthService.getModelHealthStats();

    expect(stats).toHaveLength(2);
    expect(stats[0].modelName).toBe("gpt-3.5-turbo");
    expect(stats[0].errorRate).toBe(0.1);
    expect(stats[0].isEnabled).toBe(true);
    expect(stats[1].modelName).toBe("claude-2");
    expect(stats[1].errorRate).toBe(0.05);
    expect(stats[1].isEnabled).toBe(false);
  });
});
