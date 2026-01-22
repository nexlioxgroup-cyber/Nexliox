import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import AiServiceOrchestrator from "../../application/services/AiServiceOrchestrator";
import { ModelService } from "../../application/services/ModelService";
import { FeatureFlagService } from "../../application/services/FeatureFlagService";
import { ModelCostRepository } from "../../domain/repositories/ModelCostRepository";
import { ModelVersionRepository } from "../../domain/repositories/ModelVersionRepository";
import { EmbeddingCacheRepository } from "../../domain/repositories/EmbeddingCacheRepository";
import { AppError, ValidationError } from "../../error-handler";

interface ModerateRequestBody {
  content: string;
}

interface BatchModerateRequestBody {
  contents: string[];
}

interface EmbeddingRequestBody {
  text: string;
}

interface BatchEmbeddingRequestBody {
  texts: string[];
}

interface RankRequestBody {
  candidates: any[];
  context: any;
}

interface CaptionRequestBody {
  mediaRef: string;
}

interface SummarizeRequestBody {
  text: string;
}

interface ChatbotRequestBody {
  query: string;
  context: any;
}

interface ClassifyRequestBody {
  text: string;
  examples?: Array<{ text: string; label: string }>;
}

interface ToxicityRequestBody {
  text: string;
  maxToxicityScore?: number;
}

interface CinematicAnimationRequestBody {
  imageRef: string;
  stylePreferences?: {
    duration?: number;
    cinematicStyle?: 'dramatic' | 'romantic' | 'action' | 'documentary' | 'artistic';
    motionType?: 'pan' | 'zoom' | 'tilt' | 'ken-burns';
    colorGrade?: 'warm' | 'cool' | 'vintage' | 'high-contrast';
  };
}

interface OneClickEnhancementRequestBody {
  mediaRef: string;
  enhancementType?: 'photo' | 'video' | 'audio';
  enhancementPreferences?: {
    brightness?: number;
    contrast?: number;
    saturation?: number;
    sharpness?: number;
    style?: 'natural' | 'vibrant' | 'dramatic' | 'soft' | 'monochrome';
  };
}

interface SharedActivityPromptRequestBody {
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

interface AIGeneratedWorldRequestBody {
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

// Interfaces for methods that exist in AiService but were not exposed
interface AICameraEnhancementRequestBody {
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

interface AICaptionRequestBody {
  context: {
    mediaRef: string;
    mediaType: 'image' | 'video' | 'audio';
    targetLanguage?: string;
    personaType: 'public' | 'close-circle' | 'anonymous';
  };
}

interface ConversationStarterRequestBody {
  context: {
    userId: string;
    targetUserId?: string;
    conversationHistory?: string[];
    mood?: string;
    interests?: string[];
  };
}

interface MeetupSuggestionRequestBody {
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

interface ConflictMediationRequestBody {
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

interface MemoryArtifactRequestBody {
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

export class AiController {
  private aiService: AiServiceOrchestrator;

  constructor(
    modelService: ModelService,
    featureFlagService: FeatureFlagService,
    modelCostRepository: ModelCostRepository,
    modelVersionRepository: ModelVersionRepository,
    embeddingCacheRepository: EmbeddingCacheRepository,
    // Optional AI clients for testing
    aiService?: AiServiceOrchestrator
  ) {
    this.aiService = aiService || new AiServiceOrchestrator(
      modelService,
      featureFlagService,
      modelCostRepository,
      modelVersionRepository,
      embeddingCacheRepository,
    );
  }

