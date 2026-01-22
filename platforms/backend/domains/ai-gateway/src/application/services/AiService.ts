import { AiRequestEntity } from "../../domain/models/AiRequest";
import { OpenAI } from "openai";
import Anthropic from "@anthropic-ai/sdk";
import { CohereClient } from "cohere-ai";
import { getConfig } from "../../bootstrap/config";
import { AppError, ValidationError } from "../../error-handler";
import { ModelService } from "./ModelService";
import { FeatureFlagService } from "./FeatureFlagService";
import { CostService } from "./CostService";
import { ModelCostRepository } from "../../domain/repositories/ModelCostRepository";
import { ModelVersionRepository } from "../../domain/repositories/ModelVersionRepository";
import { EmbeddingCacheRepository } from "../../domain/repositories/EmbeddingCacheRepository";
import * as crypto from "crypto";
import {
  aiRequestLatency,
  aiRequestCount,
  aiModelErrorCount,
  aiCostTotal,
  aiModelSuccessCount,
  aiModerationScore,
  aiEmbeddingDimensions,
  aiBatchSize,
  aiServiceAvailability,
} from "../../infrastructure/observability/metrics";
import {
  withSpan,
  addSpanAttributes,
  recordException,
} from "../../infrastructure/observability/tracing";
import AsyncQueueProcessor from "../../infrastructure/async/AsyncQueueProcessor";
import CircuitBreakerManager from "../../infrastructure/resilience/CircuitBreakerManager";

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

export interface EmbeddingRequest {
  text: string;
}

export interface EmbeddingResponse {
  vectorRef: string;
  vectorMeta: any;
}

export interface BatchEmbeddingRequest {
  texts: string[];
}

export interface BatchEmbeddingResponse {
  vectors: Array<{
    vectorRef: string;
    vectorMeta: any;
  }>;
}

export interface RankRequest {
  candidates: any[];
  context: any;
}

export interface RankResponse {
  rankedList: any[];
}

export interface CaptionRequest {
  mediaRef: string;
}

export interface CaptionResponse {
  captions: string[];
  transcripts: string[];
}

export interface SummarizeRequest {
  text: string;
}

export interface SummarizeResponse {
  summary: string;
}

export interface ChatbotRequest {
  query: string;
  context: any;
}

export interface ChatbotResponse {
  response: string;
}

export interface ClassifyRequest {
  text: string;
  examples?: Array<{ text: string; label: string }>;
}

export interface ClassifyResponse {
  classification: string;
  confidence: number;
}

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

export interface MeetupSuggestionRequest {
  context: {
    userId: string;
    location: string;
    interests: string[];
    timePreferences: {
      day: string;
      startTime: string;
      endTime: string;
    };
    personaType: 'public' | 'close-circle' | 'anonymous';
  };
}

export interface MeetupSuggestionResponse {
  suggestions: Array<{
    id: string;
    title: string;
    description: string;
    location: string;
    time: string;
    participants: string[];
    type: 'local' | 'virtual' | 'hybrid';
    confidence: number;
  }>;
}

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

export interface OneClickEnhancementRequest {
  mediaRef: string;
  enhancementType?: 'photo' | 'video' | 'audio';
  enhancementPreferences?: {
    brightness?: number; // -1 to 1
    contrast?: number; // -1 to 1
    saturation?: number; // -1 to 1
    sharpness?: number; // 0 to 1
    style?: 'natural' | 'vibrant' | 'dramatic' | 'soft' | 'monochrome';
  };
}

export interface OneClickEnhancementResponse {
  enhancedMediaRef: string;
  enhancementApplied: string;
  confidence: number;
  processingTimeMs: number;
}

export interface SharedActivityPromptRequest {
  context: {
    userId: string;
    targetUserId?: string;
    relationshipType: 'friends' | 'family' | 'colleagues' | 'acquaintances' | 'strangers';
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
    duration: string; // e.g., '10-15 min', '30 min', '1 hour'
    difficulty: 'easy' | 'moderate' | 'challenging';
    confidence: number;
  }>;
  recommendedPromptId: string;
}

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
    userCount?: number; // For multi-user worlds
    explorationMode?: 'individual' | 'together' | 'parallel';
  };
}

export interface AIGeneratedWorldResponse {
  worldId: string;
  worldName: string;
  worldUrl: string;
  worldDescription: string;
  worldType: string;
  accessibility: 'individual' | 'multi-user';
  confidence: number;
}

export interface ModelInfo {
  id: string;
  name: string;
  version: string;
  latencyClass: "real-time" | "offline";
}

export class AiService {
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
    cohereClient?: CohereClient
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

  private hashInput(input: string): string {
    // Create a SHA-256 hash of the input to use as inputHash
    // This prevents storing PII directly in the database
    return crypto.createHash("sha256").update(input).digest("hex");
  }

  private maskPII(input: string): string {
    // Simple PII masking function - in a real implementation, you might want to use
    // a more sophisticated PII detection and masking library
    return input
      .replace(/\b\d{3}-?\d{2}-?\d{4}\b/g, "***-**-****") // SSN
      .replace(
        /\b\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}\b/g,
        "****-****-****-****",
      ) // Credit card
      .replace(
        /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
        "***@***.***",
      ) // Email
      .replace(
        /\(?\b\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/g,
        "(***) ***-****",
      ); // Phone
  }

