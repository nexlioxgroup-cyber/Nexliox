import ToxicityService from "./moderation/ToxicityService";
import ModerationService from "./moderation/ModerationService";
import CameraEnhancementService from "./ai-enhancements/CameraEnhancementService";
import CinematicAnimationService from "./ai-enhancements/CinematicAnimationService";
import OneClickEnhancementService from "./ai-enhancements/OneClickEnhancementService";
import CaptionService from "./content-analysis/CaptionService";
import ConversationStarterService from "./social-ai/ConversationStarterService";

import { ModelService } from "./ModelService";
import { FeatureFlagService } from "./FeatureFlagService";
import { ModelCostRepository } from "../../domain/repositories/ModelCostRepository";
import { ModelVersionRepository } from "../../domain/repositories/ModelVersionRepository";
import { EmbeddingCacheRepository } from "../../domain/repositories/EmbeddingCacheRepository";
import { EmbeddingService } from "./EmbeddingService";
import AIGeneratedWorldService from "./social-ai/AIGeneratedWorldService";
import ConflictMediationService from "./social-ai/ConflictMediationService";
import MeetupSuggestionService from "./social-ai/MeetupSuggestionService";
import MemoryArtifactService from "./social-ai/MemoryArtifactService";
import SharedActivityService from "./social-ai/SharedActivityService";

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

export interface ModerateRequest {
  content: string;
}

export interface ModerateResponse {
  score: number;
  labels: string[];
  confidence: number;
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

// Additional interfaces needed for missing methods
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

class AiServiceOrchestrator {
  private toxicityService: ToxicityService;
  private moderationService: ModerationService;
  private cameraEnhancementService: CameraEnhancementService;
  private cinematicAnimationService: CinematicAnimationService;
  private oneClickEnhancementService: OneClickEnhancementService;
  private captionService: CaptionService;
  private conversationStarterService: ConversationStarterService;
  private embeddingService: EmbeddingService;
  private aiGeneratedWorldService: AIGeneratedWorldService;
  private conflictMediationService: ConflictMediationService;
  private meetupSuggestionService: MeetupSuggestionService;
  private memoryArtifactService: MemoryArtifactService;
  private sharedActivityService: SharedActivityService;

  constructor(
    modelService: ModelService,
    featureFlagService: FeatureFlagService,
    modelCostRepository: ModelCostRepository,
    modelVersionRepository: ModelVersionRepository,
    embeddingCacheRepository: EmbeddingCacheRepository,
  ) {
    this.toxicityService = new ToxicityService(
      modelService,
      featureFlagService,
      modelCostRepository,
      modelVersionRepository,
      embeddingCacheRepository
    );
    
    this.moderationService = new ModerationService(
      modelService,
      featureFlagService,
      modelCostRepository,
      modelVersionRepository,
      embeddingCacheRepository
    );
    
    this.cameraEnhancementService = new CameraEnhancementService(
      modelService,
      featureFlagService,
      modelCostRepository,
      modelVersionRepository,
      embeddingCacheRepository
    );
    
    this.cinematicAnimationService = new CinematicAnimationService(
      modelService,
      featureFlagService,
      modelCostRepository,
      modelVersionRepository,
      embeddingCacheRepository
    );
    
    this.oneClickEnhancementService = new OneClickEnhancementService(
      modelService,
      featureFlagService,
      modelCostRepository,
      modelVersionRepository,
      embeddingCacheRepository
    );
    
    this.captionService = new CaptionService(
      modelService,
      featureFlagService,
      modelCostRepository,
      modelVersionRepository,
      embeddingCacheRepository
    );
    
    this.conversationStarterService = new ConversationStarterService(
      modelService,
      featureFlagService,
      modelCostRepository,
      modelVersionRepository,
      embeddingCacheRepository
    );
    
    this.embeddingService = new EmbeddingService(
      modelService,
      featureFlagService,
      modelCostRepository,
      modelVersionRepository,
      embeddingCacheRepository
    );
    
    this.aiGeneratedWorldService = new AIGeneratedWorldService(
      modelService,
      featureFlagService,
      modelCostRepository,
      modelVersionRepository,
      embeddingCacheRepository
    );
    
    this.conflictMediationService = new ConflictMediationService(
      modelService,
      featureFlagService,
      modelCostRepository,
      modelVersionRepository,
      embeddingCacheRepository
    );
    
    this.meetupSuggestionService = new MeetupSuggestionService(
      modelService,
      featureFlagService,
      modelCostRepository,
      modelVersionRepository,
      embeddingCacheRepository
    );
    
    this.memoryArtifactService = new MemoryArtifactService(
      modelService,
      featureFlagService,
      modelCostRepository,
      modelVersionRepository,
      embeddingCacheRepository
    );
    
    this.sharedActivityService = new SharedActivityService(
      modelService,
      featureFlagService,
      modelCostRepository,
      modelVersionRepository,
      embeddingCacheRepository
    );
  }

