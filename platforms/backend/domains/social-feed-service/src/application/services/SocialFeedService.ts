import { Post } from '../../domain/models/Post';
import { Comment } from '../../domain/models/Comment';
import { AdvancedComment } from '../../domain/models/AdvancedComment';
import { Like } from '../../domain/models/Like';
import { Feed } from '../../domain/models/Feed';
import { AIGatewayClient } from '../../infrastructure/services/AIGatewayClient';
import { ContentModerationService } from './ContentModerationService';
import { MoodType } from './MoodInferenceService';
import { RitualType } from './RitualsService';

export interface SocialFeedService {
  // Rate limiting
  setRateLimitService(rateLimitService: any): void;
  
  // AI Gateway integration
  setAIGatewayClient(aiGatewayClient: AIGatewayClient): void;
  
  // Content moderation
  setContentModerationService(contentModerationService: ContentModerationService): void;
  
  // WebSocket integration
  setWebSocketService(webSocketService: any): void;
  
  // Post operations
  createPost(userId: string, content: string, mediaUrls?: string[], visibility?: string, tags?: string[]): Promise<Post>;
  getPostById(id: string): Promise<Post | null>;
  updatePost(id: string, updates: Partial<Post>): Promise<Post>;
  deletePost(id: string): Promise<void>;
  getPostsByUserId(userId: string, limit: number, offset: number): Promise<Post[]>;
  getAllPosts(limit: number, offset: number): Promise<Post[]>;
  
  // Comment operations
  createComment(postId: string, userId: string, content: string, parentCommentId?: string): Promise<Comment>;
  getCommentsByPostId(postId: string): Promise<Comment[]>;
  updateComment(id: string, updates: Partial<Comment>): Promise<Comment>;
  deleteComment(id: string): Promise<void>;
  
  // Advanced comment operations
  addLikeReason(commentId: string, userId: string, reason: string): Promise<AdvancedComment>;
  addDislikeReason(commentId: string, userId: string, reason: string): Promise<AdvancedComment>;
  addOpinion(commentId: string, userId: string, opinion: string): Promise<AdvancedComment>;
  getAdvancedCommentById(commentId: string): Promise<AdvancedComment | null>;
  
  // Like operations
  likePost(userId: string, postId: string, reactionType?: string): Promise<Like>;
  unlikePost(userId: string, postId: string): Promise<void>;
  likeComment(userId: string, commentId: string, reactionType?: string): Promise<Like>;
  unlikeComment(userId: string, commentId: string): Promise<void>;
  getLikesForPost(postId: string): Promise<Like[]>;
  getLikesForComment(commentId: string): Promise<Like[]>;
  
  // Feed operations
  getHomeFeed(userId: string): Promise<Post[]>;
  getUserFeed(userId: string): Promise<Post[]>;
  getCommunityFeed(communityId: string): Promise<Post[]>;
  refreshHomeFeed(userId: string): Promise<void>;
  refreshUserFeed(userId: string): Promise<void>;
  refreshCommunityFeed(communityId: string): Promise<void>;
  
  // Materialized timeline operations
  generateMaterializedTimeline(userId: string): Promise<Feed>;
  
  // Tag operations
  getPostsByTag(tag: string): Promise<Post[]>;
  
  // Metrics
  getPostMetrics(postId: string): Promise<{ likes: number; comments: number; shares: number }>;
  getCommentMetrics(commentId: string): Promise<{ likes: number; replies: number }>;
  
  // Mood-aware feed operations
  getMoodAwareFeed(userId: string): Promise<Post[]>;
  getBoredFeed(userId: string): Promise<Post[]>;
  getStressedFeed(userId: string): Promise<Post[]>;
  getCuriousFeed(userId: string): Promise<Post[]>;
  getNeutralFeed(userId: string): Promise<Post[]>;
  getUserMood(userId: string): Promise<MoodType | null>;
  overrideUserMood(userId: string, mood: MoodType): Promise<void>;
  resetUserMoodOverride(userId: string): Promise<void>;
  
  // Zero-algorithm feed modes
  getChronologicalFeed(userId: string): Promise<Post[]>;
  getCustomPriorityFeed(userId: string): Promise<Post[]>;
  getZeroAlgorithmFeed(userId: string): Promise<Post[]>;
  
  // Ritual operations
  createDailyDuoRitual(userId1: string, userId2: string, activityType: 'drawing' | 'prompt' | 'meme' | 'other', content: string): Promise<any>;
  sendPingMoment(senderId: string, recipientId: string, emotionType: 'warmth' | 'hype' | 'gratitude' | 'support' | 'other', message?: string): Promise<any>;
  getUserPingMoments(userId: string): Promise<any[]>;
  createMemoryThread(userId1: string, userId2: string): Promise<any>;
  addPostToMemoryThread(threadId: string, postId: string): Promise<any>;
  getUserMemoryThreads(userId: string): Promise<any[]>;
}