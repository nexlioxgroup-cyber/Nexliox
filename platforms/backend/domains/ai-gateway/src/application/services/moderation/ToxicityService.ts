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

export interface ToxicityRequest {
  text: string;
  maxToxicityScore?: number; // Threshold for rewrite suggestions
}

export interface ToxicityResponse {
  toxicityScore: number; // Score from 0-100
  toxicityLabels: string[];
  isToxic: boolean;
  rewriteSuggestions?: string[];
}

class ToxicityService {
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

  async measureToxicity(
    request: ToxicityRequest,
    userId?: string,
  ): Promise<ToxicityResponse> {
    const startTime = Date.now();
    let status = "failed";

    return await withSpan("ai.measureToxicity", async () => {
      // Add span attributes
      addSpanAttributes({
        "ai.service": "toxicity-measurement",
        "ai.model": "openai-moderation",
        "ai.user.id": userId || "unknown",
      });

      // Create AI request record with hashed input to prevent PII storage
      const aiRequest = AiRequestEntity.create(
        "toxicity-measurement",
        "openai-moderation",
        "real-time",
        this.hashInput(request.text),
        userId,
      );

      try {
        // Validate request
        if (!request.text) {
          throw new ValidationError("Text is required for toxicity measurement");
        }

        // Use circuit breaker for OpenAI moderation API call
        const circuitBreakerManager = CircuitBreakerManager.getInstance();
        const response = await circuitBreakerManager.executeWithBreaker(
          "openai-moderation",
          () => this.openai.moderations.create({
            input: request.text,
          }),
          {
            failureThreshold: 3,
            timeout: 30000, // 30 seconds
            halfOpenAttempts: 2
          }
        );

        const result = response.results[0];

        // Calculate toxicity score (0-100 scale)
        // Using the highest category score and scaling to 0-100
        const maxScore = Math.max(
          result.category_scores.hate,
          result.category_scores['hate/threatening'],
          result.category_scores['self-harm'],
          result.category_scores.sexual,
          result.category_scores['sexual/minors'],
          result.category_scores.violence,
          result.category_scores['violence/graphic']
        );
        
        const toxicityScore = Math.round(maxScore * 100);
        
        // Get toxicity labels
        const toxicityLabels = Object.keys(result.categories).filter(
          (category) => (result.categories as any)[category],
        );
        
        // Determine if toxic based on score
        const isToxic = toxicityScore > 50; // Threshold can be adjusted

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

        // Check if rewrite suggestions are needed
        let rewriteSuggestions: string[] | undefined;
        if (request.maxToxicityScore !== undefined && toxicityScore > request.maxToxicityScore) {
          // Generate rewrite suggestions using OpenAI
          const rewriteResponse = await this.openai.completions.create({
            model: "text-davinci-003",
            prompt: `Given the following text, suggest 3 alternative versions that maintain the meaning but reduce toxicity:

Original text: ${request.text}

Rewritten versions:`,
            max_tokens: 200,
            temperature: 0.7,
          });
          
          // Parse the response to extract suggestions
          rewriteSuggestions = [rewriteResponse.choices[0].text.trim()];
        }

        return {
          toxicityScore,
          toxicityLabels,
          isToxic,
          rewriteSuggestions,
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
          "TOXICITY_MEASUREMENT_FAILED",
          `Failed to measure toxicity: ${error.message}`,
          500,
        );
      } finally {
        const duration = (Date.now() - startTime) / 1000;
        aiRequestLatency.observe(
          { service: "toxicity-measurement", model: "openai-moderation", status },
          duration,
        );
        aiRequestCount.inc({
          service: "toxicity-measurement",
          model: "openai-moderation",
          status,
        });
        aiServiceAvailability.set({ service: "openai" }, 1);
      }
    });
  }

  async suggestRewrites(
    request: ToxicityRequest,
    userId?: string,
  ): Promise<ToxicityResponse> {
    const startTime = Date.now();
    let status = "failed";

    return await withSpan("ai.suggestRewrites", async () => {
      // Add span attributes
      addSpanAttributes({
        "ai.service": "rewrite-suggestions",
        "ai.model": "openai-gpt",
        "ai.user.id": userId || "unknown",
      });

      // Create AI request record with hashed input to prevent PII storage
      const aiRequest = AiRequestEntity.create(
        "rewrite-suggestions",
        "openai-gpt",
        "real-time",
        this.hashInput(request.text),
        userId,
      );

      try {
        // Validate request
        if (!request.text) {
          throw new ValidationError("Text is required for rewrite suggestions");
        }

        // Generate rewrite suggestions using OpenAI
        const response = await this.openai.completions.create({
          model: "text-davinci-003",
          prompt: `Given the following text, suggest 3 alternative versions that maintain the meaning but are more positive and constructive:

Original text: ${request.text}

Rewritten versions:`,
          max_tokens: 300,
          temperature: 0.7,
        });
        
        // Parse the response to extract suggestions
        const suggestions = [response.choices[0].text.trim()];
        
        // Also measure toxicity of original text
        const circuitBreakerManager = CircuitBreakerManager.getInstance();
        const moderationResponse = await circuitBreakerManager.executeWithBreaker(
          "openai-moderation",
          () => this.openai.moderations.create({
            input: request.text,
          }),
          {
            failureThreshold: 3,
            timeout: 30000, // 30 seconds
            halfOpenAttempts: 2
          }
        );

        const result = moderationResponse.results[0];
        
        // Calculate toxicity score (0-100 scale)
        const maxScore = Math.max(
          result.category_scores.hate,
          result.category_scores['hate/threatening'],
          result.category_scores['self-harm'],
          result.category_scores.sexual,
          result.category_scores['sexual/minors'],
          result.category_scores.violence,
          result.category_scores['violence/graphic']
        );
        
        const toxicityScore = Math.round(maxScore * 100);
        const toxicityLabels = Object.keys(result.categories).filter(
          (category) => (result.categories as any)[category],
        );
        
        const isToxic = toxicityScore > 50; // Threshold can be adjusted

        // Update request status
        aiRequest.updateStatus("completed");
        status = "completed";

        // Record model success
        await this.recordModelSuccess("openai-gpt");
        aiModelSuccessCount.inc({ model: "openai-gpt" });

        // Track cost - OpenAI completions pricing
        await this.trackCost("openai-gpt", 0.005);
        aiCostTotal.set({ model: "openai-gpt" }, 0.005);

        return {
          toxicityScore,
          toxicityLabels,
          isToxic,
          rewriteSuggestions: suggestions,
        };
      } catch (error: any) {
        aiRequest.updateStatus("failed");

        // Record model error
        await this.recordModelError("openai-gpt");
        aiModelErrorCount.inc({
          model: "openai-gpt",
          error_type: error.constructor.name,
        });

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
          "REWRITE_SUGGESTION_FAILED",
          `Failed to suggest rewrites: ${error.message}`,
          500,
        );
      } finally {
        const duration = (Date.now() - startTime) / 1000;
        aiRequestLatency.observe(
          { service: "rewrite-suggestions", model: "openai-gpt", status },
          duration,
        );
        aiRequestCount.inc({
          service: "rewrite-suggestions",
          model: "openai-gpt",
          status,
        });
        aiServiceAvailability.set({ service: "openai" }, 1);
      }
    });
  }
}

export default ToxicityService;