  async registerRoutes(server: FastifyInstance): Promise<void> {
    server.post("/ai/moderate", this.moderate.bind(this));
    server.post("/ai/moderate/batch", this.moderateBatch.bind(this));
    server.post("/ai/embeddings", this.generateEmbedding.bind(this));
    server.post(
      "/ai/embeddings/batch",
      this.generateBatchEmbeddings.bind(this),
    );
    server.post("/ai/rank", this.rank.bind(this));
    server.post("/ai/caption", this.generateCaption.bind(this));
    server.post("/ai/summarize", this.summarize.bind(this));
    server.post("/ai/chatbot/query", this.chatbotQuery.bind(this));
    server.post("/ai/classify", this.classify.bind(this));
    server.get("/ai/models", this.getAvailableModels.bind(this));
    
    // New endpoints for AI Gateway functional requirements
    server.post("/ai/toxicity", this.measureToxicity.bind(this));
    server.post("/ai/rewrite-suggestions", this.suggestRewrites.bind(this));
    server.post("/ai/cinematic-animation", this.createCinematicAnimation.bind(this));
    server.post("/ai/one-click-enhancement", this.applyOneClickEnhancement.bind(this));
    server.post("/ai/shared-activity-prompts", this.generateSharedActivityPrompts.bind(this));
    server.post("/ai/ai-generated-worlds", this.generateAIGeneratedWorld.bind(this));
    
    // Endpoints for methods that exist in AiService but were not exposed
    server.post("/ai/camera-enhancement", this.enhanceCameraWithAI.bind(this));
    server.post("/ai/caption-suggestions", this.generateCaptionWithAI.bind(this));
    server.post("/ai/conversation-starters", this.suggestConversationStarters.bind(this));
    server.post("/ai/meetup-suggestions", this.suggestMeetups.bind(this));
    server.post("/ai/memory-artifacts", this.generateMemoryArtifact.bind(this));
    server.post("/ai/conflict-mediation", this.mediateConflict.bind(this));
    
    // Endpoint for AI learning permissions (FR-RP3)
    server.post("/ai/learning-permissions", this.checkAILearningPermissions.bind(this));
  }

  async moderate(
    request: FastifyRequest<{ Body: ModerateRequestBody }>,
    reply: FastifyReply,
  ) {
    try {
      // Validate request
      if (!request.body || !request.body.content) {
        throw new ValidationError("Content is required for moderation");
      }

      // Extract userId from request headers or authentication context
      const userId = (request.headers["x-user-id"] as string) || undefined;
      const result = await this.aiService.moderate(request.body, userId);
      reply.send(result);
    } catch (error: any) {
      if (error instanceof AppError) {
        reply.status(error.statusCode).send({
          success: false,
          error: {
            code: error.code,
            message: error.message,
            details: error.details,
          },
          statusCode: error.statusCode,
        });
      } else {
        reply.status(500).send({
          success: false,
          error: {
            code: "INTERNAL_ERROR",
            message: "Failed to moderate content",
            details:
              process.env.NODE_ENV === "development"
                ? error.message
                : undefined,
          },
          statusCode: 500,
        });
      }
    }
  }

  async moderateBatch(
    request: FastifyRequest<{ Body: BatchModerateRequestBody }>,
    reply: FastifyReply,
  ) {
    try {
      // Validate request
      if (
        !request.body ||
        !request.body.contents ||
        !Array.isArray(request.body.contents)
      ) {
        throw new ValidationError(
          "Contents array is required for batch moderation",
        );
      }

      // Extract userId from request headers or authentication context
      const userId = (request.headers["x-user-id"] as string) || undefined;
      const result = await this.aiService.moderateBatch(request.body, userId);
      reply.send(result);
    } catch (error: any) {
      if (error instanceof AppError) {
        reply.status(error.statusCode).send({
          success: false,
          error: {
            code: error.code,
            message: error.message,
            details: error.details,
          },
          statusCode: error.statusCode,
        });
      } else {
        reply.status(500).send({
          success: false,
          error: {
            code: "INTERNAL_ERROR",
            message: "Failed to moderate batch content",
            details:
              process.env.NODE_ENV === "development"
                ? error.message
                : undefined,
          },
          statusCode: 500,
        });
      }
    }
  }

  async generateEmbedding(
    request: FastifyRequest<{ Body: EmbeddingRequestBody }>,
    reply: FastifyReply,
  ) {
    try {
      // Validate request
      if (!request.body || !request.body.text) {
        throw new ValidationError("Text is required for embedding generation");
      }

      // Extract userId from request headers or authentication context
      const userId = (request.headers["x-user-id"] as string) || undefined;
      const result = await this.aiService.generateEmbedding(
        request.body,
        userId,
      );
      reply.send(result);
    } catch (error: any) {
      if (error instanceof AppError) {
        reply.status(error.statusCode).send({
          success: false,
          error: {
            code: error.code,
            message: error.message,
            details: error.details,
          },
          statusCode: error.statusCode,
        });
      } else {
        reply.status(500).send({
          success: false,
          error: {
            code: "INTERNAL_ERROR",
            message: "Failed to generate embedding",
            details:
              process.env.NODE_ENV === "development"
                ? error.message
                : undefined,
          },
          statusCode: 500,
        });
      }
    }
  }

