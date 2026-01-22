import { PineconeClient } from "pinecone-client";

import { AiRequestEntity } from "../../../domain/models/AiRequest";
import { OpenAI } from "openai";
import Anthropic from "@anthropic-ai/sdk";
import { CohereClient } from "cohere-ai";
import { getConfig } from "../../../bootstrap/config";
import { AppError, ValidationError } from "../../../error-handler";
import { ModelService } from "../../services/ModelService";
import { FeatureFlagService } from "../../services/FeatureFlagService";
import { CostService } from "../../services/CostService";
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
import CircuitBreakerManager from "../../../infrastructure/resilience/CircuitBreakerManager";

export interface SharedActivityPromptRequest {
  context: {
    userId: string;
    targetUserId?: string;
    sharedInterests?: string[];
    activityHistory?: string[];
    timeOfDay?: 'morning' | 'afternoon' | 'evening' | 'night';
    dayType?: 'weekday' | 'weekend' | 'holiday';
    location?: string;
    activityType?: 'physical' | 'digital' | 'creative' | 'learning' | 'social';
  };
}

export interface SharedActivityPromptResponse {
  prompts: Array<{
    id: string;
    title: string;
    description: string;
    type: 'physical' | 'digital' | 'creative' | 'learning' | 'social';
    duration: string;
    difficulty: 'easy' | 'moderate' | 'hard';
    confidence: number;
  }>;
  recommendedPromptId: string;
}

class SharedActivityService {
  private openai: OpenAI;
  private anthropic: Anthropic;
  private cohere: CohereClient;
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
    openaiClient?: OpenAI,
    anthropicClient?: Anthropic,
    cohereClient?: CohereClient,
  ) {
    const config = getConfig();
    this.openai = openaiClient || new OpenAI({
      apiKey: config.openaiApiKey,
    });
    this.anthropic = anthropicClient || new Anthropic({
      apiKey: config.anthropicApiKey,
    });
    this.cohere = cohereClient || new CohereClient({
      token: config.cohereApiKey,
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

  async generateSharedActivityPrompts(request: SharedActivityPromptRequest, userId?: string): Promise<SharedActivityPromptResponse> {
    const startTime = Date.now();
    let status = "failed";

    return await withSpan("ai.generateSharedActivityPrompts", async () => {
      // Add span attributes
      addSpanAttributes({
        "ai.service": "shared-activity-prompts",
        "ai.model": "openai-chat",
        "ai.user.id": userId || "unknown",
      });

      try {
        // Validate request
        if (!request.context || !request.context.userId) {
          throw new ValidationError(
            "User ID is required for shared activity prompts",
          );
        }

        // Create a prompt for shared activity prompts
        const prompt = `Generate shared activity prompts for user ${request.context.userId}. Target user: ${request.context.targetUserId || 'any'}. Shared interests: ${request.context.sharedInterests?.join(",") || 'none'}. Activity history: ${request.context.activityHistory?.join(",") || 'none'}. Time of day: ${request.context.timeOfDay || 'any'}. Day type: ${request.context.dayType || 'any'}. Location: ${request.context.location || 'any'}. Activity type: ${request.context.activityType || 'any'}. Return results as a JSON object with prompts array (with id, title, description, type, duration, difficulty, confidence) and recommendedPromptId.`;

        // Use OpenAI to generate shared activity prompts
        const circuitBreakerManager = CircuitBreakerManager.getInstance();
        const response = await circuitBreakerManager.executeWithBreaker(
          "openai-chat",
          () => this.openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [{ role: "user", content: prompt }],
            response_format: { type: "json_object" },
          }),
          {
            failureThreshold: 3,
            timeout: 30000, // 30 seconds
            halfOpenAttempts: 2
          }
        ) as OpenAI.Chat.ChatCompletion;

        const content = response.choices[0].message.content;
        if (!content) {
          throw new AppError(
            "SHARED_ACTIVITY_PROMPTS_FAILED",
            "No shared activity prompts generated",
            500,
          );
        }

        let result: {
          prompts: Array<{
            id: string;
            title: string;
            description: string;
            type: 'physical' | 'digital' | 'creative' | 'learning' | 'social';
            duration: string;
            difficulty: 'easy' | 'moderate' | 'hard';
            confidence: number;
          }>;
          recommendedPromptId: string;
        };
        try {
          result = JSON.parse(content);
        } catch (parseError) {
          // If parsing fails, return empty array and null ID
          result = {
            prompts: [],
            recommendedPromptId: ""
          };
        }

        status = "completed";

        // Record model success
        await this.recordModelSuccess("openai-chat");
        aiModelSuccessCount.inc({ model: "openai-chat" });

        // Track cost - OpenAI GPT-3.5 pricing: ~$0.002 per 1K tokens
        await this.trackCost("openai-chat", 0.00002);
        aiCostTotal.set({ model: "openai-chat" }, 0.00002);

        return {
          prompts: result.prompts,
          recommendedPromptId: result.recommendedPromptId,
        };
      } catch (error: any) {
        // Record model error
        await this.recordModelError("openai-chat");
        aiModelErrorCount.inc({
          model: "openai-chat",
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

        // Re-throw as AppError
        if (error instanceof AppError) {
          throw error;
        }
        throw new AppError(
          "SHARED_ACTIVITY_PROMPTS_FAILED",
          `Failed to generate shared activity prompts: ${error.message}`,
          500,
        );
      } finally {
        const duration = (Date.now() - startTime) / 1000;
        aiRequestLatency.observe(
          { service: "shared-activity-prompts", model: "openai-chat", status },
          duration,
        );
        aiRequestCount.inc({
          service: "shared-activity-prompts", model: "openai-chat", status,
        });
        aiServiceAvailability.set({ service: "openai" }, 1);
      }
    });
  }
}

export default SharedActivityService;
