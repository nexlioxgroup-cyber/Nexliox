export interface RecommendationContext {
  userId: string;
  interests: string[];
  followedUsers: string[];
  trendingTopics: string[];
  recentActivity: {
    postId: string;
    action: 'like' | 'comment' | 'share' | 'view';
    timestamp: Date;
  }[];
  timeWindow: number; // in hours
}

export interface RecommendedContent {
  postId: string;
  score: number; // 0.0 to 1.0
  reasons: string[]; // Reasons why this content was recommended
}

export interface RecommendationService {
  /**
   * Get personalized content recommendations for a user
   * @param context The recommendation context
   * @returns Array of recommended content sorted by relevance
   */
  getRecommendations(context: RecommendationContext): Promise<RecommendedContent[]>;
  
  /**
   * Get trending content across the platform
   * @param limit Maximum number of trending items to return
   * @returns Array of trending content
   */
  getTrendingContent(limit: number): Promise<RecommendedContent[]>;
  
  /**
   * Get content recommendations based on user interests
   * @param userId The user ID
   * @param interests Array of user interests
   * @param limit Maximum number of recommendations to return
   * @returns Array of content recommendations
   */
  getInterestBasedRecommendations(userId: string, interests: string[], limit: number): Promise<RecommendedContent[]>;
  
  /**
   * Get content recommendations based on social connections
   * @param userId The user ID
   * @param followedUsers Array of followed user IDs
   * @param limit Maximum number of recommendations to return
   * @returns Array of content recommendations
   */
  getSocialRecommendations(userId: string, followedUsers: string[], limit: number): Promise<RecommendedContent[]>;
}

export class RecommendationServiceImpl implements RecommendationService {
  /**
   * Get personalized content recommendations for a user
   * @param context The recommendation context
   * @returns Array of recommended content sorted by relevance
   */
  async getRecommendations(context: RecommendationContext): Promise<RecommendedContent[]> {
    try {
      // This is a simplified implementation
      // In a real implementation, this would:
      // 1. Query the recommendation engine with the context
      // 2. Combine recommendations from multiple sources:
      //    - Interest-based recommendations
      //    - Social recommendations
      //    - Trending content
      //    - Collaborative filtering
      //    - Content-based filtering
      // 3. Apply personalization algorithms
      // 4. Return ranked recommendations
      
      // For now, we'll return a mock implementation
      const recommendations: RecommendedContent[] = [];
      
      // Add interest-based recommendations
      const interestRecs = await this.getInterestBasedRecommendations(
        context.userId, 
        context.interests, 
        10
      );
      recommendations.push(...interestRecs);
      
      // Add social recommendations
      const socialRecs = await this.getSocialRecommendations(
        context.userId, 
        context.followedUsers, 
        10
      );
      recommendations.push(...socialRecs);
      
      // Add trending content
      const trendingRecs = await this.getTrendingContent(10);
      recommendations.push(...trendingRecs);
      
      // Deduplicate and sort by score
      const uniqueRecommendations = this.deduplicateRecommendations(recommendations);
      return uniqueRecommendations.sort((a, b) => b.score - a.score).slice(0, 30);
    } catch (error) {
      console.error('Error getting recommendations', error);
      return [];
    }
  }
  
  /**
   * Get trending content across the platform
   * @param limit Maximum number of trending items to return
   * @returns Array of trending content
   */
  async getTrendingContent(limit: number): Promise<RecommendedContent[]> {
    try {
      // This is a simplified implementation
      // In a real implementation, this would:
      // 1. Query analytics/metrics service for trending content
      // 2. Apply trending algorithms
      // 3. Return trending content with scores
      
      // For now, we'll return mock trending content
      return [
        {
          postId: 'trending-post-1',
          score: 0.95,
          reasons: ['trending', 'high_engagement']
        },
        {
          postId: 'trending-post-2',
          score: 0.85,
          reasons: ['trending', 'viral']
        },
        {
          postId: 'trending-post-3',
          score: 0.75,
          reasons: ['trending', 'recent']
        }
      ].slice(0, limit);
    } catch (error) {
      console.error('Error getting trending content', error);
      return [];
    }
  }
  
  /**
   * Get content recommendations based on user interests
   * @param userId The user ID
   * @param interests Array of user interests
   * @param limit Maximum number of recommendations to return
   * @returns Array of content recommendations
   */
  async getInterestBasedRecommendations(userId: string, interests: string[], limit: number): Promise<RecommendedContent[]> {
    try {
      // This is a simplified implementation
      // In a real implementation, this would:
      // 1. Query content repository for posts matching user interests
      // 2. Apply interest-based recommendation algorithms
      // 3. Return relevant content with scores
      
      // For now, we'll return mock interest-based recommendations
      return interests.map((interest, index) => ({
        postId: `interest-post-${interest}-${index}`,
        score: 0.8 - (index * 0.1), // Decreasing scores
        reasons: [`interest_match:${interest}`]
      })).slice(0, limit);
    } catch (error) {
      console.error('Error getting interest-based recommendations', error);
      return [];
    }
  }
  
  /**
   * Get content recommendations based on social connections
   * @param userId The user ID
   * @param followedUsers Array of followed user IDs
   * @param limit Maximum number of recommendations to return
   * @returns Array of content recommendations
   */
  async getSocialRecommendations(userId: string, followedUsers: string[], limit: number): Promise<RecommendedContent[]> {
    try {
      // This is a simplified implementation
      // In a real implementation, this would:
      // 1. Query content repository for posts from followed users
      // 2. Apply social recommendation algorithms
      // 3. Return relevant content with scores
      
      // For now, we'll return mock social recommendations
      return followedUsers.map((followedUser, index) => ({
        postId: `social-post-${followedUser}-${index}`,
        score: 0.9 - (index * 0.1), // Decreasing scores
        reasons: [`followed_user:${followedUser}`]
      })).slice(0, limit);
    } catch (error) {
      console.error('Error getting social recommendations', error);
      return [];
    }
  }
  
  /**
   * Deduplicate recommendations and combine scores
   * @param recommendations Array of recommendations that may contain duplicates
   * @returns Deduplicated array of recommendations with combined scores
   */
  private deduplicateRecommendations(recommendations: RecommendedContent[]): RecommendedContent[] {
    const deduplicated: { [postId: string]: RecommendedContent } = {};
    
    for (const rec of recommendations) {
      if (deduplicated[rec.postId]) {
        // Combine scores and reasons
        deduplicated[rec.postId].score = Math.min(1.0, deduplicated[rec.postId].score + rec.score);
        deduplicated[rec.postId].reasons = [
          ...new Set([...deduplicated[rec.postId].reasons, ...rec.reasons])
        ];
      } else {
        deduplicated[rec.postId] = { ...rec };
      }
    }
    
    return Object.values(deduplicated);
  }
}