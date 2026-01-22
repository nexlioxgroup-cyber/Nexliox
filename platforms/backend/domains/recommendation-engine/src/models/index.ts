// Recommendation model
export interface Recommendation {
  id: string;
  userId: string;
  itemId: string;
  itemType: 'content' | 'user' | 'product' | 'event' | 'group' | 'hashtag';
  title: string;
  description: string;
  mediaUrl?: string;
  score: number; // Relevance score (0-1)
  reason: string; // Reason for recommendation
  createdAt: Date;
  updatedAt: Date;
}

// User interaction model
export interface UserInteraction {
  id: string;
  userId: string;
  itemId: string;
  itemType: 'content' | 'user' | 'product' | 'event' | 'group' | 'hashtag';
  interactionType: 'view' | 'like' | 'comment' | 'share' | 'save' | 'follow' | 'purchase';
  timestamp: Date;
  metadata: Record<string, any>; // Additional interaction metadata
}

// User preference model
export interface UserPreference {
  id: string;
  userId: string;
  category: string; // e.g., 'technology', 'sports', 'entertainment'
  preferenceScore: number; // 0-1 score
  lastUpdated: Date;
}

// Recommendation algorithm model
export interface RecommendationAlgorithm {
  id: string;
  name: string; // 'collaborative_filtering', 'content_based', 'hybrid'
  parameters: Record<string, any>;
  lastTrained: Date;
  performanceMetrics: {
    precision: number;
    recall: number;
    f1Score: number;
  };
}

// Content similarity model
export interface ContentSimilarity {
  id: string;
  itemId1: string;
  itemId2: string;
  similarityScore: number; // 0-1 score
  algorithm: string;
  lastCalculated: Date;
}