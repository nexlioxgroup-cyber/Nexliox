import { ModelVersionRepository } from "../../domain/repositories/ModelVersionRepository";
import { ModelVersionEntity } from "../../domain/models/ModelVersion";

export class ModelHealthService {
  constructor(private modelRepository: ModelVersionRepository) {}

  /**
   * Check model health and auto-disable models with high error rates
   * @param errorRateThreshold The threshold above which a model should be disabled (default: 0.1 = 10%)
   * @param minRequestCount The minimum number of requests required before evaluating error rate (default: 100)
   */
  async checkModelHealth(
    errorRateThreshold: number = 0.1,
    minRequestCount: number = 100,
  ): Promise<void> {
    try {
      console.log("Starting model health check...");

      // Get all models
      const models = await this.modelRepository.findAll();

      for (const model of models) {
        // Skip models with insufficient request count
        if (model.totalCount < minRequestCount) {
          console.log(
            `Model ${model.modelName} v${model.version} has insufficient requests (${model.totalCount}), skipping health check`,
          );
          continue;
        }

        // Calculate error rate
        let errorRate = 0;
        if (model instanceof ModelVersionEntity) {
          errorRate = model.getErrorRate();
        } else {
          // Fallback calculation for interface objects
          errorRate =
            model.totalCount > 0 ? model.errorCount / model.totalCount : 0;
        }

        console.log(
          `Model ${model.modelName} v${model.version} error rate: ${(errorRate * 100).toFixed(2)}%`,
        );

        // Check if model should be disabled
        if (errorRate > errorRateThreshold && model.isEnabled) {
          console.warn(
            `Disabling model ${model.modelName} v${model.version} due to high error rate (${(errorRate * 100).toFixed(2)}%)`,
          );
          await this.modelRepository.updateEnabledStatus(model.id, false);
        } else if (errorRate <= errorRateThreshold && !model.isEnabled) {
          // Re-enable model if error rate has improved
          console.info(
            `Re-enabling model ${model.modelName} v${model.version} as error rate has improved (${(errorRate * 100).toFixed(2)}%)`,
          );
          await this.modelRepository.updateEnabledStatus(model.id, true);
        }
      }

      console.log("Model health check completed successfully");
    } catch (error) {
      console.error("Error in ModelHealthService.checkModelHealth:", error);
      throw error;
    }
  }

  /**
   * Get health statistics for all models
   */
  async getModelHealthStats(): Promise<any[]> {
    const models = await this.modelRepository.findAll();

    return models.map((model) => {
      // Calculate error rate
      let errorRate = 0;
      if (model instanceof ModelVersionEntity) {
        errorRate = model.getErrorRate();
      } else {
        // Fallback calculation for interface objects
        errorRate =
          model.totalCount > 0 ? model.errorCount / model.totalCount : 0;
      }

      return {
        modelId: model.id,
        provider: model.provider,
        modelName: model.modelName,
        version: model.version,
        errorCount: model.errorCount,
        totalCount: model.totalCount,
        errorRate: errorRate,
        isEnabled: model.isEnabled,
        driftScore: model.driftScore,
      };
    });
  }
}
