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

export interface MemoryArtifactRequest {
  context: {
    userId: string;
    targetUserId: string;
    interactionType: 'chat' | 'ritual' | 'shared-content';
    timeRange: {
      start: Date;
      end: Date;
    };
    personaType: 'public' | 'close-circle' | 'anonymous';
  };
}

export interface MemoryArtifactResponse {
  artifactType: 'collage' | 'timeline' | 'summary';
  content: string;
  suggestions: string[];
}

class MemoryArtifactService {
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

  async generateMemoryArtifact(request: MemoryArtifactRequest, userId?: string): Promise<MemoryArtifactResponse> {
    const startTime = Date.now();
    let status = "failed";

    return await withSpan("ai.generateMemoryArtifact", async () => {
      // Add span attributes
      addSpanAttributes({
        "ai.service": "memory-artifact-generation",
        "ai.model": "openai-chat",
        "ai.user.id": userId || "unknown",
      });

      try {
        // Validate request
        if (!request.context || !request.context.userId || !request.context.targetUserId) {
          throw new ValidationError(
            "User IDs are required for memory artifact generation",
          );
        }

        // Create a prompt for memory artifact generation
        const prompt = `Generate a memory artifact for interaction between user ${request.context.userId} and ${request.context.targetUserId}. Interaction type: ${request.context.interactionType}. Time range: ${request.context.timeRange.start} to ${request.context.timeRange.end}. Consider persona type: ${request.context.personaType}. Suggest artifact type (collage, timeline, summary), content, and suggestions. Return results as a JSON object with artifactType, content, and suggestions.`;

        // Use OpenAI to generate memory artifact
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
            "MEMORY_ARTIFACT_GENERATION_FAILED",
            "No memory artifact generated",
            500,
          );
        }

        let result: {
          artifactType: 'collage' | 'timeline' | 'summary';
          content: string;
          suggestions: string[];
        };
        try {
          result = JSON.parse(content);
        } catch (parseError) {
          // If parsing fails, return default values
          result = {
            artifactType: 'summary',
            content: 'Memory artifact based on user interaction',
            suggestions: []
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
          artifactType: result.artifactType,
          content: result.content,
          suggestions: result.suggestions,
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
          "MEMORY_ARTIFACT_GENERATION_FAILED",
          `Failed to generate memory artifact: ${error.message}`,
          500,
        );
      } finally {
        const duration = (Date.now() - startTime) / 1000;
        aiRequestLatency.observe(
          { service: "memory-artifact-generation", model: "openai-chat", status },
          duration,
        );
        aiRequestCount.inc({
          service: "memory-artifact-generation", model: "openai-chat", status,
        });
        aiServiceAvailability.set({ service: "openai" }, 1);
      }
    });
  }
}

export default MemoryArtifactService;