  // Toxicity-related methods
  async measureToxicity(request: ToxicityRequest, userId?: string): Promise<ToxicityResponse> {
    return await this.toxicityService.measureToxicity(request, userId);
  }

  async suggestRewrites(request: ToxicityRequest, userId?: string): Promise<ToxicityResponse> {
    return await this.toxicityService.suggestRewrites(request, userId);
  }

  // Moderation-related methods
  async moderate(request: ModerateRequest, userId?: string): Promise<ModerateResponse> {
    return await this.moderationService.moderate(request, userId);
  }

  async moderateBatch(request: BatchModerateRequest, userId?: string): Promise<BatchModerateResponse> {
    return await this.moderationService.moderateBatch(request, userId);
  }

  // Enhancement-related methods
  async enhanceCameraWithAI(request: AICameraEnhancementRequest, userId?: string): Promise<AICameraEnhancementResponse> {
    return await this.cameraEnhancementService.enhanceCameraWithAI(request, userId);
  }

  async createCinematicAnimation(request: CinematicAnimationRequest, userId?: string): Promise<CinematicAnimationResponse> {
    return await this.cinematicAnimationService.createCinematicAnimation(request, userId);
  }

  async applyOneClickEnhancement(request: OneClickEnhancementRequest, userId?: string): Promise<OneClickEnhancementResponse> {
    return await this.oneClickEnhancementService.applyOneClickEnhancement(request, userId);
  }

  // Content analysis methods
  async generateCaptionWithAI(request: AICaptionRequest, userId?: string): Promise<AICaptionResponse> {
    return await this.captionService.generateCaptionWithAI(request, userId);
  }



  // Social AI methods
  async suggestConversationStarters(request: ConversationStarterRequest, userId?: string): Promise<ConversationStarterResponse> {
    return await this.conversationStarterService.suggestConversationStarters(request, userId);
  }

  // Add other methods as needed by delegating to appropriate services
  async checkAILearningPermissions(userId: string, dataCategories: string[]): Promise<boolean> {
    // In a real implementation, this would check with user-settings-privacy-service
    // for AI learning permissions. For now, we return true as a default.
    // This method supports FR-RP3 - AI Learning Permissions requirement
    console.log(`Checking AI learning permissions for user ${userId} and categories: ${dataCategories.join(', ')}`);
    return true; // Default to allowing AI learning
  }

  // Additional methods that delegate to embedding service
  async generateEmbedding(request: EmbeddingRequest, userId?: string): Promise<EmbeddingResponse> {
    return await this.embeddingService.generateEmbedding(request, userId);
  }

  async generateBatchEmbeddings(request: BatchEmbeddingRequest, userId?: string): Promise<BatchEmbeddingResponse> {
    return await this.embeddingService.generateBatchEmbeddings(request, userId);
  }

  async rank(request: RankRequest, userId?: string): Promise<RankResponse> {
    return await this.embeddingService.rank(request, userId);
  }

  async summarize(request: SummarizeRequest, userId?: string): Promise<SummarizeResponse> {
    return await this.embeddingService.summarize(request, userId);
  }

  async chatbotQuery(request: ChatbotRequest, userId?: string): Promise<ChatbotResponse> {
    return await this.embeddingService.chatbotQuery(request, userId);
  }

  async classifyText(request: ClassifyRequest, userId?: string): Promise<ClassifyResponse> {
    return await this.embeddingService.classifyText(request, userId);
  }

  async suggestMeetups(request: MeetupSuggestionRequest, userId?: string): Promise<MeetupSuggestionResponse> {
    return await this.meetupSuggestionService.suggestMeetups(request, userId);
  }

  async mediateConflict(request: ConflictMediationRequest, userId?: string): Promise<ConflictMediationResponse> {
    return await this.conflictMediationService.mediateConflict(request, userId);
  }

  async generateMemoryArtifact(request: MemoryArtifactRequest, userId?: string): Promise<MemoryArtifactResponse> {
    return await this.memoryArtifactService.generateMemoryArtifact(request, userId);
  }

  async generateSharedActivityPrompts(request: SharedActivityPromptRequest, userId?: string): Promise<SharedActivityPromptResponse> {
    return await this.sharedActivityService.generateSharedActivityPrompts(request, userId);
  }

  async generateAIGeneratedWorld(request: AIGeneratedWorldRequest, userId?: string): Promise<AIGeneratedWorldResponse> {
    return await this.aiGeneratedWorldService.generateAIGeneratedWorld(request, userId);
  }



  async generateCaption(request: CaptionRequest, userId?: string): Promise<CaptionResponse> {
    return await this.captionService.generateCaption(request, userId);
  }

  async getAvailableModels(): Promise<any[]> {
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
}

export default AiServiceOrchestrator;
