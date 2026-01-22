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

export interface ConversationStarterRequest {
  context: {
    userId: string;
    targetUserId?: string;
    conversationHistory?: string[];
    mood?: string;
    interests?: string[];
  };
}

export interface ConversationStarterResponse {
  suggestions: string[];
  confidence: number;
}

class ConversationStarterService {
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

  async suggestConversationStarters(
    request: ConversationStarterRequest,
    userId?: string,
  ): Promise<ConversationStarterResponse> {
    const startTime = Date.now();
    let status = "failed";

    return await withSpan("ai.suggestConversationStarters", async () => {
      // Add span attributes
      addSpanAttributes({
        "ai.service": "conversation-starter",
        "ai.model": "openai-gpt",
        "ai.user.id": userId || "unknown",
      });

      // Create AI request record with hashed input to prevent PII storage
      const aiRequest = AiRequestEntity.create(
        "conversation-starter",
        "openai-gpt",
        "real-time",
        this.hashInput(JSON.stringify(request)),
        userId,
      );

      try {
        // Validate request
        if (!request.context.userId) {
          throw new ValidationError("User ID is required for conversation starter");
        }

        // Prepare context for AI
        const contextStr = `Suggest conversation starters for user ${request.context.userId}. ` +
          (request.context.targetUserId ? `Target user: ${request.context.targetUserId}. ` : "") +
          (request.context.mood ? `Current mood: ${request.context.mood}. ` : "") +
          (request.context.interests ? `Interests: ${request.context.interests.join(', ')}. ` : "") +
          (request.context.conversationHistory ? `Recent conversation: ${request.context.conversationHistory.slice(-3).join(' | ')}. ` : "");

        // Call Anthropic API for conversation starter suggestions
        const response = await this.openai.completions.create({
          model: "text-davinci-003",
          prompt: `

Human: ${contextStr}

Assistant: Based on the context provided, suggest 3-5 conversation starters that would be appropriate. The starters should be engaging but not invasive, and consider the user's mood and interests if provided. Return them as a numbered list:`,
          max_tokens: 200,
        });

        // Parse the response to extract suggestions
        const suggestions = response.choices[0].text
          .trim()
          .split('\n')
          .filter(line => line.trim() !== '' && /^[0-9]+\./.test(line.trim()))
          .map(line => line.replace(/^[0-9]+\.[\s]*/, '').trim())
          .filter(text => text.length > 0);

        // If parsing failed, return the whole response as one suggestion
        const finalSuggestions = suggestions.length > 0 ? suggestions : [response.choices[0].text.trim()];

        // Update request status
        aiRequest.updateStatus("completed");
        status = "completed";

        // Record model success
        await this.recordModelSuccess("openai-gpt");
        aiModelSuccessCount.inc({ model: "openai-gpt" });

        // Track cost - OpenAI pricing
        await this.trackCost("openai-gpt", 0.005);
        aiCostTotal.set({ model: "openai-gpt" }, 0.005);

        return {
          suggestions: finalSuggestions,
          confidence: 0.8, // Default confidence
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
          "CONVERSATION_STARTER_FAILED",
          `Failed to suggest conversation starters: ${error.message}`,
          500,
        );
      } finally {
        const duration = (Date.now() - startTime) / 1000;
        aiRequestLatency.observe(
          { service: "conversation-starter", model: "openai-gpt", status },
          duration,
        );
        aiRequestCount.inc({
          service: "conversation-starter",
          model: "openai-gpt", status,
        });
        aiServiceAvailability.set({ service: "openai" }, 1);
      }
    });
  }
}

export default ConversationStarterService;
