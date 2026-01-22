import { EmbeddingCacheEntity } from "../../domain/models/EmbeddingCache";
import { PineconeClient } from "pinecone-client";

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
  aiServiceAvailability,
} from "../../infrastructure/observability/metrics";
import {
  withSpan,
  addSpanAttributes,
  recordException,
} from "../../infrastructure/observability/tracing";
import AsyncQueueProcessor from "../../infrastructure/async/AsyncQueueProcessor";
import CircuitBreakerManager from "../../infrastructure/resilience/CircuitBreakerManager";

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

export class EmbeddingService {
  private cache: Map<string, EmbeddingCacheEntity> = new Map();
  private pinecone: PineconeClient<any> | null = null;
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
    
    // Initialize Pinecone client if provided
    if (config.pineconeApiKey && config.pineconeEnvironment && config.pineconeIndex) {
      // this.pinecone = new PineconeClient({ ... });
    }
  }

  cacheEmbedding(
    inputHash: string,
    vectorRef: string,
    ttlHours: number = 168,
  ): EmbeddingCacheEntity {
    const cacheEntry = EmbeddingCacheEntity.create(
      inputHash,
      vectorRef,
      ttlHours,
    );
    this.cache.set(inputHash, cacheEntry);
    return cacheEntry;
  }

  getCachedEmbedding(inputHash: string): EmbeddingCacheEntity | null {
    const cacheEntry = this.cache.get(inputHash);
    if (cacheEntry && !cacheEntry.isExpired()) {
      return cacheEntry;
    }
    // Remove expired entry
    if (cacheEntry) {
      this.cache.delete(inputHash);
    }
    return null;
  }

  removeExpiredEntries(): number {
    let count = 0;
    for (const [key, entry] of this.cache.entries()) {
      if (entry.isExpired()) {
        this.cache.delete(key);
        count++;
      }
    }
    return count;
  }

  async storeVector(
    vectorRef: string,
    vector: number[],
    metadata: any = {},
  ): Promise<void> {
    if (this.pinecone) {
      // In a real implementation, we would store the vector in Pinecone
      // await this.pinecone.upsert({
      //   vectors: [{ id: vectorRef, values: vector, metadata }]
      // });
    }
  }

  async queryVectors(queryVector: number[], topK: number = 10): Promise<any[]> {
    if (this.pinecone) {
      // In a real implementation, we would query vectors from Pinecone
      // const response = await this.pinecone.query({
      //   vector: queryVector,
      //   topK,
      //   includeMetadata: true
      // });
      // return response.matches;
      return [];
    }
    return [];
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

  async generateEmbedding(request: EmbeddingRequest, userId?: string): Promise<EmbeddingResponse> {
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

  async generateBatchEmbeddings(request: BatchEmbeddingRequest, userId?: string): Promise<BatchEmbeddingResponse> {
    const startTime = Date.now();
    let status = "failed";

    return await withSpan("ai.generateBatchEmbeddings", async () => {
      // Add span attributes
      addSpanAttributes({
        "ai.service": "embedding",
        "ai.model": "openai-embedding",
        "ai.user.id": userId || "unknown",
      });

      try {
        // Validate request
        if (!request.texts || !Array.isArray(request.texts) || request.texts.length === 0) {
          throw new ValidationError(
            "Texts array is required for batch embedding generation",
          );
        }

        // Process each text in the batch
        const results = [];
        for (const text of request.texts) {
          const singleRequest: EmbeddingRequest = { text };
          const result = await this.generateEmbedding(singleRequest, userId);
          results.push(result);
        }

        status = "completed";

        return {
          vectors: results,
        };
      } catch (error: any) {
        // Record exception in tracing
        recordException(error);

        // Re-throw as AppError
        if (error instanceof AppError) {
          throw error;
        }
        throw new AppError(
          "BATCH_EMBEDDING_FAILED",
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
        "ai.model": "openai-chat",
        "ai.user.id": userId || "unknown",
      });

      try {
        // Validate request
        if (!request.candidates || !Array.isArray(request.candidates)) {
          throw new ValidationError(
            "Candidates array is required for ranking",
          );
        }

        // Create a prompt for ranking
        const prompt = `Rank the following candidates based on the context provided:

Context: ${JSON.stringify(request.context)}

Candidates: ${JSON.stringify(request.candidates)}

Return only the ranked list as a JSON array of indices.`;

        // Use OpenAI to generate the ranking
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
        );

        const content = response.choices[0].message.content;
        if (!content) {
          throw new AppError(
            "RANKING_FAILED",
            "No response from ranking model",
            500,
          );
        }

        let rankedIndices: number[];
        try {
          rankedIndices = JSON.parse(content).ranked_indices || [];
        } catch (parseError) {
          // If parsing fails, return original candidates in order
          rankedIndices = request.candidates.map((_, index) => index);
        }

        // Apply the ranking to the original candidates
        const rankedList = rankedIndices
          .map(index => request.candidates[index])
          .filter(item => item !== undefined);

        status = "completed";

        return {
          rankedList,
        };
      } catch (error: any) {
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
          "RANKING_FAILED",
          `Failed to rank candidates: ${error.message}`,
          500,
        );
      } finally {
        const duration = (Date.now() - startTime) / 1000;
        aiRequestLatency.observe(
          { service: "ranking", model: "openai-chat", status },
          duration,
        );
        aiRequestCount.inc({
          service: "ranking",
          model: "openai-chat",
          status,
        });
        aiServiceAvailability.set({ service: "openai" }, 1);
      }
    });
  }

  async summarize(request: SummarizeRequest, userId?: string): Promise<SummarizeResponse> {
    const startTime = Date.now();
    let status = "failed";

    return await withSpan("ai.summarize", async () => {
      // Add span attributes
      addSpanAttributes({
        "ai.service": "summarization",
        "ai.model": "openai-chat",
        "ai.user.id": userId || "unknown",
      });

      try {
        // Validate request
        if (!request.text) {
          throw new ValidationError(
            "Text is required for summarization",
          );
        }

        // Create a prompt for summarization
        const prompt = `Summarize the following text:\n\n${request.text}`;

        // Use OpenAI to generate the summary
        const circuitBreakerManager = CircuitBreakerManager.getInstance();
        const response = await circuitBreakerManager.executeWithBreaker(
          "openai-chat",
          () => this.openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [{ role: "user", content: prompt }],
          }),
          {
            failureThreshold: 3,
            timeout: 30000, // 30 seconds
            halfOpenAttempts: 2
          }
        );

        const content = response.choices[0].message.content;
        if (!content) {
          throw new AppError(
            "SUMMARIZATION_FAILED",
            "No summary generated",
            500,
          );
        }

        status = "completed";

        return {
          summary: content,
        };
      } catch (error: any) {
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
          "SUMMARIZATION_FAILED",
          `Failed to summarize text: ${error.message}`,
          500,
        );
      } finally {
        const duration = (Date.now() - startTime) / 1000;
        aiRequestLatency.observe(
          { service: "summarization", model: "openai-chat", status },
          duration,
        );
        aiRequestCount.inc({
          service: "summarization",
          model: "openai-chat", status,
        });
        aiServiceAvailability.set({ service: "openai" }, 1);
      }
    });
  }

  async chatbotQuery(request: ChatbotRequest, userId?: string): Promise<ChatbotResponse> {
    const startTime = Date.now();
    let status = "failed";

    return await withSpan("ai.chatbotQuery", async () => {
      // Add span attributes
      addSpanAttributes({
        "ai.service": "chatbot",
        "ai.model": "openai-chat",
        "ai.user.id": userId || "unknown",
      });

      try {
        // Validate request
        if (!request.query) {
          throw new ValidationError(
            "Query is required for chatbot",
          );
        }

        // Create messages for the chatbot
        const messages: Array<OpenAI.Chat.ChatCompletionMessageParam> = [
          { role: "system", content: "You are a helpful assistant." },
          { role: "user", content: request.query }
        ];

        // Add context if provided
        if (request.context) {
          messages.push({
            role: "system",
            content: `Context: ${JSON.stringify(request.context)}`
          });
        }

        // Use OpenAI to generate the response
        const circuitBreakerManager = CircuitBreakerManager.getInstance();
        const response = await circuitBreakerManager.executeWithBreaker(
          "openai-chat",
          () => this.openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: messages,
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
            "CHATBOT_FAILED",
            "No response from chatbot",
            500,
          );
        }

        status = "completed";

        return {
          response: content,
        };
      } catch (error: any) {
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
          "CHATBOT_FAILED",
          `Failed to process chatbot query: ${error.message}`,
          500,
        );
      } finally {
        const duration = (Date.now() - startTime) / 1000;
        aiRequestLatency.observe(
          { service: "chatbot", model: "openai-chat", status },
          duration,
        );
        aiRequestCount.inc({
          service: "chatbot",
          model: "openai-chat", status,
        });
        aiServiceAvailability.set({ service: "openai" }, 1);
      }
    });
  }

  async classifyText(request: ClassifyRequest, userId?: string): Promise<ClassifyResponse> {
    const startTime = Date.now();
    let status = "failed";

    return await withSpan("ai.classifyText", async () => {
      // Add span attributes
      addSpanAttributes({
        "ai.service": "classification",
        "ai.model": "cohere-classify",
        "ai.user.id": userId || "unknown",
      });

      try {
        // Validate request
        if (!request.text) {
          throw new ValidationError(
            "Text is required for classification",
          );
        }

        // If examples are provided, use them for classification
        if (request.examples && request.examples.length > 0) {
          // Use Cohere for classification with examples
          const response = await this.cohere.classify({
            inputs: [request.text],
            examples: request.examples,
          });

          if (response.classifications && response.classifications.length > 0) {
            const classification = response.classifications[0];
            status = "completed";
            
            return {
              classification: classification.prediction || "neutral",
              confidence: classification.confidence || 0,
            };
          }
        } else {
          // Use OpenAI for general classification
          const prompt = `Classify the following text into one of these categories: positive, negative, neutral. Text: ${request.text}`;
          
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
          );

          const content = response.choices[0].message.content;
          if (!content) {
            throw new AppError(
              "CLASSIFICATION_FAILED",
              "No classification result",
              500,
            );
          }

          let result: { classification: string; confidence: number };
          try {
            result = JSON.parse(content);
          } catch (parseError) {
            // If parsing fails, return a default classification
            result = { classification: "neutral", confidence: 0.5 };
          }

          status = "completed";
          
          return {
            classification: result.classification,
            confidence: result.confidence,
          };
        }

        throw new AppError(
          "CLASSIFICATION_FAILED",
          "Could not classify text",
          500,
        );
      } catch (error: any) {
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
          model: "cohere-classify", status,
        });
        aiServiceAvailability.set({ service: "openai" }, 1);
      }
    });
  }

  async suggestMeetups(request: MeetupSuggestionRequest, userId?: string): Promise<MeetupSuggestionResponse> {
    const startTime = Date.now();
    let status = "failed";

    return await withSpan("ai.suggestMeetups", async () => {
      // Add span attributes
      addSpanAttributes({
        "ai.service": "meetup-suggestion",
        "ai.model": "openai-chat",
        "ai.user.id": userId || "unknown",
      });

      try {
        // Validate request
        if (!request.context || !request.context.userId || !request.context.location || !request.context.interests) {
          throw new ValidationError(
            "User ID, location, and interests are required for meetup suggestions",
          );
        }

        // Create a prompt for meetup suggestions
        const prompt = `Suggest meetups for user ${request.context.userId} based on interests: ${request.context.interests.join(", ")}, location: ${request.context.location}, and time preferences: ${JSON.stringify(request.context.timePreferences)}. Consider persona type: ${request.context.personaType}. Return results as a JSON array with id, title, description, location, time, participants, type (local/virtual/hybrid), and confidence.`;

        // Use OpenAI to generate meetup suggestions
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
        );

        const content = response.choices[0].message.content;
        if (!content) {
          throw new AppError(
            "MEETUP_SUGGESTION_FAILED",
            "No meetup suggestions generated",
            500,
          );
        }

        let suggestions: Array<{
          id: string;
          title: string;
          description: string;
          location: string;
          time: string;
          participants: string[];
          type: 'local' | 'virtual' | 'hybrid';
          confidence: number;
        }>;
        try {
          const result = JSON.parse(content);
          suggestions = result.suggestions || [];
        } catch (parseError) {
          // If parsing fails, return empty array
          suggestions = [];
        }

        status = "completed";

        return {
          suggestions,
        };
      } catch (error: any) {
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
          "MEETUP_SUGGESTION_FAILED",
          `Failed to suggest meetups: ${error.message}`,
          500,
        );
      } finally {
        const duration = (Date.now() - startTime) / 1000;
        aiRequestLatency.observe(
          { service: "meetup-suggestion", model: "openai-chat", status },
          duration,
        );
        aiRequestCount.inc({
          service: "meetup-suggestion", model: "openai-chat", status,
        });
        aiServiceAvailability.set({ service: "openai" }, 1);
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
        );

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

        return {
          mediationSuggestions: result.mediationSuggestions,
          suggestedPhrasings: result.suggestedPhrasings,
          deescalationTips: result.deescalationTips,
        };
      } catch (error: any) {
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
        );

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

        return {
          artifactType: result.artifactType,
          content: result.content,
          suggestions: result.suggestions,
        };
      } catch (error: any) {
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
        const prompt = `Generate shared activity prompts for user ${request.context.userId}. Target user: ${request.context.targetUserId || 'any'}. Shared interests: ${request.context.sharedInterests?.join(", ") || 'none'}. Activity history: ${request.context.activityHistory?.join(", ") || 'none'}. Time of day: ${request.context.timeOfDay || 'any'}. Day type: ${request.context.dayType || 'any'}. Location: ${request.context.location || 'any'}. Activity type: ${request.context.activityType || 'any'}. Return results as a JSON object with prompts array (with id, title, description, type, duration, difficulty, confidence) and recommendedPromptId.`;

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
        );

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

        return {
          prompts: result.prompts,
          recommendedPromptId: result.recommendedPromptId,
        };
      } catch (error: any) {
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
        );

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
