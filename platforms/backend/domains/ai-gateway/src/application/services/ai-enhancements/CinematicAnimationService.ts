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

export interface CinematicAnimationRequest {
  imageRef: string;
  stylePreferences?: {
    duration?: number; // in seconds, max 15
    cinematicStyle?: 'dramatic' | 'romantic' | 'action' | 'documentary' | 'artistic';
    motionType?: 'pan' | 'zoom' | 'tilt' | 'ken-burns';
    colorGrade?: 'warm' | 'cool' | 'vintage' | 'high-contrast';
  };
}

export interface CinematicAnimationResponse {
  animationRef: string;
  animationUrl: string;
  duration: number; // in seconds
  styleApplied: string;
  confidence: number;
}

class CinematicAnimationService {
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

  async createCinematicAnimation(
    request: CinematicAnimationRequest,
    userId?: string,
  ): Promise<CinematicAnimationResponse> {
    const startTime = Date.now();
    let status = "failed";

    return await withSpan("ai.createCinematicAnimation", async () => {
      // Add span attributes
      addSpanAttributes({
        "ai.service": "cinematic-animation",
        "ai.model": "dall-e-animation",
        "ai.user.id": userId || "unknown",
      });

      // Create AI request record with hashed input to prevent PII storage
      const aiRequest = AiRequestEntity.create(
        "cinematic-animation",
        "dall-e-animation",
        "real-time",
        this.hashInput(request.imageRef),
        userId,
      );

      try {
        // Validate request
        if (!request.imageRef) {
          throw new ValidationError("Image reference is required for cinematic animation");
        }

        // Set default values
        const duration = request.stylePreferences?.duration && request.stylePreferences.duration <= 15 
          ? request.stylePreferences.duration 
          : 15; // Default to 15 seconds max, per requirement
        
        const cinematicStyle = request.stylePreferences?.cinematicStyle || 'artistic';
        const motionType = request.stylePreferences?.motionType || 'ken-burns';
        const colorGrade = request.stylePreferences?.colorGrade || 'warm';

        // In a real implementation, this would call an animation API like RunwayML, Kaiber, or similar
        // For now, we'll return a mock response
        const animationRef = `anim_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const animationUrl = `https://mock-animations.nexliox.com/${animationRef}.mp4`;
        
        // Update request status
        aiRequest.updateStatus("completed");
        status = "completed";

        // Record model success
        await this.recordModelSuccess("dall-e-animation");
        aiModelSuccessCount.inc({ model: "dall-e-animation" });

        // Track cost - nominal cost for animation
        await this.trackCost("dall-e-animation", 0.05);
        aiCostTotal.set({ model: "dall-e-animation" }, 0.05);

        return {
          animationRef,
          animationUrl,
          duration,
          styleApplied: `${cinematicStyle} style with ${motionType} motion and ${colorGrade} color grading`,
          confidence: 0.8,
        };
      } catch (error: any) {
        aiRequest.updateStatus("failed");

        // Record model error
        await this.recordModelError("dall-e-animation");
        aiModelErrorCount.inc({
          model: "dall-e-animation",
          error_type: error.constructor.name,
        });

        // Record exception in tracing
        recordException(error);

        // Re-throw as AppError
        throw new AppError(
          "CINEMATIC_ANIMATION_FAILED",
          `Failed to create cinematic animation: ${error.message}`,
          500,
        );
      } finally {
        const duration = (Date.now() - startTime) / 1000;
        aiRequestLatency.observe(
          { service: "cinematic-animation", model: "dall-e-animation", status },
          duration,
        );
        aiRequestCount.inc({
          service: "cinematic-animation",
          model: "dall-e-animation",
          status,
        });
      }
    });
  }
}

export default CinematicAnimationService;
