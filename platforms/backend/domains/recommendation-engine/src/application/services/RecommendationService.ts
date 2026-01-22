import { Recommendation, RecommendationFeedback } from '../../domain/models/Recommendation';

export interface GenerateRecommendationsRequest {
  userId: string;
  limit?: number;
  categories?: string[];
  context?: Record<string, any>;
  algorithmMode?: 'personalized' | 'chronological' | 'popularity' | 'custom';
  customPriority?: string;
  includeLocation?: boolean;
  radius?: number;
  seasonalTheme?: string;
  discoveryMode?: 'default' | 'trending' | 'local' | 'similar';
}

export interface RecommendationService {
  generateRecommendations(request: GenerateRecommendationsRequest): Promise<Recommendation[]>;
  getRecommendationsByUserId(userId: string, limit?: number): Promise<Recommendation[]>;
  getRecommendationById(id: string): Promise<Recommendation | null>;
  recordUserInteraction(userId: string, contentItemId: string, interactionType: string): Promise<void>;
  refreshUserRecommendations(userId: string): Promise<Recommendation[]>;
  recordFeedback(feedback: RecommendationFeedback): Promise<void>;
  discoverLocalUsers(userId: string, radius?: number, interests?: string[]): Promise<any[]>;
  discoverLocalStories(userId: string, radius?: number, limit?: number): Promise<any[]>;
}