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
  aiModerationScore,
  aiServiceAvailability,
} from "../../../infrastructure/observability/metrics";
import {
  withSpan,
  addSpanAttributes,
  recordException,
} from "../../../infrastructure/observability/tracing";
import AsyncQueueProcessor from "../../../infrastructure/async/AsyncQueueProcessor";
import CircuitBreakerManager from "../../../infrastructure/resilience/CircuitBreakerManager";

export interface ModerateRequest {
  content: string;
}

export interface ModerateResponse {
  score: number;
  labels: string[];
  confidence: number;
}

export interface BatchModerateRequest {
  contents: string[];
}

export interface BatchModerateResponse {
  results: ModerateResponse[];
}

class ModerationService {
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

  async moderate(
    request: ModerateRequest,
    userId?: string,
  ): Promise<ModerateResponse> {
    const startTime = Date.now();
    let status = "failed";

    return await withSpan("ai.moderate", async () => {
      // Add span attributes
      addSpanAttributes({
        "ai.service": "moderation",
        "ai.model": "openai-moderation",
        "ai.user.id": userId || "unknown",
      });

      // Create AI request record with hashed input to prevent PII storage
      const aiRequest = AiRequestEntity.create(
        "moderation",
        "openai-moderation",
        "real-time",
        this.hashInput(request.content),
        userId,
      );

      try {
        // Validate request
        if (!request.content) {
          throw new ValidationError("Content is required for moderation");
        }

        // Use circuit breaker for OpenAI moderation API call
        const circuitBreakerManager = CircuitBreakerManager.getInstance();
        const response = await circuitBreakerManager.executeWithBreaker(
          "openai-moderation",
          () => this.openai.moderations.create({
            input: request.content,
          }),
          {
            failureThreshold: 3,
            timeout: 30000, // 30 seconds
            halfOpenAttempts: 2
          }
        );

        const result = response.results[0];

        // Update request status
        aiRequest.updateStatus("completed");
        status = "completed";

        // Record model success
        await this.recordModelSuccess("openai-moderation");
        aiModelSuccessCount.inc({ model: "openai-moderation" });

        // Track cost - OpenAI moderation is free, but we'll track a nominal cost for metrics
        await this.trackCost("openai-moderation", 0.0);
        aiCostTotal.set({ model: "openai-moderation" }, 0.0);

        // Record moderation scores as metrics
        Object.keys(result.category_scores).forEach((category) => {
          aiModerationScore.observe(
            { category },
            (result.category_scores as any)[category],
          );
        });

        return {
          score: result.category_scores.hate,
          labels: Object.keys(result.categories).filter(
            (category) => (result.categories as any)[category],
          ),
          confidence: Math.max(...Object.values(result.category_scores)),
        };
      } catch (error: any) {
        aiRequest.updateStatus("failed");

        // Record model error
        await this.recordModelError("openai-moderation");
        aiModelErrorCount.inc({
          model: "openai-moderation",
          error_type: error.constructor.name,
        });

        // Record exception in tracing
        recordException(error);

        // Handle circuit breaker errors
        if (error.message === "Circuit breaker is OPEN") {
          aiServiceAvailability.set({ service: "openai" }, 0);
          throw new AppError(
            "SERVICE_UNAVAILABLE",
            "AI service is temporarily unavailable due to high error rate",
            503,
          );
        }

        // Handle specific OpenAI errors
        if (error instanceof OpenAI.APIError) {
          throw new AppError(
            "OPENAI_API_ERROR",
            `OpenAI API error: ${error.message}`,
            error.status || 500,
          );
        }

        // Handle network errors
        if (error.code === "ENOTFOUND" || error.code === "ECONNREFUSED") {
          aiServiceAvailability.set({ service: "openai" }, 0);
          throw new AppError(
            "AI_SERVICE_UNAVAILABLE",
            "AI service is currently unavailable",
            503,
          );
        }

        // Re-throw as AppError
        throw new AppError(
          "MODERATION_FAILED",
          `Failed to moderate content: ${error.message}`,
          500,
        );
      } finally {
        const duration = (Date.now() - startTime) / 1000;
        aiRequestLatency.observe(
          { service: "moderation", model: "openai-moderation", status },
          duration,
        );
        aiRequestCount.inc({
          service: "moderation",
          model: "openai-moderation",
          status,
        });
        aiServiceAvailability.set({ service: "openai" }, 1);
      }
    });
  }