  async generateBatchEmbeddings(
    request: FastifyRequest<{ Body: BatchEmbeddingRequestBody }>,
    reply: FastifyReply,
  ) {
    try {
      // Validate request
      if (
        !request.body ||
        !request.body.texts ||
        !Array.isArray(request.body.texts)
      ) {
        throw new ValidationError(
          "Texts array is required for batch embedding generation",
        );
      }

      // Extract userId from request headers or authentication context
      const userId = (request.headers["x-user-id"] as string) || undefined;
      const result = await this.aiService.generateBatchEmbeddings(
        request.body,
        userId,
      );
      reply.send(result);
    } catch (error: any) {
      if (error instanceof AppError) {
        reply.status(error.statusCode).send({
          success: false,
          error: {
            code: error.code,
            message: error.message,
            details: error.details,
          },
          statusCode: error.statusCode,
        });
      } else {
        reply.status(500).send({
          success: false,
          error: {
            code: "INTERNAL_ERROR",
            message: "Failed to generate batch embeddings",
            details:
              process.env.NODE_ENV === "development"
                ? error.message
                : undefined,
          },
          statusCode: 500,
        });
      }
    }
  }

  async rank(
    request: FastifyRequest<{ Body: RankRequestBody }>,
    reply: FastifyReply,
  ) {
    try {
      // Validate request
      if (!request.body || !request.body.candidates) {
        throw new ValidationError("Candidates are required for ranking");
      }

      // Extract userId from request headers or authentication context
      const userId = (request.headers["x-user-id"] as string) || undefined;
      const result = await this.aiService.rank(request.body, userId);
      reply.send(result);
    } catch (error: any) {
      if (error instanceof AppError) {
        reply.status(error.statusCode).send({
          success: false,
          error: {
            code: error.code,
            message: error.message,
            details: error.details,
          },
          statusCode: error.statusCode,
        });
      } else {
        reply.status(500).send({
          success: false,
          error: {
            code: "INTERNAL_ERROR",
            message: "Failed to rank candidates",
            details:
              process.env.NODE_ENV === "development"
                ? error.message
                : undefined,
          },
          statusCode: 500,
        });
      }
    }
  }

  async generateCaption(
    request: FastifyRequest<{ Body: CaptionRequestBody }>,
    reply: FastifyReply,
  ) {
    try {
      // Validate request
      if (!request.body || !request.body.mediaRef) {
        throw new ValidationError(
          "Media reference is required for caption generation",
        );
      }

      // Extract userId from request headers or authentication context
      const userId = (request.headers["x-user-id"] as string) || undefined;
      const result = await this.aiService.generateCaption(request.body, userId);
      reply.send(result);
    } catch (error: any) {
      if (error instanceof AppError) {
        reply.status(error.statusCode).send({
          success: false,
          error: {
            code: error.code,
            message: error.message,
            details: error.details,
          },
          statusCode: error.statusCode,
        });
      } else {
        reply.status(500).send({
          success: false,
          error: {
            code: "INTERNAL_ERROR",
            message: "Failed to generate caption",
            details:
              process.env.NODE_ENV === "development"
                ? error.message
                : undefined,
          },
          statusCode: 500,
        });
      }
    }
  }

  async summarize(
    request: FastifyRequest<{ Body: SummarizeRequestBody }>,
    reply: FastifyReply,
  ) {
    try {
      // Validate request
      if (!request.body || !request.body.text) {
        throw new ValidationError("Text is required for summarization");
      }

      // Extract userId from request headers or authentication context
      const userId = (request.headers["x-user-id"] as string) || undefined;
      const result = await this.aiService.summarize(request.body, userId);
      reply.send(result);
    } catch (error: any) {
      if (error instanceof AppError) {
        reply.status(error.statusCode).send({
          success: false,
          error: {
            code: error.code,
            message: error.message,
            details: error.details,
          },
          statusCode: error.statusCode,
        });
      } else {
        reply.status(500).send({
          success: false,
          error: {
            code: "INTERNAL_ERROR",
            message: "Failed to summarize text",
            details:
              process.env.NODE_ENV === "development"
                ? error.message
                : undefined,
          },
          statusCode: 500,
        });
      }
    }
  }

