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

export interface ConflictMediationRequest {
  context: {
    conversationId: string;
    participants: string[];
    recentMessages: Array<{
      userId: string;
      message: string;
      timestamp: Date;
    }>;
    detectedTension: boolean;
  };
}

export interface ConflictMediationResponse {
  mediationSuggestions: string[];
  suggestedPhrasings: string[];
  deescalationTips: string[];
}

class ConflictMediationService {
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

  async mediateConflict(request: ConflictMediationRequest, userId?: string): Promise<ConflictMediationResponse> {
    const startTime = Date.now();
    let status = "failed";

    return await withSpan("ai.mediateConflict", async () => {
      // Add span attributes
      addSpanAttributes({
        "ai.service": "conflict-mediation",
        "ai.model": "openai-chat",
        "ai.user.id": userId || "unknown",
      });

      try {
        // Validate request
        if (!request.context || !request.context.conversationId || !request.context.participants || !request.context.recentMessages) {
          throw new ValidationError(
            "Conversation ID, participants, and recent messages are required for conflict mediation",
          );
        }

        // Create a prompt for conflict mediation
        const prompt = `Mediate a conflict in conversation ${request.context.conversationId}. Participants: ${request.context.participants.join(", ")}. Recent messages: ${JSON.stringify(request.context.recentMessages)}. Detected tension: ${request.context.detectedTension}. Provide mediation suggestions, suggested phrasings, and de-escalation tips. Return results as a JSON object with mediationSuggestions, suggestedPhrasings, and deescalationTips as arrays.`;

        // Use OpenAI to generate conflict mediation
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
            "CONFLICT_MEDIATION_FAILED",
            "No conflict mediation generated",
            500,
          );
        }

        let result: {
          mediationSuggestions: string[];
          suggestedPhrasings: string[];
          deescalationTips: string[];
        };
        try {
          result = JSON.parse(content);
        } catch (parseError) {
          // If parsing fails, return empty arrays
          result = {
            mediationSuggestions: [],
            suggestedPhrasings: [],
            deescalationTips: []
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
          mediationSuggestions: result.mediationSuggestions,
          suggestedPhrasings: result.suggestedPhrasings,
          deescalationTips: result.deescalationTips,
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
          "CONFLICT_MEDIATION_FAILED",
          `Failed to mediate conflict: ${error.message}`,
          500,
        );
      } finally {
        const duration = (Date.now() - startTime) / 1000;
        aiRequestLatency.observe(
          { service: "conflict-mediation", model: "openai-chat", status },
          duration,
        );
        aiRequestCount.inc({
          service: "conflict-mediation", model: "openai-chat", status,
        });
        aiServiceAvailability.set({ service: "openai" }, 1);
      }
    });
  }
}

export default ConflictMediationService;
