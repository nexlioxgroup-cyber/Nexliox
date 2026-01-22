import { AiRequestEntity } from "../../../domain/models/AiRequest";
import { OpenAI } from "openai";
import { getConfig } from "../../../bootstrap/config";
import { AppError, ValidationError } from "../../../error-handler";
import { ModelService } from "../ModelService";
import { FeatureFlagService } from "../FeatureFlagService";
import { CostService } from "../CostService";
import { ModelCostRepository } from "../../../domain/repositories/ModelCostRepository";
import { ModelVersionRepository } from "../../../domain/repositories/ModelVersionRepository";
import { EmbeddingCacheRepository } from "../../../domain/repositories/EmbeddingCacheRepository";
import * as crypto from "crypto";
import {
  aiRequestLatency,
  aiRequestCount,
  aiModelErrorCount,
  aiCostTotal,
  aiModelSuccessCount,
  aiServiceAvailability,
} from "../../../infrastructure/observability/metrics";
import {
  withSpan,
  addSpanAttributes,
  recordException,
} from "../../../infrastructure/observability/tracing";
import AsyncQueueProcessor from "../../../infrastructure/async/AsyncQueueProcessor";

export interface OneClickEnhancementRequest {
  mediaRef: string;
  enhancementType?: 'photo' | 'video' | 'audio';
  enhancementPreferences?: {
    brightness?: number; // -1 to 1
    contrast?: number; // -1 to 1
    saturation?: number; // -1 to 1
    sharpness?: number; // 0 to 1
    style?: 'natural' | 'vibrant' | 'dramatic' | 'soft' | 'monochrome';
  };
}

export interface OneClickEnhancementResponse {
  enhancedMediaRef: string;
  enhancementApplied: string;
  confidence: number;
  processingTimeMs: number;
}

class OneClickEnhancementService {
  private openai: OpenAI;
  private modelService: ModelService;
  private featureFlagService: FeatureFlagService;
  private costService: CostService;
  private modelCostRepository: ModelCostRepository;
  private modelVersionRepository: ModelVersionRepository;
  private embeddingCacheRepository: EmbeddingCacheRepository;

  constructor(
    modelService: ModelService,
    featureFlagService: FeatureFlagService,
    modelCostRepository: ModelCostRepository,
    modelVersionRepository: ModelVersionRepository,
    embeddingCacheRepository: EmbeddingCacheRepository,
    // Optional mock clients for testing
    openaiClient?: OpenAI
  ) {
    const config = getConfig();
    this.openai = openaiClient || new OpenAI({
      apiKey: config.openaiApiKey,
    });
    this.modelService = modelService;
    this.featureFlagService = featureFlagService;
    this.costService = new CostService();
    this.modelCostRepository = modelCostRepository;
    this.modelVersionRepository = modelVersionRepository;
    this.embeddingCacheRepository = embeddingCacheRepository;
  }

  private async trackCost(modelId: string, costUsd: number): Promise<void> {
    // Add the cost tracking task to the async queue
    const asyncQueue = AsyncQueueProcessor.getInstance();
    asyncQueue.addTask(async () => {
      try {
        // Record in-memory cost tracking
        const costEntry = this.costService.recordUsage(modelId, costUsd);

        // Persist to database
        await this.modelCostRepository.save(costEntry);
      } catch (error) {
        console.error("Failed to track cost:", error);
        // Don't fail the main operation if cost tracking fails
      }
    });
  }

  private hashInput(input: string): string {
    // Create a SHA-256 hash of the input to use as inputHash
    // This prevents storing PII directly in the database
    return crypto.createHash("sha256").update(input).digest("hex");
  }

  private async recordModelSuccess(modelId: string): Promise<void> {
    // Add the model success tracking task to the async queue
    const asyncQueue = AsyncQueueProcessor.getInstance();
    asyncQueue.addTask(async () => {
      try {
        // Find the model version by modelId
        const model = await this.modelVersionRepository.findByNameAndVersion(
          modelId,
          "latest",
        );
        if (model) {
          await this.modelVersionRepository.recordSuccess(model.id);
        }
      } catch (error) {
        console.error("Failed to record model success:", error);
      }
    });
  }

  private async recordModelError(modelId: string): Promise<void> {
    // Add the model error tracking task to the async queue
    const asyncQueue = AsyncQueueProcessor.getInstance();
    asyncQueue.addTask(async () => {
      try {
        // Find the model version by modelId
        const model = await this.modelVersionRepository.findByNameAndVersion(
          modelId,
          "latest",
        );
        if (model) {
          await this.modelVersionRepository.recordError(model.id);
        }
      } catch (error) {
        console.error("Failed to record model error:", error);
      }
    });
  }

  async applyOneClickEnhancement(
    request: OneClickEnhancementRequest,
    userId?: string,
  ): Promise<OneClickEnhancementResponse> {
    const startTime = Date.now();
    let status = "failed";

    return await withSpan("ai.applyOneClickEnhancement", async () => {
      // Add span attributes
      addSpanAttributes({
        "ai.service": "one-click-enhancement",
        "ai.model": "image-enhancement",
        "ai.user.id": userId || "unknown",
      });

      // Create AI request record with hashed input to prevent PII storage
      const aiRequest = AiRequestEntity.create(
        "one-click-enhancement",
        "image-enhancement",
        "real-time",
        this.hashInput(request.mediaRef),
        userId,
      );

      try {
        // Validate request
        if (!request.mediaRef) {
          throw new ValidationError("Media reference is required for one-click enhancement");
        }

        // Set default enhancement preferences
        const enhancementType = request.enhancementType || 'photo';
        const brightness = request.enhancementPreferences?.brightness || 0.1;
        const contrast = request.enhancementPreferences?.contrast || 0.15;
        const saturation = request.enhancementPreferences?.saturation || 0.2;
        const sharpness = request.enhancementPreferences?.sharpness || 0.3;
        const style = request.enhancementPreferences?.style || 'natural';

        // In a real implementation, this would call an image enhancement API
        // For now, we'll return a mock response
        const enhancedMediaRef = `enhanced_${request.mediaRef}`;
        
        // Update request status
        aiRequest.updateStatus("completed");
        status = "completed";

        // Record model success
        await this.recordModelSuccess("image-enhancement");
        aiModelSuccessCount.inc({ model: "image-enhancement" });

        // Track cost - nominal cost for enhancement
        await this.trackCost("image-enhancement", 0.02);
        aiCostTotal.set({ model: "image-enhancement" }, 0.02);

        return {
          enhancedMediaRef,
          enhancementApplied: `Applied ${style} style with brightness ${brightness}, contrast ${contrast}, saturation ${saturation}, and sharpness ${sharpness} to ${enhancementType} media`,
          confidence: 0.85,
          processingTimeMs: Date.now() - startTime,
        };
      } catch (error: any) {
        aiRequest.updateStatus("failed");

        // Record model error
        await this.recordModelError("image-enhancement");
        aiModelErrorCount.inc({
          model: "image-enhancement",
          error_type: error.constructor.name,
        });

        // Record exception in tracing
        recordException(error);

        // Re-throw as AppError
        throw new AppError(
          "ONE_CLICK_ENHANCEMENT_FAILED",
          `Failed to apply one-click enhancement: ${error.message}`,
          500,
        );
      } finally {
        const duration = (Date.now() - startTime) / 1000;
        aiRequestLatency.observe(
          { service: "one-click-enhancement", model: "image-enhancement", status },
          duration,
        );
        aiRequestCount.inc({
          service: "one-click-enhancement",
          model: "image-enhancement",
          status,
        });
      }
    });
  }
}

export default OneClickEnhancementService;