  async chatbotQuery(
    request: FastifyRequest<{ Body: ChatbotRequestBody }>,
    reply: FastifyReply,
  ) {
    try {
      // Validate request
      if (!request.body || !request.body.query) {
        throw new ValidationError("Query is required for chatbot");
      }

      // Extract userId from request headers or authentication context
      const userId = (request.headers["x-user-id"] as string) || undefined;
      const result = await this.aiService.chatbotQuery(request.body, userId);
      reply.send(result);
    } catch (error: any) {
      if (error instanceof AppError) {
        reply.status(error.statusCode).send({
          success: false,
          error: {
            code: error.code,
            message: error.message,
            details: error.details,
          },
          statusCode: error.statusCode,
        });
      } else {
        reply.status(500).send({
          success: false,
          error: {
            code: "INTERNAL_ERROR",
            message: "Failed to process chatbot query",
            details:
              process.env.NODE_ENV === "development"
                ? error.message
                : undefined,
          },
          statusCode: 500,
        });
      }
    }
  }

  async classify(
    request: FastifyRequest<{ Body: ClassifyRequestBody }>,
    reply: FastifyReply,
  ) {
    try {
      // Validate request
      if (!request.body || !request.body.text) {
        throw new ValidationError("Text is required for classification");
      }

      // Extract userId from request headers or authentication context
      const userId = (request.headers["x-user-id"] as string) || undefined;
      const result = await this.aiService.classifyText(request.body, userId);
      reply.send(result);
    } catch (error: any) {
      if (error instanceof AppError) {
        reply.status(error.statusCode).send({
          success: false,
          error: {
            code: error.code,
            message: error.message,
            details: error.details,
          },
          statusCode: error.statusCode,
        });
      } else {
        reply.status(500).send({
          success: false,
          error: {
            code: "INTERNAL_ERROR",
            message: "Failed to classify text",
            details:
              process.env.NODE_ENV === "development"
                ? error.message
                : undefined,
          },
          statusCode: 500,
        });
      }
    }
  }

  async getAvailableModels(request: FastifyRequest, reply: FastifyReply) {
    try {
      const models = this.aiService.getAvailableModels();
      reply.send(models);
    } catch (error: any) {
      if (error instanceof AppError) {
        reply.status(error.statusCode).send({
          success: false,
          error: {
            code: error.code,
            message: error.message,
            details: error.details,
          },
          statusCode: error.statusCode,
        });
      } else {
        reply.status(500).send({
          success: false,
          error: {
            code: "INTERNAL_ERROR",
            message: "Failed to retrieve models",
            details:
              process.env.NODE_ENV === "development"
                ? error.message
                : undefined,
          },
          statusCode: 500,
        });
      }
    }
  }
  
  async measureToxicity(
    request: FastifyRequest<{ Body: ToxicityRequestBody }>,
    reply: FastifyReply,
  ) {
    try {
      // Validate request
      if (!request.body || !request.body.text) {
        throw new ValidationError("Text is required for toxicity measurement");
      }
      
      // Extract userId from request headers or authentication context
      const userId = (request.headers["x-user-id"] as string) || undefined;
      const result = await this.aiService.measureToxicity(request.body, userId);
      reply.send(result);
    } catch (error: any) {
      if (error instanceof AppError) {
        reply.status(error.statusCode).send({
          success: false,
          error: {
            code: error.code,
            message: error.message,
            details: error.details,
          },
          statusCode: error.statusCode,
        });
      } else {
        reply.status(500).send({
          success: false,
          error: {
            code: "INTERNAL_ERROR",
            message: "Failed to measure toxicity",
            details:
              process.env.NODE_ENV === "development"
                ? error.message
                : undefined,
          },
          statusCode: 500,
        });
      }
    }
  }
  
