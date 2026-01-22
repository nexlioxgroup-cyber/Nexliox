import { AIGatewayClient } from './AIGatewayClient';
import { Post } from '../../domain/models/Post';

export interface RankingService {
  rankPosts(posts: Post[], context: RankingContext): Promise<Post[]>;
  calculateRelevanceScore(post: Post, context: RankingContext): Promise<number>;
}

export interface RankingContext {
  userId: string;
  interests?: string[];
  followedUsers?: string[];
  communityMemberships?: string[];
  timeWindow?: number; // in hours
}

export interface RankingFactors {
  recency: number;
  affinity: number;
  engagement: number;
  safety: number;
}

export class RankingServiceImpl implements RankingService {
  constructor(private aiGatewayClient: AIGatewayClient) {}

  async rankPosts(posts: Post[], context: RankingContext): Promise<Post[]> {
    // Calculate relevance scores for all posts
    const postsWithScores = await Promise.all(
      posts.map(async (post) => {
        const score = await this.calculateRelevanceScore(post, context);
        return { post, score };
      })
    );

    // Sort posts by relevance score (descending)
    postsWithScores.sort((a, b) => b.score - a.score);

    // Apply business constraints
    const rankedPosts = this.applyBusinessConstraints(
      postsWithScores.map(item => item.post),
      context
    );

    return rankedPosts;
  }

  async calculateRelevanceScore(post: Post, context: RankingContext): Promise<number> {
    // Get AI ranking score from the AI Gateway
    let aiScore = 0;
    try {
      const candidates = [{ id: post.id, content: post.content }];
      const rankedCandidates = await this.aiGatewayClient.rankCandidates(candidates, context);
      aiScore = rankedCandidates[0]?.score || 0;
    } catch (error) {
      console.error('Error getting AI ranking score:', error);
    }

    // Calculate traditional ranking factors
    const factors = this.calculateRankingFactors(post, context);
    
    // Weighted combination of factors
    // RANKING_WEIGHTS: recency=0.30, affinity=0.35, engagement=0.25, safety_penalty=0.10
    const weightedScore = 
      (factors.recency * 0.30) +
      (factors.affinity * 0.35) +
      (factors.engagement * 0.25) +
      ((1 - factors.safety) * 0.10) + // Invert safety penalty
      (aiScore * 0.5); // AI score weight

    return Math.min(Math.max(weightedScore, 0), 1); // Normalize to 0-1 range
  }

  private calculateRankingFactors(post: Post, context: RankingContext): RankingFactors {
    const now = new Date();
    const postAgeHours = (now.getTime() - post.createdAt.getTime()) / (1000 * 60 * 60);
    
    // Recency factor (newer posts get higher scores)
    // Posts newer than 1 hour get max score, older than 24 hours get lower score
    const recency = Math.max(0, Math.min(1, 1 - (postAgeHours / 24)));
    
    // Affinity factor (based on user interests and followed users)
    let affinity = 0;
    if (context.followedUsers && context.followedUsers.includes(post.userId)) {
      affinity = 0.8; // High affinity for followed users
    } else if (context.interests && post.tags) {
      const matchingTags = post.tags.filter(tag => context.interests!.includes(tag));
      affinity = matchingTags.length / post.tags.length; // Proportion of matching tags
    }
    
    // Engagement factor (based on likes, comments, shares)
    const maxEngagement = 1000; // Normalization factor
    const totalEngagement = (post.likesCount || 0) + (post.commentsCount || 0) + (post.sharesCount || 0);
    const engagement = Math.min(1, totalEngagement / maxEngagement);
    
    // Safety factor (lower score for posts with safety penalties)
    // In a real implementation, this would come from moderation results
    const safety = 1.0; // Assume all posts are safe for now
    
    return {
      recency,
      affinity,
      engagement,
      safety
    };
  }

  private applyBusinessConstraints(posts: Post[], context: RankingContext): Post[] {
    // Apply diversity constraints: max 2 items per author per page
    const authorCounts: Record<string, number> = {};
    const filteredPosts: Post[] = [];
    
    for (const post of posts) {
      const currentCount = authorCounts[post.userId] || 0;
      if (currentCount < 2) {
        authorCounts[post.userId] = currentCount + 1;
        filteredPosts.push(post);
      }
    }
    
    // Apply freshness mix: 20% of feed < 6 hours old
    const sixHoursAgo = new Date(Date.now() - 6 * 60 * 60 * 1000);
    const freshPosts = filteredPosts.filter(post => post.createdAt > sixHoursAgo);
    const olderPosts = filteredPosts.filter(post => post.createdAt <= sixHoursAgo);
    
    // Ensure at least 20% of the final feed is fresh content
    const totalPosts = filteredPosts.length;
    const requiredFreshCount = Math.ceil(totalPosts * 0.2);
    const currentFreshCount = freshPosts.length;
    
    if (currentFreshCount < requiredFreshCount) {
      // Need to add more fresh posts or remove some older posts
      // For simplicity, we'll just return the filtered posts as-is
      // In a real implementation, you might want to do more sophisticated balancing
    }
    
    return filteredPosts;
  }
}