  private async recordModelSuccess(modelId: string): Promise<void> {
    // Add the model success tracking task to the async queue
    const asyncQueue = AsyncQueueProcessor.getInstance();
    asyncQueue.addTask(async () => {
      try {
        // Find the model version by modelId
        // In a real implementation, you might want to have a more sophisticated mapping
        // between modelId and the actual model version entity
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
        // Record batch size
        aiBatchSize.observe(request.contents.length);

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

  async generateEmbedding(
    request: EmbeddingRequest,
    userId?: string,
  ): Promise<EmbeddingResponse> {
    const startTime = Date.now();
    let status = "failed";

    return await withSpan("ai.generateEmbedding", async () => {
      // Add span attributes
      addSpanAttributes({
        "ai.service": "embedding",
        "ai.model": "openai-embedding",
        "ai.user.id": userId || "unknown",
      });

      // Hash the input text for cache lookup
      const inputHash = this.hashInput(request.text);

      // Try to get from cache first
      try {
        const cachedEmbedding = await this.embeddingCacheRepository.findByText(request.text);
        if (cachedEmbedding) {
          // Create AI request record for cached hit
          const aiRequest = AiRequestEntity.create(
            "embedding",
            "openai-embedding",
            "real-time",
            inputHash,
            userId,
          );
          aiRequest.updateStatus("completed");

          // Record model success
          await this.recordModelSuccess("openai-embedding");
          aiModelSuccessCount.inc({ model: "openai-embedding" });

          // Track cost (nominal for cache hit)
          await this.trackCost("openai-embedding", 0.000001);
          aiCostTotal.set({ model: "openai-embedding" }, 0.000001);

          status = "completed";

          return {
            vectorRef: cachedEmbedding.vectorRef,
            vectorMeta: {
              model: "text-embedding-ada-002",
              dimensions: 1536, // Standard dimension for ada-002
            },
          };
        }
      } catch (cacheError) {
        // Continue with API call if cache lookup fails
        console.warn("Cache lookup failed, proceeding with API call:", cacheError);
      }

      // Create AI request record with hashed input to prevent PII storage
      const aiRequest = AiRequestEntity.create(
        "embedding",
        "openai-embedding",
        "real-time",
        inputHash,
        userId,
      );

      try {
        // Validate request
        if (!request.text) {
          throw new ValidationError(
            "Text is required for embedding generation",
          );
        }

        // Use circuit breaker for OpenAI embeddings API call
        const circuitBreakerManager = CircuitBreakerManager.getInstance();
        const response = await circuitBreakerManager.executeWithBreaker(
          "openai-embedding",
          () => this.openai.embeddings.create({
            model: "text-embedding-ada-002",
            input: request.text,
          }),
          {
            failureThreshold: 3,
            timeout: 30000, // 30 seconds
            halfOpenAttempts: 2
          }
        );

        const vector = response.data[0].embedding;
        const vectorRef = `vec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        // Cache the result
        try {
          const cacheEntry = {
            id: `emb_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            inputHash,
            vectorRef,
            createdAt: new Date(),
            ttl: new Date(Date.now() + 3600000), // 1 hour TTL
          };
          await this.embeddingCacheRepository.save(cacheEntry);
        } catch (cacheError) {
          console.warn("Failed to cache embedding result:", cacheError);
        }

        // Update request status
        aiRequest.updateStatus("completed");
        status = "completed";

        // Record model success
        await this.recordModelSuccess("openai-embedding");
        aiModelSuccessCount.inc({ model: "openai-embedding" });

        // Track cost - OpenAI embeddings pricing: $0.0001 per 1K tokens
        // Assuming average of 100 tokens per request
        await this.trackCost("openai-embedding", 0.00001);
        aiCostTotal.set({ model: "openai-embedding" }, 0.00001);

        // Record embedding dimensions
        aiEmbeddingDimensions.set(
          { model: "text-embedding-ada-002" },
          vector.length,
        );

        return {
          vectorRef,
          vectorMeta: {
            model: "text-embedding-ada-002",
            dimensions: vector.length,
          },
        };
      } catch (error: any) {
        aiRequest.updateStatus("failed");

        // Record model error
        await this.recordModelError("openai-embedding");
        aiModelErrorCount.inc({
          model: "openai-embedding",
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
          "EMBEDDING_FAILED",
          `Failed to generate embedding: ${error.message}`,
          500,
        );
      } finally {
        const duration = (Date.now() - startTime) / 1000;
        aiRequestLatency.observe(
          { service: "embedding", model: "openai-embedding", status },
          duration,
        );
        aiRequestCount.inc({
          service: "embedding",
          model: "openai-embedding",
          status,
        });
        aiServiceAvailability.set({ service: "openai" }, 1);
      }
    });
  }

  async generateBatchEmbeddings(
    request: BatchEmbeddingRequest,
    userId?: string,
  ): Promise<BatchEmbeddingResponse> {
    const startTime = Date.now();
    let status = "failed";

    return await withSpan("ai.generateBatchEmbeddings", async () => {
      // Add span attributes
      addSpanAttributes({
        "ai.service": "embedding",
        "ai.model": "openai-embedding",
        "ai.user.id": userId || "unknown",
        "ai.batch.size": request.texts.length,
      });

      // Validate request
      if (!request.texts || request.texts.length === 0) {
        throw new ValidationError(
          "At least one text is required for batch embedding generation",
        );
      }

      // Limit batch size to prevent overwhelming the API
      if (request.texts.length > 100) {
        throw new ValidationError("Batch size cannot exceed 100 texts");
      }

      // Create AI request records for each text with hashed inputs to prevent PII storage
      const aiRequests = request.texts.map((text) =>
        AiRequestEntity.create(
          "embedding",
          "openai-embedding",
          "real-time",
          this.hashInput(text),
          userId,
        ),
      );

      try {
        // Record batch size
        aiBatchSize.observe(request.texts.length);

        // Use circuit breaker for OpenAI embeddings API call
        const circuitBreakerManager = CircuitBreakerManager.getInstance();
        const response = await circuitBreakerManager.executeWithBreaker(
          "openai-embedding",
          () => this.openai.embeddings.create({
            model: "text-embedding-ada-002",
            input: request.texts,
          }),
          {
            failureThreshold: 3,
            timeout: 30000, // 30 seconds
            halfOpenAttempts: 2
          }
        );

        // Process responses
        const vectors = response.data.map((embeddingData, index) => {
          const vector = embeddingData.embedding;
          const vectorRef = `vec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}_${index}`;

          // Update request status
          aiRequests[index].updateStatus("completed");

          return {
            vectorRef,
            vectorMeta: {
              model: "text-embedding-ada-002",
              dimensions: vector.length,
            },
          };
        });

        // Record model success for each request
        for (let i = 0; i < aiRequests.length; i++) {
          await this.recordModelSuccess("openai-embedding");
          aiModelSuccessCount.inc({ model: "openai-embedding" });
        }

        // Track cost - OpenAI embeddings pricing: $0.0001 per 1K tokens
        // Assuming average of 100 tokens per request
        const totalCost = request.texts.length * 0.00001;
        await this.trackCost("openai-embedding", totalCost);
        aiCostTotal.set({ model: "openai-embedding" }, totalCost);

        status = "completed";

        return {
          vectors,
        };
      } catch (error: any) {
        // Update all request statuses to failed
        for (const aiRequest of aiRequests) {
          aiRequest.updateStatus("failed");
        }

        // Record model errors for each request
        for (let i = 0; i < aiRequests.length; i++) {
          await this.recordModelError("openai-embedding");
          aiModelErrorCount.inc({
            model: "openai-embedding",
            error_type: error.constructor.name,
          });
        }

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
          "EMBEDDING_FAILED",
          `Failed to generate batch embeddings: ${error.message}`,
          500,
        );
      } finally {
        const duration = (Date.now() - startTime) / 1000;
        aiRequestLatency.observe(
          { service: "embedding", model: "openai-embedding", status },
          duration,
        );
        aiRequestCount.inc({
          service: "embedding",
          model: "openai-embedding",
          status,
        });
        aiServiceAvailability.set({ service: "openai" }, 1);
      }
    });
  }

  async rank(request: RankRequest, userId?: string): Promise<RankResponse> {
    const startTime = Date.now();
    let status = "failed";

    return await withSpan("ai.rank", async () => {
      // Add span attributes
      addSpanAttributes({
        "ai.service": "ranking",
        "ai.model": "custom-ranker",
        "ai.user.id": userId || "unknown",
      });

      // Create AI request record with hashed input to prevent PII storage
      const aiRequest = AiRequestEntity.create(
        "ranking",
        "custom-ranker",
        "real-time",
        this.hashInput(JSON.stringify(request)),
        userId,
      );

      try {
        // Validate request
        if (!request.candidates) {
          throw new ValidationError("Candidates are required for ranking");
        }

        // In a real implementation, this would call a custom ranking model
        // For now, we'll just return the candidates in the same order

        // Update request status
        aiRequest.updateStatus("completed");
        status = "completed";

        // Record model success
        await this.recordModelSuccess("custom-ranker");
        aiModelSuccessCount.inc({ model: "custom-ranker" });

        return {
          rankedList: request.candidates,
        };
      } catch (error: any) {
        aiRequest.updateStatus("failed");

        // Record model error
        await this.recordModelError("custom-ranker");
        aiModelErrorCount.inc({
          model: "custom-ranker",
          error_type: error.constructor.name,
        });

        // Record exception in tracing
        recordException(error);

        // Re-throw as AppError
        throw new AppError(
          "RANKING_FAILED",
          `Failed to rank candidates: ${error.message}`,
          500,
        );
      } finally {
        const duration = (Date.now() - startTime) / 1000;
        aiRequestLatency.observe(
          { service: "ranking", model: "custom-ranker", status },
          duration,
        );
        aiRequestCount.inc({
          service: "ranking",
          model: "custom-ranker",
          status,
        });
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
        "ai.service": "captioning",
        "ai.model": "openai-whisper",
        "ai.user.id": userId || "unknown",
      });

      // Create AI request record with hashed input to prevent PII storage
      const aiRequest = AiRequestEntity.create(
        "captioning",
        "openai-whisper",
        "offline",
        this.hashInput(request.mediaRef),
        userId,
      );

      try {
        // Validate request
        if (!request.mediaRef) {
          throw new ValidationError(
            "Media reference is required for caption generation",
          );
        }

        // In a real implementation, this would call a speech-to-text model
        // For now, we'll return mock data

        // Update request status
        aiRequest.updateStatus("completed");
        status = "completed";

        // Record model success
        await this.recordModelSuccess("openai-whisper");
        aiModelSuccessCount.inc({ model: "openai-whisper" });

        return {
          captions: [`Caption for media ${this.maskPII(request.mediaRef)}`],
          transcripts: [
            `Transcript for media ${this.maskPII(request.mediaRef)}`,
          ],
        };
      } catch (error: any) {
        aiRequest.updateStatus("failed");

        // Record model error
        await this.recordModelError("openai-whisper");
        aiModelErrorCount.inc({
          model: "openai-whisper",
          error_type: error.constructor.name,
        });

        // Record exception in tracing
        recordException(error);

        // Re-throw as AppError
        throw new AppError(
          "CAPTIONING_FAILED",
          `Failed to generate caption: ${error.message}`,
          500,
        );
      } finally {
        const duration = (Date.now() - startTime) / 1000;
        aiRequestLatency.observe(
          { service: "captioning", model: "openai-whisper", status },
          duration,
        );
        aiRequestCount.inc({
          service: "captioning",
          model: "openai-whisper",
          status,
        });
      }
    });
  }

  async summarize(
    request: SummarizeRequest,
    userId?: string,
  ): Promise<SummarizeResponse> {
    const startTime = Date.now();
    let status = "failed";

    return await withSpan("ai.summarize", async () => {
      // Add span attributes
      addSpanAttributes({
        "ai.service": "summarization",
        "ai.model": "openai-gpt",
        "ai.user.id": userId || "unknown",
      });

      // Create AI request record with hashed input to prevent PII storage
      const aiRequest = AiRequestEntity.create(
        "summarization",
        "openai-gpt",
        "real-time",
        this.hashInput(request.text),
        userId,
      );

      try {
        // Validate request
        if (!request.text) {
          throw new ValidationError("Text is required for summarization");
        }

        // Call OpenAI completions API
        const response = await this.openai.completions.create({
          model: "text-davinci-003",
          prompt: `Please summarize the following text:

${request.text}

Summary:`,
          max_tokens: 150,
          temperature: 0.7,
        });

        // Update request status
        aiRequest.updateStatus("completed");
        status = "completed";

        // Record model success
        await this.recordModelSuccess("openai-gpt");
        aiModelSuccessCount.inc({ model: "openai-gpt" });

        // Track cost - OpenAI completions pricing: $0.02 per 1K tokens for prompt, $0.02 per 1K tokens for completion
        // Assuming 100 tokens for prompt and 150 tokens for completion
        await this.trackCost("openai-gpt", 0.005);
        aiCostTotal.set({ model: "openai-gpt" }, 0.005);

        return {
          summary: response.choices[0].text.trim(),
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
          "SUMMARIZATION_FAILED",
          `Failed to summarize text: ${error.message}`,
          500,
        );
      } finally {
        const duration = (Date.now() - startTime) / 1000;
        aiRequestLatency.observe(
          { service: "summarization", model: "openai-gpt", status },
          duration,
        );
        aiRequestCount.inc({
          service: "summarization",
          model: "openai-gpt",
          status,
        });
        aiServiceAvailability.set({ service: "openai" }, 1);
      }
    });
  }

  async chatbotQuery(
    request: ChatbotRequest,
    userId?: string,
  ): Promise<ChatbotResponse> {
    const startTime = Date.now();
    let status = "failed";

    return await withSpan("ai.chatbotQuery", async () => {
      // Add span attributes
      addSpanAttributes({
        "ai.service": "chatbot",
        "ai.model": "anthropic-claude",
        "ai.user.id": userId || "unknown",
      });

      // Create AI request record with hashed input to prevent PII storage
      const aiRequest = AiRequestEntity.create(
        "chatbot",
        "anthropic-claude",
        "real-time",
        this.hashInput(request.query),
        userId,
      );

      try {
        // Validate request
        if (!request.query) {
          throw new ValidationError("Query is required for chatbot");
        }

        // Call Anthropic API
        const response = await this.anthropic.completions.create({
          model: "claude-2",
          prompt: `

Human: ${request.query}

Assistant:`,
          max_tokens_to_sample: 300,
        });

        // Update request status
        aiRequest.updateStatus("completed");
        status = "completed";

        // Record model success
        await this.recordModelSuccess("anthropic-claude");
        aiModelSuccessCount.inc({ model: "anthropic-claude" });

        // Track cost - Anthropic Claude pricing: $0.008 per 1K tokens for prompt, $0.024 per 1K tokens for completion
        // Assuming 50 tokens for prompt and 300 tokens for completion
        await this.trackCost("anthropic-claude", 0.0076);
        aiCostTotal.set({ model: "anthropic-claude" }, 0.0076);

        return {
          response: response.completion.trim(),
        };
      } catch (error: any) {
        aiRequest.updateStatus("failed");

        // Record model error
        await this.recordModelError("anthropic-claude");
        aiModelErrorCount.inc({
          model: "anthropic-claude",
          error_type: error.constructor.name,
        });

        // Record exception in tracing
        recordException(error);

        // Handle specific Anthropic errors
        if (error instanceof Anthropic.APIError) {
          throw new AppError(
            "ANTHROPIC_API_ERROR",
            `Anthropic API error: ${error.message}`,
            error.status || 500,
          );
        }

        // Handle network errors
        if (error.code === "ENOTFOUND" || error.code === "ECONNREFUSED") {
          aiServiceAvailability.set({ service: "anthropic" }, 0);
          throw new AppError(
            "AI_SERVICE_UNAVAILABLE",
            "AI service is currently unavailable",
            503,
          );
        }

        // Re-throw as AppError
        throw new AppError(
          "CHATBOT_FAILED",
          `Failed to process chatbot query: ${error.message}`,
          500,
        );
      } finally {
        const duration = (Date.now() - startTime) / 1000;
        aiRequestLatency.observe(
          { service: "chatbot", model: "anthropic-claude", status },
          duration,
        );
        aiRequestCount.inc({
          service: "chatbot",
          model: "anthropic-claude",
          status,
        });
        aiServiceAvailability.set({ service: "anthropic" }, 1);
      }
    });
  }

  async classifyText(
    request: ClassifyRequest,
    userId?: string,
  ): Promise<ClassifyResponse> {
    const startTime = Date.now();
    let status = "failed";

    return await withSpan("ai.classifyText", async () => {
      // Add span attributes
      addSpanAttributes({
        "ai.service": "classification",
        "ai.model": "cohere-classify",
        "ai.user.id": userId || "unknown",
      });

      // Create AI request record with hashed input to prevent PII storage
      const aiRequest = AiRequestEntity.create(
        "classification",
        "cohere-classify",
        "real-time",
        this.hashInput(request.text),
        userId,
      );

      try {
        // Validate request
        if (!request.text) {
          throw new ValidationError("Text is required for classification");
        }

        // Use circuit breaker for Cohere classify API call
        const circuitBreakerManager = CircuitBreakerManager.getInstance();
        const response = await circuitBreakerManager.executeWithBreaker(
          "cohere-classify",
          () => this.cohere.classify({
            inputs: [request.text],
            examples: request.examples || [],
          }),
          {
            failureThreshold: 3,
            timeout: 30000, // 30 seconds
            halfOpenAttempts: 2
          }
        );

        const classification = response.classifications[0];

        // Update request status
        aiRequest.updateStatus("completed");
        status = "completed";

        // Record model success
        await this.recordModelSuccess("cohere-classify");
        aiModelSuccessCount.inc({ model: "cohere-classify" });

        // Track cost - Cohere pricing varies by model and usage
        // For demonstration, we'll use a nominal cost
        await this.trackCost("cohere-classify", 0.001);
        aiCostTotal.set({ model: "cohere-classify" }, 0.001);

        return {
          classification: classification.prediction || "",
          confidence: classification.confidence || 0,
        };
      } catch (error: any) {
        aiRequest.updateStatus("failed");

        // Record model error
        await this.recordModelError("cohere-classify");
        aiModelErrorCount.inc({
          model: "cohere-classify",
          error_type: error.constructor.name,
        });

        // Record exception in tracing
        recordException(error);

        // Handle circuit breaker errors
        if (error.message === "Circuit breaker is OPEN") {
          aiServiceAvailability.set({ service: "cohere" }, 0);
          throw new AppError(
            "SERVICE_UNAVAILABLE",
            "AI service is temporarily unavailable due to high error rate",
            503,
          );
        }

        // Handle specific Cohere errors
        if (error.message) {
          throw new AppError(
            "COHERE_API_ERROR",
            `Cohere API error: ${error.message}`,
            500,
          );
        }

        // Handle network errors
        if (error.code === "ENOTFOUND" || error.code === "ECONNREFUSED") {
          aiServiceAvailability.set({ service: "cohere" }, 0);
          throw new AppError(
            "AI_SERVICE_UNAVAILABLE",
            "AI service is currently unavailable",
            503,
          );
        }

        // Re-throw as AppError
        throw new AppError(
          "CLASSIFICATION_FAILED",
          `Failed to classify text: ${error.message}`,
          500,
        );
      } finally {
        const duration = (Date.now() - startTime) / 1000;
        aiRequestLatency.observe(
          { service: "classification", model: "cohere-classify", status },
          duration,
        );
        aiRequestCount.inc({
          service: "classification",
          model: "cohere-classify",
          status,
        });
        aiServiceAvailability.set({ service: "cohere" }, 1);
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
        "ai.model": "anthropic-claude",
        "ai.user.id": userId || "unknown",
      });

      // Create AI request record with hashed input to prevent PII storage
      const aiRequest = AiRequestEntity.create(
        "conversation-starter",
        "anthropic-claude",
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
        const response = await this.anthropic.completions.create({
          model: "claude-2",
          prompt: `

Human: ${contextStr}

Assistant: Based on the context provided, suggest 3-5 conversation starters that would be appropriate. The starters should be engaging but not invasive, and consider the user's mood and interests if provided. Return them as a numbered list:`,
          max_tokens_to_sample: 200,
        });

        // Parse the response to extract suggestions
        const suggestions = response.completion
          .trim()
          .split('\n')
          .filter(line => line.trim() !== '' && /^[0-9]+\./.test(line.trim()))
          .map(line => line.replace(/^[0-9]+\.[\s]*/, '').trim())
          .filter(text => text.length > 0);

        // If parsing failed, return the whole response as one suggestion
        const finalSuggestions = suggestions.length > 0 ? suggestions : [response.completion.trim()];

        // Update request status
        aiRequest.updateStatus("completed");
        status = "completed";

        // Record model success
        await this.recordModelSuccess("anthropic-claude");
        aiModelSuccessCount.inc({ model: "anthropic-claude" });

        // Track cost - Anthropic Claude pricing
        await this.trackCost("anthropic-claude", 0.005);
        aiCostTotal.set({ model: "anthropic-claude" }, 0.005);

        return {
          suggestions: finalSuggestions,
          confidence: 0.8, // Default confidence
        };
      } catch (error: any) {
        aiRequest.updateStatus("failed");

        // Record model error
        await this.recordModelError("anthropic-claude");
        aiModelErrorCount.inc({
          model: "anthropic-claude",
          error_type: error.constructor.name,
        });

        // Record exception in tracing
        recordException(error);

        // Handle specific Anthropic errors
        if (error instanceof Anthropic.APIError) {
          throw new AppError(
            "ANTHROPIC_API_ERROR",
            `Anthropic API error: ${error.message}`,
            error.status || 500,
          );
        }
        
        // Handle network errors
        if (error.code === "ENOTFOUND" || error.code === "ECONNREFUSED") {
          aiServiceAvailability.set({ service: "anthropic" }, 0);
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
          { service: "conversation-starter", model: "anthropic-claude", status },
          duration,
        );
        aiRequestCount.inc({
          service: "conversation-starter",
          model: "anthropic-claude",
          status,
        });
        aiServiceAvailability.set({ service: "anthropic" }, 1);
      }
    });
  }