  async suggestRewrites(
    request: FastifyRequest<{ Body: ToxicityRequestBody }>,
    reply: FastifyReply,
  ) {
    try {
      // Validate request
      if (!request.body || !request.body.text) {
        throw new ValidationError("Text is required for rewrite suggestions");
      }
      
      // Extract userId from request headers or authentication context
      const userId = (request.headers["x-user-id"] as string) || undefined;
      const result = await this.aiService.suggestRewrites(request.body, userId);
      reply.send(result);
    } catch (error: any) {
      if (error instanceof AppError) {
        reply.status(error.statusCode).send({
          success: false,
          error: {
            code: error.code,
            message: error.message,
            details: error.details,
          },
          statusCode: error.statusCode,
        });
      } else {
        reply.status(500).send({
          success: false,
          error: {
            code: "INTERNAL_ERROR",
            message: "Failed to suggest rewrites",
            details:
              process.env.NODE_ENV === "development"
                ? error.message
                : undefined,
          },
          statusCode: 500,
        });
      }
    }
  }
  
  async createCinematicAnimation(
    request: FastifyRequest<{ Body: CinematicAnimationRequestBody }>,
    reply: FastifyReply,
  ) {
    try {
      // Validate request
      if (!request.body || !request.body.imageRef) {
        throw new ValidationError("Image reference is required for cinematic animation");
      }
      
      // Extract userId from request headers or authentication context
      const userId = (request.headers["x-user-id"] as string) || undefined;
      const result = await this.aiService.createCinematicAnimation(request.body, userId);
      reply.send(result);
    } catch (error: any) {
      if (error instanceof AppError) {
        reply.status(error.statusCode).send({
          success: false,
          error: {
            code: error.code,
            message: error.message,
            details: error.details,
          },
          statusCode: error.statusCode,
        });
      } else {
        reply.status(500).send({
          success: false,
          error: {
            code: "INTERNAL_ERROR",
            message: "Failed to create cinematic animation",
            details:
              process.env.NODE_ENV === "development"
                ? error.message
                : undefined,
          },
          statusCode: 500,
        });
      }
    }
  }
  
  async applyOneClickEnhancement(
    request: FastifyRequest<{ Body: OneClickEnhancementRequestBody }>,
    reply: FastifyReply,
  ) {
    try {
      // Validate request
      if (!request.body || !request.body.mediaRef) {
        throw new ValidationError("Media reference is required for one-click enhancement");
      }
      
      // Extract userId from request headers or authentication context
      const userId = (request.headers["x-user-id"] as string) || undefined;
      const result = await this.aiService.applyOneClickEnhancement(request.body, userId);
      reply.send(result);
    } catch (error: any) {
      if (error instanceof AppError) {
        reply.status(error.statusCode).send({
          success: false,
          error: {
            code: error.code,
            message: error.message,
            details: error.details,
          },
          statusCode: error.statusCode,
        });
      } else {
        reply.status(500).send({
          success: false,
          error: {
            code: "INTERNAL_ERROR",
            message: "Failed to apply one-click enhancement",
            details:
              process.env.NODE_ENV === "development"
                ? error.message
                : undefined,
          },
          statusCode: 500,
        });
      }
    }
  }
  
  async generateSharedActivityPrompts(
    request: FastifyRequest<{ Body: SharedActivityPromptRequestBody }>,
    reply: FastifyReply,
  ) {
    try {
      // Validate request
      if (!request.body || !request.body.context || !request.body.context.userId || !request.body.context.relationshipType) {
        throw new ValidationError("User ID and relationship type are required for shared activity prompts");
      }
      
      // Extract userId from request headers or authentication context
      const userId = (request.headers["x-user-id"] as string) || undefined;
      const result = await this.aiService.generateSharedActivityPrompts(request.body, userId);
      reply.send(result);
    } catch (error: any) {
      if (error instanceof AppError) {
        reply.status(error.statusCode).send({
          success: false,
          error: {
            code: error.code,
            message: error.message,
            details: error.details,
          },
          statusCode: error.statusCode,
        });
      } else {
        reply.status(500).send({
          success: false,
          error: {
            code: "INTERNAL_ERROR",
            message: "Failed to generate shared activity prompts",
            details:
              process.env.NODE_ENV === "development"
                ? error.message
                : undefined,
          },
          statusCode: 500,
        });
      }
    }
  }
  
