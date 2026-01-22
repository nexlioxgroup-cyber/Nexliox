import { ModelVersionEntity } from "../../domain/models/ModelVersion";
import { FeatureFlagService } from "./FeatureFlagService";

export class ModelService {
  private models: Map<string, ModelVersionEntity> = new Map();
  private featureFlagService: FeatureFlagService;

  constructor(featureFlagService: FeatureFlagService) {
    this.featureFlagService = featureFlagService;
  }

  registerModel(
    provider: string,
    modelName: string,
    version: string,
  ): ModelVersionEntity {
    const model = ModelVersionEntity.create(provider, modelName, version);
    this.models.set(model.id, model);
    return model;
  }

  getModel(id: string): ModelVersionEntity | undefined {
    return this.models.get(id);
  }

  getAllModels(): ModelVersionEntity[] {
    return Array.from(this.models.values());
  }

  updateDriftScore(modelId: string, driftScore: number): void {
    const model = this.models.get(modelId);
    if (model) {
      model.updateDriftScore(driftScore);
    }
  }

  detectModelDrift(modelId: string, threshold: number = 0.2): boolean {
    const model = this.models.get(modelId);
    if (model) {
      return model.driftScore > threshold;
    }
    return false;
  }

  /**
   * Select the best model based on feature flags and context
   * @param modelName The name of the model to select
   * @param context Context for feature flag evaluation
   * @returns The selected model or undefined if no model is available
   */
  selectModel(
    modelName: string,
    context?: Record<string, any>,
  ): ModelVersionEntity | undefined {
    // Get all models with the specified name
    const models = Array.from(this.models.values()).filter(
      (model) => model.modelName === modelName,
    );

    if (models.length === 0) {
      return undefined;
    }

    // If there's only one model, return it
    if (models.length === 1) {
      return models[0];
    }

    // Check if there's a feature flag for model selection
    const featureFlagName = `model-${modelName}-selection`;

    // If feature flag exists and is enabled, use it to select model
    if (this.featureFlagService.isFeatureEnabled(featureFlagName, context)) {
      // In a real implementation, we would use the feature flag configuration
      // to determine which model to select. For now, we'll just return the first model.
      return models[0];
    }

    // Default to the first model
    return models[0];
  }
}