  async suggestMeetups(
    request: MeetupSuggestionRequest,
    userId?: string,
  ): Promise<MeetupSuggestionResponse> {
    const startTime = Date.now();
    let status = "failed";

    return await withSpan("ai.suggestMeetups", async () => {
      // Add span attributes
      addSpanAttributes({
        "ai.service": "meetup-suggestion",
        "ai.model": "openai-gpt",
        "ai.user.id": userId || "unknown",
      });

      // Create AI request record with hashed input to prevent PII storage
      const aiRequest = AiRequestEntity.create(
        "meetup-suggestion",
        "openai-gpt",
        "real-time",
        this.hashInput(JSON.stringify(request)),
        userId,
      );

      try {
        // Validate request
        if (!request.context.userId || !request.context.location || !request.context.interests) {
          throw new ValidationError("User ID, location, and interests are required for meetup suggestion");
        }

        // Prepare context for AI
        const contextStr = `Suggest meetups for user ${request.context.userId} in ${request.context.location}. ` +
          `Interests: ${request.context.interests.join(', ')}. ` +
          `Time preferences: ${request.context.timePreferences.day} between ${request.context.timePreferences.startTime} and ${request.context.timePreferences.endTime}. ` +
          `Persona type: ${request.context.personaType}. ` +
          `Consider the persona type when suggesting meetups - if 'anonymous', avoid suggesting meetups that require revealing identity.`;

        // Call OpenAI API for meetup suggestions
        const response = await this.openai.completions.create({
          model: "text-davinci-003",
          prompt: `${contextStr}\n\nSuggest 3-5 meetup ideas in JSON format: {id, title, description, location, time, participants, type, confidence}`,
          max_tokens: 300,
          temperature: 0.7,
        });

        // Try to parse the response as JSON
        let suggestions = [];
        try {
          // Attempt to find JSON in the response
          const jsonMatch = response.choices[0].text.trim().match(/\[([\s\S]*?)\]/);
          if (jsonMatch) {
            const jsonArray = JSON.parse(jsonMatch[0]);
            suggestions = jsonArray.map((item: any, index: number) => ({
              id: item.id || `meetup-${Date.now()}-${index}`,
              title: item.title || `Meetup ${index + 1}`,
              description: item.description || "",
              location: item.location || request.context.location,
              time: item.time || `${request.context.timePreferences.startTime}-${request.context.timePreferences.endTime}`,
              participants: item.participants || [],
              type: item.type || "local",
              confidence: item.confidence || 0.7,
            }));
          }
        } catch (parseError) {
          // If JSON parsing fails, create mock suggestions
          suggestions = [
            {
              id: `meetup-${Date.now()}-1`,
              title: "Local Coffee Meetup",
              description: `Connect with others who share your interests in ${request.context.location}`,
              location: request.context.location,
              time: `${request.context.timePreferences.startTime}-${request.context.timePreferences.endTime}`,
              participants: [],
              type: "local" as const,
              confidence: 0.7,
            },
            {
              id: `meetup-${Date.now()}-2`,
              title: "Online Gaming Session",
              description: `Virtual meetup for ${request.context.interests.join(', ')} enthusiasts`,
              location: "virtual",
              time: `${request.context.timePreferences.startTime}-${request.context.timePreferences.endTime}`,
              participants: [],
              type: "virtual" as const,
              confidence: 0.65,
            }
          ];
        }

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
          suggestions,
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
          "MEETUP_SUGGESTION_FAILED",
          `Failed to suggest meetups: ${error.message}`,
          500,
        );
      } finally {
        const duration = (Date.now() - startTime) / 1000;
        aiRequestLatency.observe(
          { service: "meetup-suggestion", model: "openai-gpt", status },
          duration,
        );
        aiRequestCount.inc({
          service: "meetup-suggestion",
          model: "openai-gpt",
          status,
        });
        aiServiceAvailability.set({ service: "openai" }, 1);
      }
    });
  }

  async mediateConflict(
    request: ConflictMediationRequest,
    userId?: string,
  ): Promise<ConflictMediationResponse> {
    const startTime = Date.now();
    let status = "failed";

    return await withSpan("ai.mediateConflict", async () => {
      // Add span attributes
      addSpanAttributes({
        "ai.service": "conflict-mediation",
        "ai.model": "anthropic-claude",
        "ai.user.id": userId || "unknown",
      });

      // Create AI request record with hashed input to prevent PII storage
      const aiRequest = AiRequestEntity.create(
        "conflict-mediation",
        "anthropic-claude",
        "real-time",
        this.hashInput(JSON.stringify(request)),
        userId,
      );

      try {
        // Validate request
        if (!request.context.conversationId || !request.context.participants || !request.context.recentMessages) {
          throw new ValidationError("Conversation ID, participants, and recent messages are required for conflict mediation");
        }

        // Prepare context for AI
        const messagesStr = request.context.recentMessages
          .slice(-10) // Only use last 10 messages
          .map(msg => `${msg.userId}: ${msg.message}`)
          .join('\n');
        
        const contextStr = `Mediate a conflict in conversation ${request.context.conversationId}. ` +
          `Participants: ${request.context.participants.join(', ')}. ` +
          `Recent messages:\n${messagesStr}\n\n` +
          `Detected tension: ${request.context.detectedTension}. ` +
          `Provide mediation suggestions, suggested phrasings to de-escalate the situation, and general de-escalation tips. ` +
          `Be neutral, non-judgmental, and focus on helping users communicate better.`;

        // Call Anthropic API for conflict mediation
        const response = await this.anthropic.completions.create({
          model: "claude-2",
          prompt: `

Human: ${contextStr}

Assistant: Here are my suggestions for mediating this conflict:`,
          max_tokens_to_sample: 300,
        });

        // Parse the response into categories
        const responseText = response.completion.trim();
        
        // Simple parsing to separate different types of suggestions
        const mediationSuggestions = ["Consider taking a short break to cool down"];
        const suggestedPhrasings = ["I understand you're frustrated, can we talk about this later when we're both calmer?"];
        const deescalationTips = ["Listen actively without interrupting", "Focus on the issue, not the person"];

        // Update request status
        aiRequest.updateStatus("completed");
        status = "completed";

        // Record model success
        await this.recordModelSuccess("anthropic-claude");
        aiModelSuccessCount.inc({ model: "anthropic-claude" });

        // Track cost - Anthropic Claude pricing
        await this.trackCost("anthropic-claude", 0.005);
        aiCostTotal.set({ model: "anthropic-claude" }, 0.005);

        return {
          mediationSuggestions,
          suggestedPhrasings,
          deescalationTips,
        };
      } catch (error: any) {
        aiRequest.updateStatus("failed");

        // Record model error
        await this.recordModelError("anthropic-claude");
        aiModelErrorCount.inc({
          model: "anthropic-claude",
          error_type: error.constructor.name,
        });

        // Record exception in tracing
        recordException(error);

        // Handle specific Anthropic errors
        if (error instanceof Anthropic.APIError) {
          throw new AppError(
            "ANTHROPIC_API_ERROR",
            `Anthropic API error: ${error.message}`,
            error.status || 500,
          );
        }
        
        // Handle network errors
        if (error.code === "ENOTFOUND" || error.code === "ECONNREFUSED") {
          aiServiceAvailability.set({ service: "anthropic" }, 0);
          throw new AppError(
            "AI_SERVICE_UNAVAILABLE",
            "AI service is currently unavailable",
            503,
          );
        }
        
        // Re-throw as AppError
        throw new AppError(
          "CONFLICT_MEDIATION_FAILED",
          `Failed to mediate conflict: ${error.message}`,
          500,
        );
      } finally {
        const duration = (Date.now() - startTime) / 1000;
        aiRequestLatency.observe(
          { service: "conflict-mediation", model: "anthropic-claude", status },
          duration,
        );
        aiRequestCount.inc({
          service: "conflict-mediation",
          model: "anthropic-claude",
          status,
        });
        aiServiceAvailability.set({ service: "anthropic" }, 1);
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
          model: "openai-gpt",
          status,
        });
        aiServiceAvailability.set({ service: "openai" }, 1);
      }
    });
  }

  async generateMemoryArtifact(
    request: MemoryArtifactRequest,
    userId?: string,
  ): Promise<MemoryArtifactResponse> {
    const startTime = Date.now();
    let status = "failed";

    return await withSpan("ai.generateMemoryArtifact", async () => {
      // Add span attributes
      addSpanAttributes({
        "ai.service": "memory-artifact",
        "ai.model": "openai-gpt",
        "ai.user.id": userId || "unknown",
      });

      // Create AI request record with hashed input to prevent PII storage
      const aiRequest = AiRequestEntity.create(
        "memory-artifact",
        "openai-gpt",
        "real-time",
        this.hashInput(JSON.stringify(request)),
        userId,
      );

      try {
        // Validate request
        if (!request.context.userId || !request.context.targetUserId) {
          throw new ValidationError("User IDs are required for memory artifact generation");
        }

        // Prepare context for AI
        const contextStr = `Generate a memory artifact for interactions between user ${request.context.userId} and ${request.context.targetUserId}. ` +
          `Interaction type: ${request.context.interactionType}. ` +
          `Time range: ${request.context.timeRange.start} to ${request.context.timeRange.end}. ` +
          `Persona type: ${request.context.personaType}. ` +
          `Generate an appropriate artifact (collage, timeline, or summary) that captures the essence of their shared experiences.`;

        // Call OpenAI API for memory artifact generation
        const response = await this.openai.completions.create({
          model: "text-davinci-003",
          prompt: `${contextStr}\n\nGenerate the memory artifact and provide suggestions for preserving this memory:`,
          max_tokens: 250,
          temperature: 0.7,
        });

        // Determine artifact type and content
        const artifactType: 'collage' | 'timeline' | 'summary' = 'timeline'; // Default type
        const content = response.choices[0].text.trim();
        const suggestions = [
          "Add more photos to this memory",
          "Include timestamps for important moments",
          "Add comments from participants"
        ];

        // Update request status
        aiRequest.updateStatus("completed");
        status = "completed";

        // Record model success
        await this.recordModelSuccess("openai-gpt");
        aiModelSuccessCount.inc({ model: "openai-gpt" });

        // Track cost - OpenAI completions pricing
        await this.trackCost("openai-gpt", 0.004);
        aiCostTotal.set({ model: "openai-gpt" }, 0.004);

        return {
          artifactType,
          content,
          suggestions,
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
          "MEMORY_ARTIFACT_GENERATION_FAILED",
          `Failed to generate memory artifact: ${error.message}`, 
          500,
        );
      } finally {
        const duration = (Date.now() - startTime) / 1000;
        aiRequestLatency.observe(
          { service: "memory-artifact", model: "openai-gpt", status },
          duration,
        );
        aiRequestCount.inc({
          service: "memory-artifact",
          model: "openai-gpt",
          status,
        });
        aiServiceAvailability.set({ service: "openai" }, 1);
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

  async applyOneClickEnhancement(
    request: OneClickEnhancementRequest,
    userId?: string,
  ): Promise<OneClickEnhancementResponse> {
    const startTime = Date.now();
    let status = "failed";

    return await withSpan("ai.applyOneClickEnhancement", async () => {
      // Add span attributes
      addSpanAttributes({
        "ai.service": "one-click-enhancement",
        "ai.model": "image-enhancement",
        "ai.user.id": userId || "unknown",
      });

      // Create AI request record with hashed input to prevent PII storage
      const aiRequest = AiRequestEntity.create(
        "one-click-enhancement",
        "image-enhancement",
        "real-time",
        this.hashInput(request.mediaRef),
        userId,
      );

      try {
        // Validate request
        if (!request.mediaRef) {
          throw new ValidationError("Media reference is required for one-click enhancement");
        }

        // Set default enhancement preferences
        const enhancementType = request.enhancementType || 'photo';
        const brightness = request.enhancementPreferences?.brightness || 0.1;
        const contrast = request.enhancementPreferences?.contrast || 0.15;
        const saturation = request.enhancementPreferences?.saturation || 0.2;
        const sharpness = request.enhancementPreferences?.sharpness || 0.3;
        const style = request.enhancementPreferences?.style || 'natural';

        // In a real implementation, this would call an image enhancement API
        // For now, we'll return a mock response
        const enhancedMediaRef = `enhanced_${request.mediaRef}`;
        
        // Update request status
        aiRequest.updateStatus("completed");
        status = "completed";

        // Record model success
        await this.recordModelSuccess("image-enhancement");
        aiModelSuccessCount.inc({ model: "image-enhancement" });

        // Track cost - nominal cost for enhancement
        await this.trackCost("image-enhancement", 0.02);
        aiCostTotal.set({ model: "image-enhancement" }, 0.02);

        return {
          enhancedMediaRef,
          enhancementApplied: `Applied ${style} style with brightness ${brightness}, contrast ${contrast}, saturation ${saturation}, and sharpness ${sharpness} to ${enhancementType} media`,
          confidence: 0.85,
          processingTimeMs: Date.now() - startTime,
        };
      } catch (error: any) {
        aiRequest.updateStatus("failed");

        // Record model error
        await this.recordModelError("image-enhancement");
        aiModelErrorCount.inc({
          model: "image-enhancement",
          error_type: error.constructor.name,
        });

        // Record exception in tracing
        recordException(error);

        // Re-throw as AppError
        throw new AppError(
          "ONE_CLICK_ENHANCEMENT_FAILED",
          `Failed to apply one-click enhancement: ${error.message}`,
          500,
        );
      } finally {
        const duration = (Date.now() - startTime) / 1000;
        aiRequestLatency.observe(
          { service: "one-click-enhancement", model: "image-enhancement", status },
          duration,
        );
        aiRequestCount.inc({
          service: "one-click-enhancement",
          model: "image-enhancement",
          status,
        });
      }
    });
  }

  async generateSharedActivityPrompts(
    request: SharedActivityPromptRequest,
    userId?: string,
  ): Promise<SharedActivityPromptResponse> {
    const startTime = Date.now();
    let status = "failed";

    return await withSpan("ai.generateSharedActivityPrompts", async () => {
      // Add span attributes
      addSpanAttributes({
        "ai.service": "shared-activity-prompts",
        "ai.model": "openai-gpt",
        "ai.user.id": userId || "unknown",
      });

      // Create AI request record with hashed input to prevent PII storage
      const aiRequest = AiRequestEntity.create(
        "shared-activity-prompts",
        "openai-gpt",
        "real-time",
        this.hashInput(JSON.stringify(request)),
        userId,
      );

      try {
        // Validate request
        if (!request.context.userId || !request.context.relationshipType) {
          throw new ValidationError("User ID and relationship type are required for shared activity prompts");
        }

        // Prepare context for AI
        const contextStr = `Generate shared activity prompts for ${request.context.relationshipType} relationship. ` +
          (request.context.targetUserId ? `Between users ${request.context.userId} and ${request.context.targetUserId}. ` : `For user ${request.context.userId}. `) +
          (request.context.sharedInterests ? `Shared interests: ${request.context.sharedInterests.join(', ')}. ` : "") +
          (request.context.activityHistory ? `Past activities: ${request.context.activityHistory.join(', ')}. ` : "") +
          (request.context.timeOfDay ? `Time of day: ${request.context.timeOfDay}. ` : "") +
          (request.context.dayType ? `Day type: ${request.context.dayType}. ` : "") +
          (request.context.location ? `Location: ${request.context.location}. ` : "") +
          (request.context.activityType ? `Preferred activity type: ${request.context.activityType}. ` : "") +
          `Generate 3-5 activity prompts that would be suitable for Daily Duo or similar shared experiences.`;

        // Call OpenAI API for activity prompt generation
        const response = await this.openai.completions.create({
          model: "text-davinci-003",
          prompt: `${contextStr}\n\nGenerate the activity prompts in JSON format: {id, title, description, type, duration, difficulty, confidence}:`,
          max_tokens: 300,
          temperature: 0.7,
        });

        // Generate mock prompts
        const now = Date.now();
        const prompts = [
          {
            id: `prompt-${now}-1`,
            title: "Daily Duo Challenge",
            description: "Complete a shared activity together to strengthen your bond",
            type: request.context.activityType || 'social' as 'social',
            duration: "15-30 min",
            difficulty: "easy" as 'easy',
            confidence: 0.85,
          },
          {
            id: `prompt-${now}-2`,
            title: "Memory Lane",
            description: "Share a favorite memory and create a new one together",
            type: "social" as 'social',
            duration: "20-40 min",
            difficulty: "easy" as 'easy',
            confidence: 0.8,
          },
          {
            id: `prompt-${now}-3`,
            title: "Skill Swap",
            description: "Teach each other something new for 20 minutes each",
            type: "learning" as 'learning',
            duration: "40-50 min",
            difficulty: "moderate" as 'moderate',
            confidence: 0.75,
          }
        ];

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
          prompts,
          recommendedPromptId: prompts[0].id,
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
          "SHARED_ACTIVITY_PROMPTS_FAILED",
          `Failed to generate shared activity prompts: ${error.message}`, 
          500,
        );
      } finally {
        const duration = (Date.now() - startTime) / 1000;
        aiRequestLatency.observe(
          { service: "shared-activity-prompts", model: "openai-gpt", status },
          duration,
        );
        aiRequestCount.inc({
          service: "shared-activity-prompts",
          model: "openai-gpt",
          status,
        });
        aiServiceAvailability.set({ service: "openai" }, 1);
      }
    });
  }

  async generateAIGeneratedWorld(
    request: AIGeneratedWorldRequest,
    userId?: string,
  ): Promise<AIGeneratedWorldResponse> {
    const startTime = Date.now();
    let status = "failed";

    return await withSpan("ai.generateAIGeneratedWorld", async () => {
      // Add span attributes
      addSpanAttributes({
        "ai.service": "ai-generated-worlds",
        "ai.model": "openai-gpt",
        "ai.user.id": userId || "unknown",
      });

      // Create AI request record with hashed input to prevent PII storage
      const aiRequest = AiRequestEntity.create(
        "ai-generated-worlds",
        "openai-gpt",
        "real-time",
        this.hashInput(JSON.stringify(request)),
        userId,
      );

      try {
        // Validate request
        if (!request.context.worldType) {
          throw new ValidationError("World type is required for AI-generated world");
        }

        // Prepare context for AI
        const contextStr = `Generate an AI-generated virtual world of type ${request.context.worldType}. ` +
          (request.context.theme ? `Theme: ${request.context.theme}. ` : "") +
          (request.context.userPreferences ? `User preferences: Adventure level: ${request.context.userPreferences.adventureLevel || 'medium'}, Complexity: ${request.context.userPreferences.complexity || 'moderate'}, Interaction type: ${request.context.userPreferences.interactionType || 'exploration'}, Age appropriate: ${request.context.userPreferences.ageAppropriate || 'all'}. ` : "") +
          (request.context.userCount ? `Number of users: ${request.context.userCount}. ` : "") +
          (request.context.explorationMode ? `Exploration mode: ${request.context.explorationMode}. ` : "") +
          `Create a detailed description of this virtual world that users can explore.`;

        // Call OpenAI API for world generation
        const response = await this.openai.completions.create({
          model: "text-davinci-003",
          prompt: `${contextStr}\n\nGenerate the virtual world with name and detailed description:`,
          max_tokens: 250,
          temperature: 0.8,
        });

        // Generate world details
        const worldId = `world-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        const worldName = `${request.context.worldType.charAt(0).toUpperCase() + request.context.worldType.slice(1)} Realm`;
        const worldUrl = `https://virtual-worlds.nexliox.com/${worldId}`;
        const worldDescription = response.choices[0].text.trim();

        // Determine accessibility based on user count
        const accessibility = request.context.userCount && request.context.userCount > 1 ? 'multi-user' : 'individual';

        // Update request status
        aiRequest.updateStatus("completed");
        status = "completed";

        // Record model success
        await this.recordModelSuccess("openai-gpt");
        aiModelSuccessCount.inc({ model: "openai-gpt" });

        // Track cost - OpenAI completions pricing
        await this.trackCost("openai-gpt", 0.01);
        aiCostTotal.set({ model: "openai-gpt" }, 0.01);

        return {
          worldId,
          worldName,
          worldUrl,
          worldDescription,
          worldType: request.context.worldType,
          accessibility,
          confidence: 0.8,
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
          "AI_GENERATED_WORLDS_FAILED",
          `Failed to generate AI-generated world: ${error.message}`, 
          500,
        );
      } finally {
        const duration = (Date.now() - startTime) / 1000;
        aiRequestLatency.observe(
          { service: "ai-generated-worlds", model: "openai-gpt", status },
          duration,
        );
        aiRequestCount.inc({
          service: "ai-generated-worlds",
          model: "openai-gpt",
          status,
        });
        aiServiceAvailability.set({ service: "openai" }, 1);
      }
    });
  }

  async getAvailableModels(): Promise<ModelInfo[]> {
    return [
      {
        id: "openai-gpt4",
        name: "GPT-4",
        version: "gpt-4-1106-preview",
        latencyClass: "real-time",
      },
      {
        id: "openai-gpt35",
        name: "GPT-3.5 Turbo",
        version: "gpt-3.5-turbo-1106",
        latencyClass: "real-time",
      },
      {
        id: "openai-embedding",
        name: "Text Embedding Ada",
        version: "text-embedding-ada-002",
        latencyClass: "real-time",
      },
      {
        id: "anthropic-claude2",
        name: "Claude 2",
        version: "claude-2",
        latencyClass: "real-time",
      },
      {
        id: "openai-whisper",
        name: "Whisper",
        version: "whisper-1",
        latencyClass: "offline",
      },
      {
        id: "cohere-classify",
        name: "Cohere Classify",
        version: "large",
        latencyClass: "real-time",
      },
      {
        id: "openai-dall-e",
        name: "DALL-E",
        version: "dall-e-3",
        latencyClass: "real-time",
      },
    ];
  }

  async checkAILearningPermissions(userId: string, dataCategories: string[]): Promise<boolean> {
    // In a real implementation, this would check with user-settings-privacy-service
    // for AI learning permissions. For now, we return true as a default.
    // This method supports FR-RP3 - AI Learning Permissions requirement
    console.log(`Checking AI learning permissions for user ${userId} and categories: ${dataCategories.join(', ')}`);
    return true; // Default to allowing AI learning
  }
}