  async moderateBatch(
    request: BatchModerateRequest,
    userId?: string,
  ): Promise<BatchModerateResponse> {
    const startTime = Date.now();
    let status = "failed";

    return await withSpan("ai.moderateBatch", async () => {
      // Add span attributes
      addSpanAttributes({
        "ai.service": "moderation",
        "ai.model": "openai-moderation",
        "ai.user.id": userId || "unknown",
        "ai.batch.size": request.contents.length,
      });

      // Validate request
      if (!request.contents || request.contents.length === 0) {
        throw new ValidationError("At least one content item is required for batch moderation");
      }

      // Limit batch size to prevent overwhelming the API
      if (request.contents.length > 32) {
        throw new ValidationError("Batch size cannot exceed 32 content items for moderation");
      }

      // Create AI request records for each content item with hashed inputs to prevent PII storage
      const aiRequests = request.contents.map((content) =>
        AiRequestEntity.create(
          "moderation",
          "openai-moderation",
          "real-time",
          this.hashInput(content),
          userId,
        ),
      );

      try {
        // Call OpenAI moderation API with batch of contents
        // Note: OpenAI's moderation API currently only accepts single inputs
        // We'll process them sequentially but in a more efficient manner
        const moderationResults = [];
        
        // Process in smaller batches to avoid rate limiting
        const batchSize = 5;
        for (let i = 0; i < request.contents.length; i += batchSize) {
          const batch = request.contents.slice(i, i + batchSize);
          const batchPromises = batch.map(content => 
            this.openai.moderations.create({ input: content })
          );
          
          const batchResults = await Promise.all(batchPromises);
          moderationResults.push(...batchResults);
        }

        // Process responses
        const results = moderationResults.map((response, index) => {
          const result = response.results[0];
          
          // Update request status
          aiRequests[index].updateStatus("completed");

          // Record moderation scores as metrics
          Object.keys(result.category_scores).forEach((category) => {
            aiModerationScore.observe(
              { category },
              (result.category_scores as any)[category],
            );
          });

          return {
            score: result.category_scores.hate,
            labels: Object.keys(result.categories).filter(
              (category) => (result.categories as any)[category],
            ),
            confidence: Math.max(...Object.values(result.category_scores)),
          };
        });

        // Record model success for each request
        for (let i = 0; i < aiRequests.length; i++) {
          await this.recordModelSuccess("openai-moderation");
          aiModelSuccessCount.inc({ model: "openai-moderation" });
        }

        status = "completed";

        return {
          results,
        };
      } catch (error: any) {
        // Update all request statuses to failed
        for (const aiRequest of aiRequests) {
          aiRequest.updateStatus("failed");
        }

        // Record model errors for each request
        for (let i = 0; i < aiRequests.length; i++) {
          await this.recordModelError("openai-moderation");
          aiModelErrorCount.inc({
            model: "openai-moderation",
            error_type: error.constructor.name,
          });
        }

        // Record exception in tracing
        recordException(error);

        // Handle specific OpenAI errors
        if (error instanceof OpenAI.APIError) {
          throw new AppError(
            "OPENAI_API_ERROR",
            `OpenAI API error: ${error.message}`,
            error.status || 500,
          );
        }

        // Handle network errors
        if (error.code === "ENOTFOUND" || error.code === "ECONNREFUSED") {
          aiServiceAvailability.set({ service: "openai" }, 0);
          throw new AppError(
            "AI_SERVICE_UNAVAILABLE",
            "AI service is currently unavailable",
            503,
          );
        }

        // Re-throw as AppError
        throw new AppError(
          "BATCH_MODERATION_FAILED",
          `Failed to moderate batch content: ${error.message}`,
          500,
        );
      } finally {
        const duration = (Date.now() - startTime) / 1000;
        aiRequestLatency.observe(
          { service: "moderation", model: "openai-moderation", status },
          duration,
        );
        aiRequestCount.inc({
          service: "moderation",
          model: "openai-moderation",
          status,
        });
        aiServiceAvailability.set({ service: "openai" }, 1);
      }
    });
  }
}

export default ModerationService;
