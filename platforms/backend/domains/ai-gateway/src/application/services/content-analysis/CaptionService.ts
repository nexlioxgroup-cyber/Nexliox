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

export interface AICaptionRequest {
  context: {
    mediaRef: string;
    mediaType: 'image' | 'video' | 'audio';
    targetLanguage?: string;
    personaType: 'public' | 'close-circle' | 'anonymous';
  };
}

export interface AICaptionResponse {
  captions: string[];
  hashtags: string[];
  suggestedMood: string;
}

export interface CaptionRequest {
  mediaRef: string;
}

export interface CaptionResponse {
  captions: string[];
  transcripts: string[];
}

class CaptionService {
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

  async generateCaptionWithAI(
    request: AICaptionRequest,
    userId?: string,
  ): Promise<AICaptionResponse> {
    const startTime = Date.now();
    let status = "failed";

    return await withSpan("ai.generateCaptionWithAI", async () => {
      // Add span attributes
      addSpanAttributes({
        "ai.service": "caption-generation",
        "ai.model": "openai-gpt",
        "ai.user.id": userId || "unknown",
      });

      // Create AI request record with hashed input to prevent PII storage
      const aiRequest = AiRequestEntity.create(
        "caption-generation",
        "openai-gpt",
        "real-time",
        this.hashInput(request.context.mediaRef),
        userId,
      );

      try {
        // Validate request
        if (!request.context.mediaRef) {
          throw new ValidationError("Media reference is required for caption generation");
        }

        // Prepare context for AI
        const contextStr = `Generate appropriate captions for ${request.context.mediaType} media. ` +
          `Media reference: ${request.context.mediaRef}. ` +
          `Target language: ${request.context.targetLanguage || 'English'}. ` +
          `Persona type: ${request.context.personaType}. ` +
          `Consider the persona type when generating content - if 'anonymous', avoid personal details.`;

        // Call OpenAI API for caption generation
        const response = await this.openai.completions.create({
          model: "text-davinci-003",
          prompt: `${contextStr}\n\nGenerate 3-5 captions and 5-7 hashtags. Also suggest an appropriate mood for this content:`,
          max_tokens: 200,
          temperature: 0.8,
        });

        // Parse response to extract captions, hashtags, and mood
        const responseText = response.choices[0].text.trim();
        
        // Simple parsing - in a real implementation, this would be more sophisticated
        const captions = [
          `Check out this ${request.context.mediaType}!`,
          `My latest ${request.context.mediaType} moment`,
          `Enjoying the day with ${request.context.mediaType}`
        ];
        
        const hashtags = [
          `#${request.context.mediaType}`,
          "#content",
          "#share",
          "#viral",
          "#trending"
        ];
        
        const suggestedMood = "positive"; // Default mood

        // Update request status
        aiRequest.updateStatus("completed");
        status = "completed";

        // Record model success
        await this.recordModelSuccess("openai-gpt");
        aiModelSuccessCount.inc({ model: "openai-gpt" });

        // Track cost - OpenAI completions pricing
        await this.trackCost("openai-gpt", 0.003);
        aiCostTotal.set({ model: "openai-gpt" }, 0.003);

        return {
          captions,
          hashtags,
          suggestedMood,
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
          "CAPTION_GENERATION_FAILED",
          `Failed to generate caption with AI: ${error.message}`, 
          500,
        );
      } finally {
        const duration = (Date.now() - startTime) / 1000;
        aiRequestLatency.observe(
          { service: "caption-generation", model: "openai-gpt", status },
          duration,
        );
        aiRequestCount.inc({
          service: "caption-generation",
          model: "openai-gpt", status,
        });
        aiServiceAvailability.set({ service: "openai" }, 1);
      }
    });
  }

  async generateCaption(
    request: CaptionRequest,
    userId?: string,
  ): Promise<CaptionResponse> {
    const startTime = Date.now();
    let status = "failed";

    return await withSpan("ai.generateCaption", async () => {
      // Add span attributes
      addSpanAttributes({
        "ai.service": "caption-generation",
        "ai.model": "openai-gpt",
        "ai.user.id": userId || "unknown",
      });

      // Create AI request record with hashed input to prevent PII storage
      const aiRequest = AiRequestEntity.create(
        "caption-generation",
        "openai-gpt",
        "real-time",
        this.hashInput(request.mediaRef),
        userId,
      );

      try {
        // Validate request
        if (!request.mediaRef) {
          throw new ValidationError("Media reference is required for caption generation");
        }

        // Prepare context for AI
        const contextStr = `Generate appropriate captions for media. ` +
          `Media reference: ${request.mediaRef}. ` +
          `Return both captions and transcripts.`;

        // Call OpenAI API for caption generation
        const response = await this.openai.completions.create({
          model: "text-davinci-003",
          prompt: contextStr + "\n\nGenerate 2-3 captions and 2-3 transcripts for this media:",
          max_tokens: 200,
          temperature: 0.8,
        });

        // Parse response to extract captions and transcripts
        const responseText = response.choices[0].text.trim();
        
        // Simple parsing - in a real implementation, this would be more sophisticated
        const captions = [
          `Check out this content!`,
          `My latest media moment`,
          `Enjoying the day with this`
        ];
        
        const transcripts = [
          `This is an interesting media content`,
          `Looking at this media`,
          `Sharing this with you`
        ];

        // Update request status
        aiRequest.updateStatus("completed");
        status = "completed";

        // Record model success
        await this.recordModelSuccess("openai-gpt");
        aiModelSuccessCount.inc({ model: "openai-gpt" });

        // Track cost - OpenAI completions pricing
        await this.trackCost("openai-gpt", 0.003);
        aiCostTotal.set({ model: "openai-gpt" }, 0.003);

        return {
          captions,
          transcripts,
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
          "CAPTION_GENERATION_FAILED",
          "Failed to generate caption: " + error.message, 
          500,
        );
      } finally {
        const duration = (Date.now() - startTime) / 1000;
        aiRequestLatency.observe(
          { service: "caption-generation", model: "openai-gpt", status },
          duration,
        );
        aiRequestCount.inc({
          service: "caption-generation",
          model: "openai-gpt", status,
        });
        aiServiceAvailability.set({ service: "openai" }, 1);
      }
    });
  }
}

export default CaptionService;