  async generateAIGeneratedWorld(
    request: FastifyRequest<{ Body: AIGeneratedWorldRequestBody }>,
    reply: FastifyReply,
  ) {
    try {
      // Validate request
      if (!request.body || !request.body.context || !request.body.context.worldType) {
        throw new ValidationError("World type is required for AI-generated world");
      }
      
      // Extract userId from request headers or authentication context
      const userId = (request.headers["x-user-id"] as string) || undefined;
      const result = await this.aiService.generateAIGeneratedWorld(request.body, userId);
      reply.send(result);
    } catch (error: any) {
      if (error instanceof AppError) {
        reply.status(error.statusCode).send({
          success: false,
          error: {
            code: error.code,
            message: error.message,
            details: error.details,
          },
          statusCode: error.statusCode,
        });
      } else {
        reply.status(500).send({
          success: false,
          error: {
            code: "INTERNAL_ERROR",
            message: "Failed to generate AI-generated world",
            details:
              process.env.NODE_ENV === "development"
                ? error.message
                : undefined,
          },
          statusCode: 500,
        });
      }
    }
  }
  
  async enhanceCameraWithAI(
    request: FastifyRequest<{ Body: AICameraEnhancementRequestBody }>,
    reply: FastifyReply,
  ) {
    try {
      // Validate request
      if (!request.body || !request.body.context || !request.body.context.imageRef) {
        throw new ValidationError("Image reference is required for camera enhancement");
      }
      
      // Extract userId from request headers or authentication context
      const userId = (request.headers["x-user-id"] as string) || undefined;
      const result = await this.aiService.enhanceCameraWithAI(request.body, userId);
      reply.send(result);
    } catch (error: any) {
      if (error instanceof AppError) {
        reply.status(error.statusCode).send({
          success: false,
          error: {
            code: error.code,
            message: error.message,
            details: error.details,
          },
          statusCode: error.statusCode,
        });
      } else {
        reply.status(500).send({
          success: false,
          error: {
            code: "INTERNAL_ERROR",
            message: "Failed to enhance camera with AI",
            details:
              process.env.NODE_ENV === "development"
                ? error.message
                : undefined,
          },
          statusCode: 500,
        });
      }
    }
  }
  
  async generateCaptionWithAI(
    request: FastifyRequest<{ Body: AICaptionRequestBody }>,
    reply: FastifyReply,
  ) {
    try {
      // Validate request
      if (!request.body || !request.body.context || !request.body.context.mediaRef) {
        throw new ValidationError("Media reference is required for caption generation");
      }
      
      // Extract userId from request headers or authentication context
      const userId = (request.headers["x-user-id"] as string) || undefined;
      const result = await this.aiService.generateCaptionWithAI(request.body, userId);
      reply.send(result);
    } catch (error: any) {
      if (error instanceof AppError) {
        reply.status(error.statusCode).send({
          success: false,
          error: {
            code: error.code,
            message: error.message,
            details: error.details,
          },
          statusCode: error.statusCode,
        });
      } else {
        reply.status(500).send({
          success: false,
          error: {
            code: "INTERNAL_ERROR",
            message: "Failed to generate caption with AI",
            details:
              process.env.NODE_ENV === "development"
                ? error.message
                : undefined,
          },
          statusCode: 500,
        });
      }
    }
  }
  
  async suggestConversationStarters(
    request: FastifyRequest<{ Body: ConversationStarterRequestBody }>,
    reply: FastifyReply,
  ) {
    try {
      // Validate request
      if (!request.body || !request.body.context || !request.body.context.userId) {
        throw new ValidationError("User ID is required for conversation starters");
      }
      
      // Extract userId from request headers or authentication context
      const userId = (request.headers["x-user-id"] as string) || undefined;
      const result = await this.aiService.suggestConversationStarters(request.body, userId);
      reply.send(result);
    } catch (error: any) {
      if (error instanceof AppError) {
        reply.status(error.statusCode).send({
          success: false,
          error: {
            code: error.code,
            message: error.message,
            details: error.details,
          },
          statusCode: error.statusCode,
        });
      } else {
        reply.status(500).send({
          success: false,
          error: {
            code: "INTERNAL_ERROR",
            message: "Failed to suggest conversation starters",
            details:
              process.env.NODE_ENV === "development"
                ? error.message
                : undefined,
          },
          statusCode: 500,
        });
      }
    }
  }
  
