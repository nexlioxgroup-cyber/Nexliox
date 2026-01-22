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

export interface AIGeneratedWorldRequest {
  context: {
    worldType: 'fantasy' | 'sci-fi' | 'historical' | 'contemporary' | 'abstract';
    theme?: string;
    userPreferences?: {
      adventureLevel?: 'low' | 'medium' | 'high';
      complexity?: 'simple' | 'moderate' | 'complex';
      interactionType?: 'exploration' | 'puzzle' | 'social' | 'combat';
      ageAppropriate?: 'all' | 'teen' | 'adult';
    };
    userCount?: number;
    explorationMode?: 'individual' | 'together' | 'parallel';
  };
}

export interface AIGeneratedWorldResponse {
  worldId: string;
  worldName: string;
  worldUrl: string;
  worldDescription: string;
  worldType: 'fantasy' | 'sci-fi' | 'historical' | 'contemporary' | 'abstract';
  accessibility: 'individual' | 'multi-user';
  confidence: number;
}

class AIGeneratedWorldService {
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

  async generateAIGeneratedWorld(request: AIGeneratedWorldRequest, userId?: string): Promise<AIGeneratedWorldResponse> {
    const startTime = Date.now();
    let status = "failed";

    return await withSpan("ai.generateAIGeneratedWorld", async () => {
      // Add span attributes
      addSpanAttributes({
        "ai.service": "ai-generated-world",
        "ai.model": "openai-chat",
        "ai.user.id": userId || "unknown",
      });

      try {
        // Validate request
        if (!request.context || !request.context.worldType) {
          throw new ValidationError(
            "World type is required for AI-generated world",
          );
        }

        // Create a prompt for AI-generated world
        const prompt = `Generate an AI-generated world of type ${request.context.worldType}. Theme: ${request.context.theme || 'none'}. User preferences: ${JSON.stringify(request.context.userPreferences || {})}. User count: ${request.context.userCount || 1}. Exploration mode: ${request.context.explorationMode || 'individual'}. Return results as a JSON object with worldId, worldName, worldUrl, worldDescription, worldType, accessibility, and confidence.`;

        // Use OpenAI to generate AI-generated world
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
            "AI_GENERATED_WORLD_FAILED",
            "No AI-generated world created",
            500,
          );
        }

        let result: {
          worldId: string;
          worldName: string;
          worldUrl: string;
          worldDescription: string;
          worldType: 'fantasy' | 'sci-fi' | 'historical' | 'contemporary' | 'abstract';
          accessibility: 'individual' | 'multi-user';
          confidence: number;
        };
        try {
          result = JSON.parse(content);
        } catch (parseError) {
          // If parsing fails, return default values
          result = {
            worldId: `world_${Date.now()}`,
            worldName: `AI Generated World ${Date.now()}`,
            worldUrl: `/worlds/${Date.now()}`,
            worldDescription: 'A world generated by AI',
            worldType: request.context.worldType,
            accessibility: 'individual',
            confidence: 0.7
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
          worldId: result.worldId,
          worldName: result.worldName,
          worldUrl: result.worldUrl,
          worldDescription: result.worldDescription,
          worldType: result.worldType,
          accessibility: result.accessibility,
          confidence: result.confidence,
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
          "AI_GENERATED_WORLD_FAILED",
          `Failed to generate AI-generated world: ${error.message}`,
          500,
        );
      } finally {
        const duration = (Date.now() - startTime) / 1000;
        aiRequestLatency.observe(
          { service: "ai-generated-world", model: "openai-chat", status },
          duration,
        );
        aiRequestCount.inc({
          service: "ai-generated-world", model: "openai-chat", status,
        });
        aiServiceAvailability.set({ service: "openai" }, 1);
      }
    });
  }
}

export default AIGeneratedWorldService;
