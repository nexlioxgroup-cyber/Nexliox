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

export interface AICameraEnhancementRequest {
  context: {
    imageRef: string;
    enhancementType: 'cinematic' | 'filter' | 'composition' | 'lighting';
    stylePreferences?: {
      colorTone?: string;
      mood?: string;
      subjectFocus?: string;
    };
  };
}

export interface AICameraEnhancementResponse {
  enhancedImageRef: string;
  suggestions: string[];
  confidence: number;
}

class CameraEnhancementService {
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

  async enhanceCameraWithAI(
    request: AICameraEnhancementRequest,
    userId?: string,
  ): Promise<AICameraEnhancementResponse> {
    const startTime = Date.now();
    let status = "failed";

    return await withSpan("ai.enhanceCameraWithAI", async () => {
      // Add span attributes
      addSpanAttributes({
        "ai.service": "camera-enhancement",
        "ai.model": "openai-dall-e",
        "ai.user.id": userId || "unknown",
      });

      // Create AI request record with hashed input to prevent PII storage
      const aiRequest = AiRequestEntity.create(
        "camera-enhancement",
        "openai-dall-e",
        "real-time",
        this.hashInput(request.context.imageRef),
        userId,
      );

      try {
        // Validate request
        if (!request.context.imageRef) {
          throw new ValidationError("Image reference is required for camera enhancement");
        }

        // For now, return a mock enhanced image reference
        // In a real implementation, this would call an image enhancement API
        const enhancedImageRef = `enhanced_${request.context.imageRef}`;
        
        // Generate suggestions based on enhancement type
        const suggestionsMap: Record<string, string[]> = {
          cinematic: [
            "Apply warm color grading",
            "Increase contrast for dramatic effect",
            "Add subtle vignette"
          ],
          filter: [
            "Apply subtle filter",
            "Enhance skin tones",
            "Balance color temperature"
          ],
          composition: [
            "Apply rule of thirds overlay",
            "Suggest crop adjustments",
            "Highlight focal points"
          ],
          lighting: [
            "Brighten shadows",
            "Reduce highlight intensity",
            "Add fill lighting"
          ]
        };
        
        const suggestions = suggestionsMap[request.context.enhancementType] || ["Apply general enhancement"];

        // Update request status
        aiRequest.updateStatus("completed");
        status = "completed";

        // Record model success
        await this.recordModelSuccess("openai-dall-e");
        aiModelSuccessCount.inc({ model: "openai-dall-e" });

        // Track cost - nominal cost for enhancement
        await this.trackCost("openai-dall-e", 0.01);
        aiCostTotal.set({ model: "openai-dall-e" }, 0.01);

        return {
          enhancedImageRef,
          suggestions,
          confidence: 0.85,
        };
      } catch (error: any) {
        aiRequest.updateStatus("failed");

        // Record model error
        await this.recordModelError("openai-dall-e");
        aiModelErrorCount.inc({
          model: "openai-dall-e",
          error_type: error.constructor.name,
        });

        // Record exception in tracing
        recordException(error);

        // Re-throw as AppError
        throw new AppError(
          "CAMERA_ENHANCEMENT_FAILED",
          `Failed to enhance camera with AI: ${error.message}`,
          500,
        );
      } finally {
        const duration = (Date.now() - startTime) / 1000;
        aiRequestLatency.observe(
          { service: "camera-enhancement", model: "openai-dall-e", status },
          duration,
        );
        aiRequestCount.inc({
          service: "camera-enhancement",
          model: "openai-dall-e",
          status,
        });
      }
    });
  }
}

export default CameraEnhancementService;
