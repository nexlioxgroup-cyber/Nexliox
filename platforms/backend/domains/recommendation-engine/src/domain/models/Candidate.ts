import { Feature } from './Feature';
import { UserContext } from './UserContext';

export interface Candidate {
  id: string;
  type: 'post' | 'user' | 'product' | 'community' | 'video';
  score: number;
  features: Feature[];
  metadata: Record<string, any>;
}

export interface CandidateGenerationRequest {
  userId: string;
  context: UserContext;
  limit?: number;
}