  async suggestMeetups(
    request: FastifyRequest<{ Body: MeetupSuggestionRequestBody }>,
    reply: FastifyReply,
  ) {
    try {
      // Validate request
      if (!request.body || !request.body.context || !request.body.context.userId || !request.body.context.location || !request.body.context.interests) {
        throw new ValidationError("User ID, location, and interests are required for meetup suggestions");
      }
      
      // Extract userId from request headers or authentication context
      const userId = (request.headers["x-user-id"] as string) || undefined;
      const result = await this.aiService.suggestMeetups(request.body, userId);
      reply.send(result);
    } catch (error: any) {
      if (error instanceof AppError) {
        reply.status(error.statusCode).send({
          success: false,
          error: {
            code: error.code,
            message: error.message,
            details: error.details,
          },
          statusCode: error.statusCode,
        });
      } else {
        reply.status(500).send({
          success: false,
          error: {
            code: "INTERNAL_ERROR",
            message: "Failed to suggest meetups",
            details:
              process.env.NODE_ENV === "development"
                ? error.message
                : undefined,
          },
          statusCode: 500,
        });
      }
    }
  }
  
  async generateMemoryArtifact(
    request: FastifyRequest<{ Body: MemoryArtifactRequestBody }>,
    reply: FastifyReply,
  ) {
    try {
      // Validate request
      if (!request.body || !request.body.context || !request.body.context.userId || !request.body.context.targetUserId) {
        throw new ValidationError("User IDs are required for memory artifact generation");
      }
      
      // Extract userId from request headers or authentication context
      const userId = (request.headers["x-user-id"] as string) || undefined;
      const result = await this.aiService.generateMemoryArtifact(request.body, userId);
      reply.send(result);
    } catch (error: any) {
      if (error instanceof AppError) {
        reply.status(error.statusCode).send({
          success: false,
          error: {
            code: error.code,
            message: error.message,
            details: error.details,
          },
          statusCode: error.statusCode,
        });
      } else {
        reply.status(500).send({
          success: false,
          error: {
            code: "INTERNAL_ERROR",
            message: "Failed to generate memory artifact",
            details:
              process.env.NODE_ENV === "development"
                ? error.message
                : undefined,
          },
          statusCode: 500,
        });
      }
    }
  }
  
  async mediateConflict(
    request: FastifyRequest<{ Body: ConflictMediationRequestBody }>,
    reply: FastifyReply,
  ) {
    try {
      // Validate request
      if (!request.body || !request.body.context || !request.body.context.conversationId || !request.body.context.participants || !request.body.context.recentMessages) {
        throw new ValidationError("Conversation ID, participants, and recent messages are required for conflict mediation");
      }
      
      // Extract userId from request headers or authentication context
      const userId = (request.headers["x-user-id"] as string) || undefined;
      const result = await this.aiService.mediateConflict(request.body, userId);
      reply.send(result);
    } catch (error: any) {
      if (error instanceof AppError) {
        reply.status(error.statusCode).send({
          success: false,
          error: {
            code: error.code,
            message: error.message,
            details: error.details,
          },
          statusCode: error.statusCode,
        });
      } else {
        reply.status(500).send({
          success: false,
          error: {
            code: "INTERNAL_ERROR",
            message: "Failed to mediate conflict",
            details:
              process.env.NODE_ENV === "development"
                ? error.message
                : undefined,
          },
          statusCode: 500,
        });
      }
    }
  }
  
  async checkAILearningPermissions(
    request: FastifyRequest<{ Body: { userId: string; dataCategories: string[] } }>,
    reply: FastifyReply,
  ) {
    try {
      // Validate request
      if (!request.body || !request.body.userId || !request.body.dataCategories) {
        throw new ValidationError("User ID and data categories are required for checking AI learning permissions");
      }
      
      const result = await this.aiService.checkAILearningPermissions(
        request.body.userId, 
        request.body.dataCategories
      );
      reply.send({ allowed: result });
    } catch (error: any) {
      if (error instanceof AppError) {
        reply.status(error.statusCode).send({
          success: false,
          error: {
            code: error.code,
            message: error.message,
            details: error.details,
          },
          statusCode: error.statusCode,
        });
      } else {
        reply.status(500).send({
          success: false,
          error: {
            code: "INTERNAL_ERROR",
            message: "Failed to check AI learning permissions",
            details:
              process.env.NODE_ENV === "development"
                ? error.message
                : undefined,
          },
          statusCode: 500,
        });
      }
    }
  }
}
