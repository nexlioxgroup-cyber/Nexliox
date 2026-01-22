import { Recommendation, RecommendationFeedback } from '../models/Recommendation';

export interface RecommendationRepository {
  findById(id: string): Promise<Recommendation | null>;
  findByUserId(userId: string): Promise<Recommendation[]>;
  save(recommendation: Recommendation): Promise<Recommendation>;
  saveBatch(recommendations: Recommendation[]): Promise<Recommendation[]>;
  update(recommendation: Recommendation): Promise<Recommendation>;
  delete(id: string): Promise<void>;
  recordFeedback(feedback: RecommendationFeedback): Promise<void>;
}