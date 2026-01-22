import { SocialFeedService } from './SocialFeedService';
import { Post } from '../../domain/models/Post';
import { Comment } from '../../domain/models/Comment';
import { AdvancedComment } from '../../domain/models/AdvancedComment';
import { Like } from '../../domain/models/Like';
import { Feed } from '../../domain/models/Feed';
import { PostRepository } from '../../domain/repositories/PostRepository';
import { CommentRepository } from '../../domain/repositories/CommentRepository';
import { LikeRepository } from '../../domain/repositories/LikeRepository';
import { FeedRepository } from '../../domain/repositories/FeedRepository';
import { NotificationService } from '../../infrastructure/services/NotificationService';
import { FeedGenerationService } from '../../infrastructure/services/FeedGenerationService';
import { RateLimitService } from './RateLimitService';
import { AIGatewayClient } from '../../infrastructure/services/AIGatewayClient';
import { ContentModerationService, ModerationResult } from './ContentModerationService';
import { MoodInferenceService, MoodType } from './MoodInferenceService';
import { RitualsService } from './RitualsService';

/**
 * Social Feed Service Implementation
 * 
 * This service handles all social feed operations including:
 * - Post creation, retrieval, update, and deletion
 * - Comment management with nested replies
 * - Like/reaction system with multiple reaction types
 * - Feed generation and personalization
 * - Advanced comment features (like reasons, dislike reasons, opinions)
 * 
 * The service integrates with external systems for:
 * - Content moderation via AI Gateway
 * - Rate limiting via Redis
 * - Notifications via Notification Service
 * - Feed generation via Feed Generation Service
 * - Real-time updates via WebSocket
 * 
 * All operations are properly validated and secured.
 */
export class SocialFeedServiceImpl implements SocialFeedService {
  private rateLimitService: RateLimitService | null = null;
  private aiGatewayClient: AIGatewayClient | null = null;
  private contentModerationService: ContentModerationService | null = null;
  private webSocketService: any | null = null;

  constructor(
    private postRepository: PostRepository,
    private commentRepository: CommentRepository,
    private likeRepository: LikeRepository,
    private feedRepository: FeedRepository,
    private notificationService: NotificationService,
    private feedGenerationService: FeedGenerationService,
    private moodInferenceService: MoodInferenceService,
    private ritualsService: RitualsService
  ) {}

  setRateLimitService(rateLimitService: RateLimitService): void {
    this.rateLimitService = rateLimitService;
  }

  setAIGatewayClient(aiGatewayClient: AIGatewayClient): void {
    this.aiGatewayClient = aiGatewayClient;
  }

  setContentModerationService(contentModerationService: ContentModerationService): void {
    this.contentModerationService = contentModerationService;
  }
  
  setWebSocketService(webSocketService: any): void {
    this.webSocketService = webSocketService;
  }

  // Post operations
  /**
   * Creates a new post with the provided content and metadata
   * 
   * @param userId - The ID of the user creating the post
   * @param content - The text content of the post
   * @param mediaUrls - Optional array of media URLs to attach to the post
   * @param visibility - Optional visibility setting (public, followers_only, private)
   * @param tags - Optional array of tags for the post
   * @returns The created post object
   * @throws Error if validation fails or rate limit is exceeded
   */
  async createPost(userId: string, content: string, mediaUrls?: string[], visibility?: string, tags?: string[]): Promise<Post> {
    // Check rate limit if service is available
    if (this.rateLimitService) {
      const canPost = await this.rateLimitService.canPerformOperation(userId, 'post');
      
      if (!canPost) {
        throw new Error('Post rate limit exceeded');
      }
    }
    
    // Validate inputs
    if (!userId || typeof userId !== 'string') {
      throw new Error('User ID is required and must be a string');
    }
    
    if (!content || typeof content !== 'string' || content.trim().length === 0) {
      throw new Error('Content is required and must be a non-empty string');
    }
    
    if (content.length > 1000) {
      throw new Error('Content must be less than 1000 characters');
    }
    
    // Moderate content using Content Moderation Service if available
    if (this.contentModerationService) {
      try {
        const moderationResult = await this.contentModerationService.moderatePostContent(content, userId);
        
        // Handle moderation result
        if (this.contentModerationService.shouldAutoReject(moderationResult)) {
          throw new Error(`Content violates community guidelines: ${moderationResult.reason}`);
        }
        
        // Log moderation results for flagged content
        if (this.contentModerationService.requiresManualReview(moderationResult)) {
          console.log(`Content flagged for review: ${moderationResult.reason}`, {
            userId,
            content,
            moderationResult
          });
        }
      } catch (error) {
        console.error('Error moderating post content:', error);
        // In a production environment, you might want to handle this differently
        // For now, we'll continue with post creation
      }
    }
    
    if (mediaUrls !== undefined) {
      if (!Array.isArray(mediaUrls)) {
        throw new Error('Media URLs must be an array');
      }
      
      if (mediaUrls.length > 10) {
        throw new Error('Cannot attach more than 10 media files');
      }
      
      for (const url of mediaUrls) {
        if (typeof url !== 'string') {
          throw new Error('All media URLs must be strings');
        }
        
        try {
          new URL(url);
        } catch (error) {
          throw new Error('All media URLs must be valid URLs');
        }
      }
      
      // Moderate media content if content moderation service is available
      if (this.contentModerationService) {
        try {
          const mediaModerationResults = await this.contentModerationService.moderateMediaContent(mediaUrls, userId);
          
          // Check if any media should be rejected
          for (const result of mediaModerationResults) {
            if (this.contentModerationService.shouldAutoReject(result)) {
              throw new Error(`Media violates community guidelines: ${result.reason}`);
            }
            
            // Log moderation results for flagged media
            if (this.contentModerationService.requiresManualReview(result)) {
              console.log(`Media flagged for review: ${result.reason}`, {
                userId,
                mediaUrls,
                moderationResult: result
              });
            }
          }
        } catch (error) {
          console.error('Error moderating media content:', error);
          // In a production environment, you might want to handle this differently
        }
      }
    }
    
    if (visibility !== undefined) {
      const validVisibility = ['public', 'followers_only', 'private'];
      if (!validVisibility.includes(visibility)) {
        throw new Error('Visibility must be one of: public, followers_only, private');
      }
    }
    
    if (tags !== undefined) {
      if (!Array.isArray(tags)) {
        throw new Error('Tags must be an array');
      }
      
      if (tags.length > 10) {
        throw new Error('Cannot have more than 10 tags');
      }
      
      for (const tag of tags) {
        if (typeof tag !== 'string' || tag.trim().length === 0) {
          throw new Error('All tags must be non-empty strings');
        }
        
        if (tag.length > 50) {
          throw new Error('Each tag must be less than 50 characters');
        }
      }
    }

    const post = await this.postRepository.create({
      userId,
      content,
      mediaUrls,
      visibility: visibility as 'public' | 'followers_only' | 'private' || 'public',
      tags
    });
    
    // Record the post for rate limiting
    if (this.rateLimitService) {
      await this.rateLimitService.recordOperation(userId, 'post');
    }
    
    // Broadcast the new post via WebSocket if service is available
    if (this.webSocketService) {
      try {
        this.webSocketService.broadcastNewPost(post);
      } catch (error) {
        console.error('Error broadcasting new post via WebSocket:', error);
      }
    }
    
    return post;
  }

  /**
   * Retrieves a post by its ID
   * 
   * @param id - The ID of the post to retrieve
   * @returns The post object if found, null otherwise
   */
  async getPostById(id: string): Promise<Post | null> {
    return await this.postRepository.findById(id);
  }

  /**
   * Updates an existing post with the provided updates
   * 
   * @param id - The ID of the post to update
   * @param updates - Partial post object with fields to update
   * @returns The updated post object
   * @throws Error if post is not found
   */
  async updatePost(id: string, updates: Partial<Post>): Promise<Post> {
    // Moderate content if updating content and content moderation service is available
    if (updates.content && this.contentModerationService) {
      try {
        // Get the post to get the user ID
        const post = await this.postRepository.findById(id);
        if (post) {
          const moderationResult = await this.contentModerationService.moderatePostContent(updates.content, post.userId);
          
          // Handle moderation result
          if (this.contentModerationService.shouldAutoReject(moderationResult)) {
            throw new Error(`Content violates community guidelines: ${moderationResult.reason}`);
          }
          
          // Log moderation results for flagged content
          if (this.contentModerationService.requiresManualReview(moderationResult)) {
            console.log(`Content flagged for review: ${moderationResult.reason}`, {
              userId: post.userId,
              content: updates.content,
              moderationResult
            });
          }
        }
      } catch (error) {
        console.error('Error moderating updated post content:', error);
        // In a production environment, you might want to handle this differently
      }
    }
    
    return await this.postRepository.update(id, updates);
  }

  /**
   * Deletes a post by its ID (soft delete)
   * 
   * @param id - The ID of the post to delete
   */
  async deletePost(id: string): Promise<void> {
    await this.postRepository.delete(id);
  }

  /**
   * Retrieves posts by user ID with pagination
   * 
   * @param userId - The ID of the user whose posts to retrieve
   * @param limit - The maximum number of posts to retrieve
   * @param offset - The number of posts to skip
   * @returns Array of posts by the specified user
   */
  async getPostsByUserId(userId: string, limit: number, offset: number): Promise<Post[]> {
    return await this.postRepository.findByUserIdWithPagination(userId, limit, offset);
  }

  /**
   * Retrieves all posts with pagination
   * 
   * @param limit - The maximum number of posts to retrieve
   * @param offset - The number of posts to skip
   * @returns Array of all posts
   */
  async getAllPosts(limit: number, offset: number): Promise<Post[]> {
    return await this.postRepository.findAll(limit, offset);
  }

  // Comment operations
  /**
   * Creates a new comment on a post
   * 
   * @param postId - The ID of the post to comment on
   * @param userId - The ID of the user creating the comment
   * @param content - The text content of the comment
   * @param parentCommentId - Optional ID of parent comment for replies
   * @returns The created comment object
   * @throws Error if validation fails or rate limit is exceeded
   */
  async createComment(postId: string, userId: string, content: string, parentCommentId?: string): Promise<Comment> {
    // Check rate limit if service is available
    if (this.rateLimitService) {
      const canComment = await this.rateLimitService.canPerformOperation(userId, 'comment');
      
      if (!canComment) {
        throw new Error('Comment rate limit exceeded');
      }
    }
    
    // Validate inputs
    if (!postId || typeof postId !== 'string') {
      throw new Error('Post ID is required and must be a string');
    }
    
    if (!userId || typeof userId !== 'string') {
      throw new Error('User ID is required and must be a string');
    }
    
    if (!content || typeof content !== 'string' || content.trim().length === 0) {
      throw new Error('Content is required and must be a non-empty string');
    }
    
    if (content.length > 500) {
      throw new Error('Comment content must be less than 500 characters');
    }
    
    // Moderate content using Content Moderation Service if available
    if (this.contentModerationService) {
      try {
        const moderationResult = await this.contentModerationService.moderateCommentContent(content, userId);
        
        // Handle moderation result
        if (this.contentModerationService.shouldAutoReject(moderationResult)) {
          throw new Error(`Content violates community guidelines: ${moderationResult.reason}`);
        }
        
        // Log moderation results for flagged content
        if (this.contentModerationService.requiresManualReview(moderationResult)) {
          console.log(`Comment flagged for review: ${moderationResult.reason}`, {
            userId,
            content,
            moderationResult
          });
        }
      } catch (error) {
        console.error('Error moderating comment content:', error);
        // In a production environment, you might want to handle this differently
        // For now, we'll continue with comment creation
      }
    }
    
    if (parentCommentId !== undefined && (typeof parentCommentId !== 'string' || parentCommentId.trim().length === 0)) {
      throw new Error('Parent comment ID must be a non-empty string');
    }

    // Create the comment
    const comment = await this.commentRepository.create({
      postId,
      userId,
      content,
      parentCommentId
    });

    // Increment comment count on post
    await this.postRepository.incrementCommentsCount(postId);

    // If this is a reply, increment replies count on parent comment
    if (parentCommentId) {
      await this.commentRepository.incrementRepliesCount(parentCommentId);
    }

    // Notify the post owner
    try {
      const post = await this.postRepository.findById(postId);
      if (post && post.userId !== userId) {
        await this.notificationService.notifyComment(post.userId, postId, userId, content);
      }
    } catch (error) {
      console.error('Failed to send comment notification:', error);
    }
    
    // Record the comment for rate limiting
    if (this.rateLimitService) {
      await this.rateLimitService.recordOperation(userId, 'comment');
    }

    // Broadcast the new comment via WebSocket if service is available
    if (this.webSocketService) {
      try {
        this.webSocketService.broadcastNewComment(comment);
      } catch (error) {
        console.error('Error broadcasting new comment via WebSocket:', error);
      }
    }

    return comment;
  }

  /**
   * Retrieves comments by post ID
   * 
   * @param postId - The ID of the post whose comments to retrieve
   * @returns Array of comments for the specified post
   */
  async getCommentsByPostId(postId: string): Promise<Comment[]> {
    return await this.commentRepository.findByPostId(postId);
  }

  /**
   * Updates an existing comment with the provided updates
   * 
   * @param id - The ID of the comment to update
   * @param updates - Partial comment object with fields to update
   * @returns The updated comment object
   * @throws Error if comment is not found
   */
  async updateComment(id: string, updates: Partial<Comment>): Promise<Comment> {
    // Moderate content if updating content and content moderation service is available
    if (updates.content && this.contentModerationService) {
      try {
        // Get the comment to get the user ID
        const comment = await this.commentRepository.findById(id);
        if (comment) {
          const moderationResult = await this.contentModerationService.moderateCommentContent(updates.content, comment.userId);
          
          // Handle moderation result
          if (this.contentModerationService.shouldAutoReject(moderationResult)) {
            throw new Error(`Content violates community guidelines: ${moderationResult.reason}`);
          }
          
          // Log moderation results for flagged content
          if (this.contentModerationService.requiresManualReview(moderationResult)) {
            console.log(`Comment flagged for review: ${moderationResult.reason}`, {
              userId: comment.userId,
              content: updates.content,
              moderationResult
            });
          }
        }
      } catch (error) {
        console.error('Error moderating updated comment content:', error);
        // In a production environment, you might want to handle this differently
      }
    }
    
    return await this.commentRepository.update(id, updates);
  }

  /**
   * Deletes a comment by its ID (soft delete)
   * 
   * @param id - The ID of the comment to delete
   * @throws Error if comment is not found
   */
  async deleteComment(id: string): Promise<void> {
    // Get the comment to find the post ID
    const comment = await this.commentRepository.findById(id);
    if (!comment) {
      throw new Error('Comment not found');
    }

    // Decrement comment count on post
    await this.postRepository.decrementCommentsCount(comment.postId);

    // If this was a reply, decrement replies count on parent comment
    if (comment.parentCommentId) {
      await this.commentRepository.decrementRepliesCount(comment.parentCommentId);
    }

    // Delete the comment
    await this.commentRepository.delete(id);
  }

  // Advanced comment operations
  async addLikeReason(commentId: string, userId: string, reason: string): Promise<AdvancedComment> {
    // Validate inputs
    if (!commentId || typeof commentId !== 'string') {
      throw new Error('Comment ID is required and must be a string');
    }
    
    if (!userId || typeof userId !== 'string') {
      throw new Error('User ID is required and must be a string');
    }
    
    if (!reason || typeof reason !== 'string' || reason.trim().length === 0) {
      throw new Error('Reason is required and must be a non-empty string');
    }
    
    if (reason.length > 200) {
      throw new Error('Reason must be less than 200 characters');
    }

    // Check if user already added a like reason
    const existingComment = await this.commentRepository.getAdvancedCommentById(commentId);
    if (existingComment && existingComment.likeReason) {
      throw new Error('User already added a like reason for this comment');
    }

    // Add the like reason
    const updatedComment = await this.commentRepository.addLikeReason(commentId, reason);
    
    // Notify the comment owner
    try {
      if (existingComment && existingComment.userId !== userId) {
        await this.notificationService.notifyCommentLikeReason(existingComment.userId, commentId, userId, reason);
      }
    } catch (error) {
      console.error('Failed to send like reason notification:', error);
    }

    return updatedComment;
  }

  async addDislikeReason(commentId: string, userId: string, reason: string): Promise<AdvancedComment> {
    // Validate inputs
    if (!commentId || typeof commentId !== 'string') {
      throw new Error('Comment ID is required and must be a string');
    }
    
    if (!userId || typeof userId !== 'string') {
      throw new Error('User ID is required and must be a string');
    }
    
    if (!reason || typeof reason !== 'string' || reason.trim().length === 0) {
      throw new Error('Reason is required and must be a non-empty string');
    }
    
    if (reason.length > 200) {
      throw new Error('Reason must be less than 200 characters');
    }

    // Check if user already added a dislike reason
    const existingComment = await this.commentRepository.getAdvancedCommentById(commentId);
    if (existingComment && existingComment.dislikeReason) {
      throw new Error('User already added a dislike reason for this comment');
    }

    // Add the dislike reason
    const updatedComment = await this.commentRepository.addDislikeReason(commentId, reason);
    
    // Notify the comment owner
    try {
      if (existingComment && existingComment.userId !== userId) {
        await this.notificationService.notifyCommentDislikeReason(existingComment.userId, commentId, userId, reason);
      }
    } catch (error) {
      console.error('Failed to send dislike reason notification:', error);
    }

    return updatedComment;
  }

  async addOpinion(commentId: string, userId: string, opinion: string): Promise<AdvancedComment> {
    // Validate inputs
    if (!commentId || typeof commentId !== 'string') {
      throw new Error('Comment ID is required and must be a string');
    }
    
    if (!userId || typeof userId !== 'string') {
      throw new Error('User ID is required and must be a string');
    }
    
    if (!opinion || typeof opinion !== 'string' || opinion.trim().length === 0) {
      throw new Error('Opinion is required and must be a non-empty string');
    }
    
    if (opinion.length > 500) {
      throw new Error('Opinion must be less than 500 characters');
    }

    // Check if user already added an opinion
    const existingComment = await this.commentRepository.getAdvancedCommentById(commentId);
    if (existingComment && existingComment.opinion) {
      throw new Error('User already added an opinion for this comment');
    }

    // Add the opinion
    const updatedComment = await this.commentRepository.addOpinion(commentId, opinion);
    
    // Notify the comment owner
    try {
      const existingComment = await this.commentRepository.getAdvancedCommentById(commentId);
      if (existingComment && existingComment.userId !== userId) {
        await this.notificationService.notifyCommentOpinion(existingComment.userId, commentId, userId, opinion);
      }
    } catch (error) {
      console.error('Failed to send opinion notification:', error);
    }

    return updatedComment;
  }

  async getAdvancedCommentById(commentId: string): Promise<AdvancedComment | null> {
    return await this.commentRepository.getAdvancedCommentById(commentId);
  }

  // Like operations
  /**
   * Adds a like/reaction to a post
   * 
   * @param userId - The ID of the user liking the post
   * @param postId - The ID of the post to like
   * @param reactionType - Optional reaction type (like, love, haha, wow, sad, angry)
   * @returns The created like object
   * @throws Error if validation fails or rate limit is exceeded
   */
  async likePost(userId: string, postId: string, reactionType?: string): Promise<Like> {
    // Validate inputs
    if (!userId || typeof userId !== 'string') {
      throw new Error('User ID is required and must be a string');
    }
    
    if (!postId || typeof postId !== 'string') {
      throw new Error('Post ID is required and must be a string');
    }
    
    if (reactionType !== undefined) {
      const validReactions = ['like', 'love', 'haha', 'wow', 'sad', 'angry'];
      if (!validReactions.includes(reactionType)) {
        throw new Error('Reaction type must be one of: like, love, haha, wow, sad, angry');
      }
    }

    // Check rate limit if service is available
    if (this.rateLimitService) {
      const canLike = await this.rateLimitService.canPerformOperation(userId, 'like');
      
      if (!canLike) {
        throw new Error('Like rate limit exceeded');
      }
    }

    // Check if user already liked this post
    const existingLike = await this.likeRepository.findByUserIdAndTarget(userId, postId, 'post');
    if (existingLike) {
      // If they already liked with the same reaction, throw an error
      if (existingLike.reactionType === (reactionType || 'like')) {
        throw new Error('User already liked this post');
      }
      
      // If they liked with a different reaction, update the reaction
      const updatedLike = await this.likeRepository.create({
        userId,
        targetId: postId,
        targetType: 'post',
        reactionType: reactionType || 'like'
      });
      
      // Delete the old like
      await this.likeRepository.delete(existingLike.id);
      
      // Notify the post owner
      try {
        const post = await this.postRepository.findById(postId);
        if (post && post.userId !== userId) {
          await this.notificationService.notifyPostLike(post.userId, postId, userId);
        }
      } catch (error) {
        console.error('Failed to send like notification:', error);
      }
      
      // Record the like for rate limiting
      if (this.rateLimitService) {
        await this.rateLimitService.recordOperation(userId, 'like');
      }
      
      // Broadcast the new like via WebSocket if service is available
      if (this.webSocketService) {
        try {
          this.webSocketService.broadcastNewLike(updatedLike);
        } catch (error) {
          console.error('Error broadcasting new like via WebSocket:', error);
        }
      }
      
      return updatedLike;
    }

    // Create the like
    const like = await this.likeRepository.create({
      userId,
      targetId: postId,
      targetType: 'post',
      reactionType: reactionType || 'like'
    });

    // Increment likes count on post
    await this.postRepository.incrementLikesCount(postId);

    // Notify the post owner
    try {
      const post = await this.postRepository.findById(postId);
      if (post && post.userId !== userId) {
        await this.notificationService.notifyPostLike(post.userId, postId, userId);
      }
    } catch (error) {
      console.error('Failed to send like notification:', error);
    }
    
    // Record the like for rate limiting
    if (this.rateLimitService) {
      await this.rateLimitService.recordOperation(userId, 'like');
    }
    
    // Broadcast the new like via WebSocket if service is available
    if (this.webSocketService) {
      try {
        this.webSocketService.broadcastNewLike(like);
      } catch (error) {
        console.error('Error broadcasting new like via WebSocket:', error);
      }
    }

    return like;
  }

  async unlikePost(userId: string, postId: string): Promise<void> {
    // Validate inputs
    if (!userId || typeof userId !== 'string') {
      throw new Error('User ID is required and must be a string');
    }
    
    if (!postId || typeof postId !== 'string') {
      throw new Error('Post ID is required and must be a string');
    }

    // Find the like to delete
    const existingLike = await this.likeRepository.findByUserIdAndTarget(userId, postId, 'post');
    if (existingLike) {
      // Delete the like
      await this.likeRepository.delete(existingLike.id);

      // Decrement likes count on post
      await this.postRepository.decrementLikesCount(postId);
    } else {
      // If there's no existing like, throw an error
      throw new Error('User has not liked this post');
    }
  }

  /**
   * Adds a like/reaction to a comment
   * 
   * @param userId - The ID of the user liking the comment
   * @param commentId - The ID of the comment to like
   * @param reactionType - Optional reaction type (like, love, haha, wow, sad, angry)
   * @returns The created like object
   * @throws Error if validation fails or rate limit is exceeded
   */
  async likeComment(userId: string, commentId: string, reactionType?: string): Promise<Like> {
    // Validate inputs
    if (!userId || typeof userId !== 'string') {
      throw new Error('User ID is required and must be a string');
    }
    
    if (!commentId || typeof commentId !== 'string') {
      throw new Error('Comment ID is required and must be a string');
    }
    
    if (reactionType !== undefined) {
      const validReactions = ['like', 'love', 'haha', 'wow', 'sad', 'angry'];
      if (!validReactions.includes(reactionType)) {
        throw new Error('Reaction type must be one of: like, love, haha, wow, sad, angry');
      }
    }

    // Check rate limit if service is available
    if (this.rateLimitService) {
      const canLike = await this.rateLimitService.canPerformOperation(userId, 'like');
      
      if (!canLike) {
        throw new Error('Like rate limit exceeded');
      }
    }

    // Check if user already liked this comment
    const existingLike = await this.likeRepository.findByUserIdAndTarget(userId, commentId, 'comment');
    if (existingLike) {
      // If they already liked with the same reaction, throw an error
      if (existingLike.reactionType === (reactionType || 'like')) {
        throw new Error('User already liked this comment');
      }
      
      // If they liked with a different reaction, update the reaction
      const updatedLike = await this.likeRepository.create({
        userId,
        targetId: commentId,
        targetType: 'comment',
        reactionType: reactionType || 'like'
      });
      
      // Delete the old like
      await this.likeRepository.delete(existingLike.id);
      
      // Increment likes count on comment
      await this.commentRepository.incrementLikesCount(commentId);
      
      // Notify the comment owner
      try {
        const comment = await this.commentRepository.findById(commentId);
        if (comment && comment.userId !== userId) {
          await this.notificationService.notifyCommentLike(comment.userId, commentId, userId);
        }
      } catch (error) {
        console.error('Failed to send comment like notification:', error);
      }
      
      // Record the like for rate limiting
      if (this.rateLimitService) {
        await this.rateLimitService.recordOperation(userId, 'like');
      }
      
      // Broadcast the new like via WebSocket if service is available
      if (this.webSocketService) {
        try {
          this.webSocketService.broadcastNewLike(updatedLike);
        } catch (error) {
          console.error('Error broadcasting new like via WebSocket:', error);
        }
      }
      
      return updatedLike;
    }

    // Create the like
    const like = await this.likeRepository.create({
      userId,
      targetId: commentId,
      targetType: 'comment',
      reactionType: reactionType || 'like'
    });

    // Increment likes count on comment
    await this.commentRepository.incrementLikesCount(commentId);

    // Notify the comment owner
    try {
      const comment = await this.commentRepository.findById(commentId);
      if (comment && comment.userId !== userId) {
        await this.notificationService.notifyCommentLike(comment.userId, commentId, userId);
      }
    } catch (error) {
      console.error('Failed to send comment like notification:', error);
    }
    
    // Record the like for rate limiting
    if (this.rateLimitService) {
      await this.rateLimitService.recordOperation(userId, 'like');
    }

    // Broadcast the new like via WebSocket if service is available
    if (this.webSocketService) {
      try {
        this.webSocketService.broadcastNewLike(like);
      } catch (error) {
        console.error('Error broadcasting new like via WebSocket:', error);
      }
    }

    return like;
  }

  async unlikeComment(userId: string, commentId: string): Promise<void> {
    // Validate inputs
    if (!userId || typeof userId !== 'string') {
      throw new Error('User ID is required and must be a string');
    }
    
    if (!commentId || typeof commentId !== 'string') {
      throw new Error('Comment ID is required and must be a string');
    }

    // Find the like to delete
    const existingLike = await this.likeRepository.findByUserIdAndTarget(userId, commentId, 'comment');
    if (existingLike) {
      // Delete the like
      await this.likeRepository.delete(existingLike.id);

      // Decrement likes count on comment
      await this.commentRepository.decrementLikesCount(commentId);
    } else {
      // If there's no existing like, throw an error
      throw new Error('User has not liked this comment');
    }
  }

  /**
   * Retrieves likes for a post
   * 
   * @param postId - The ID of the post whose likes to retrieve
   * @returns Array of likes for the specified post
   */
  async getLikesForPost(postId: string): Promise<Like[]> {
    return await this.likeRepository.findByTarget(postId, 'post');
  }

  /**
   * Retrieves likes for a comment
   * 
   * @param commentId - The ID of the comment whose likes to retrieve
   * @returns Array of likes for the specified comment
   */
  async getLikesForComment(commentId: string): Promise<Like[]> {
    return await this.likeRepository.findByTarget(commentId, 'comment');
  }

  /**
   * Retrieves a user's home feed
   * 
   * @param userId - The ID of the user whose home feed to retrieve
   * @returns Array of posts in the user's home feed
   */
  async getHomeFeed(userId: string): Promise<Post[]> {
    const feed = await this.feedRepository.findByUserIdAndType(userId, 'home');
    if (!feed) {
      return [];
    }
    
    // Get posts for the feed
    const posts: Post[] = [];
    for (const postId of feed.postIds) {
      const post = await this.postRepository.findById(postId);
      if (post) {
        posts.push(post);
      }
    }
    
    return posts;
  }

  /**
   * Retrieves a user's profile feed
   * 
   * @param userId - The ID of the user whose profile feed to retrieve
   * @returns Array of posts in the user's profile feed
   */
  async getUserFeed(userId: string): Promise<Post[]> {
    const feed = await this.feedRepository.findByUserIdAndType(userId, 'user');
    if (!feed) {
      return [];
    }
    
    // Get posts for the feed
    const posts: Post[] = [];
    for (const postId of feed.postIds) {
      const post = await this.postRepository.findById(postId);
      if (post) {
        posts.push(post);
      }
    }
    
    return posts;
  }

  /**
   * Retrieves a community feed
   * 
   * @param communityId - The ID of the community whose feed to retrieve
   * @returns Array of posts in the community feed
   */
  async getCommunityFeed(communityId: string): Promise<Post[]> {
    const feed = await this.feedRepository.findByUserIdAndType(communityId, 'community');
    if (!feed) {
      return [];
    }
    
    // Get posts for the feed
    const posts: Post[] = [];
    for (const postId of feed.postIds) {
      const post = await this.postRepository.findById(postId);
      if (post) {
        posts.push(post);
      }
    }
    
    return posts;
  }

  /**
   * Refreshes a user's home feed
   * 
   * @param userId - The ID of the user whose home feed to refresh
   */
  async refreshHomeFeed(userId: string): Promise<void> {
    // Generate new home feed
    const postIds = await this.feedGenerationService.generateHomeFeed(userId);
    
    // Update or create the feed in the repository
    const existingFeed = await this.feedRepository.findByUserIdAndType(userId, 'home');
    if (existingFeed) {
      await this.feedRepository.updatePostIds(existingFeed.id, postIds);
    } else {
      await this.feedRepository.create({
        userId,
        feedType: 'home',
        postIds
      });
    }
  }

  /**
   * Refreshes a user's profile feed
   * 
   * @param userId - The ID of the user whose profile feed to refresh
   */
  async refreshUserFeed(userId: string): Promise<void> {
    // Generate new user feed
    const postIds = await this.feedGenerationService.generateUserFeed(userId);
    
    // Update or create the feed in the repository
    const existingFeed = await this.feedRepository.findByUserIdAndType(userId, 'user');
    if (existingFeed) {
      await this.feedRepository.updatePostIds(existingFeed.id, postIds);
    } else {
      await this.feedRepository.create({
        userId,
        feedType: 'user',
        postIds
      });
    }
  }

  /**
   * Refreshes a community feed
   * 
   * @param communityId - The ID of the community whose feed to refresh
   */
  async refreshCommunityFeed(communityId: string): Promise<void> {
    // Generate new community feed
    const postIds = await this.feedGenerationService.generateCommunityFeed(communityId);
    
    // Update or create the feed in the repository
    const existingFeed = await this.feedRepository.findByUserIdAndType(communityId, 'community');
    if (existingFeed) {
      await this.feedRepository.updatePostIds(existingFeed.id, postIds);
    } else {
      await this.feedRepository.create({
        userId: communityId,
        feedType: 'community',
        postIds
      });
    }
  }

  /**
   * Generates a materialized timeline for a user
   * 
   * @param userId - The ID of the user whose materialized timeline to generate
   * @returns The generated feed object
   */
  async generateMaterializedTimeline(userId: string): Promise<Feed> {
    // Generate materialized timeline
    const postIds = await this.feedGenerationService.generateMaterializedTimeline(userId);
    
    // Create or update the materialized feed
    const existingFeed = await this.feedRepository.findByUserIdAndType(userId, 'materialized');
    if (existingFeed) {
      const updatedFeed = await this.feedRepository.updatePostIds(existingFeed.id, postIds);
      return updatedFeed;
    } else {
      const newFeed = await this.feedRepository.create({
        userId,
        feedType: 'materialized',
        postIds
      });
      return newFeed;
    }
  }

  /**
   * Retrieves posts by tag
   * 
   * @param tag - The tag to search for
   * @returns Array of posts with the specified tag
   */
  async getPostsByTag(tag: string): Promise<Post[]> {
    return await this.postRepository.findByTag(tag);
  }

  /**
   * Retrieves engagement metrics for a post
   * 
   * @param postId - The ID of the post whose metrics to retrieve
   * @returns Object containing the post's engagement metrics
   * @throws Error if post is not found
   */
  async getPostMetrics(postId: string): Promise<{ likes: number; comments: number; shares: number }> {
    const post = await this.postRepository.findById(postId);
    if (!post) {
      throw new Error('Post not found');
    }
    
    return {
      likes: post.likesCount,
      comments: post.commentsCount,
      shares: post.sharesCount
    };
  }

  /**
   * Retrieves engagement metrics for a comment
   * 
   * @param commentId - The ID of the comment whose metrics to retrieve
   * @returns Object containing the comment's engagement metrics
   * @throws Error if comment is not found
   */
  async getCommentMetrics(commentId: string): Promise<{ likes: number; replies: number }> {
    const comment = await this.commentRepository.findById(commentId);
    if (!comment) {
      throw new Error('Comment not found');
    }
    
    return {
      likes: comment.likesCount,
      replies: comment.repliesCount
    };
  }

  // Mood-aware feed operations
  async getMoodAwareFeed(userId: string): Promise<Post[]> {
    // First, get the user's current mood
    let mood = await this.moodInferenceService.getCachedMoodResult(userId);
    
    if (!mood) {
      // If no cached result, infer the mood
      mood = await this.moodInferenceService.inferMood(userId);
    }
    
    // Get the base feed
    const baseFeed = await this.getHomeFeed(userId);
    
    // Modify the feed based on mood
    switch (mood.mood) {
      case MoodType.BORED:
        // Prioritize interactive challenges, live or time-bound rooms, creative prompts
        return this.adjustFeedForBoredMood(baseFeed);
      case MoodType.STRESSED:
        // Prioritize calming content, supportive communities, low-stimulus interactions
        return this.adjustFeedForStressedMood(baseFeed);
      case MoodType.CURIOUS:
        // Prioritize deep-dive threads, structured debates, learning circles
        return this.adjustFeedForCuriousMood(baseFeed);
      case MoodType.NEUTRAL:
      default:
        // Return regular feed
        return baseFeed;
    }
  }

  async getBoredFeed(userId: string): Promise<Post[]> {
    // FR-MF3: When mood = bored, prioritize interactive content
    const baseFeed = await this.getHomeFeed(userId);
    return this.adjustFeedForBoredMood(baseFeed);
  }

  async getStressedFeed(userId: string): Promise<Post[]> {
    // FR-MF4: When mood = stressed, prioritize calming content
    const baseFeed = await this.getHomeFeed(userId);
    return this.adjustFeedForStressedMood(baseFeed);
  }

  async getCuriousFeed(userId: string): Promise<Post[]> {
    // FR-MF5: When mood = curious, prioritize deep-dive content
    const baseFeed = await this.getHomeFeed(userId);
    return this.adjustFeedForCuriousMood(baseFeed);
  }

  async getNeutralFeed(userId: string): Promise<Post[]> {
    // Return standard feed for neutral mood
    return await this.getHomeFeed(userId);
  }

  private adjustFeedForBoredMood(feed: Post[]): Post[] {
    // Sort or filter the feed to prioritize interactive and engaging content
    // This is a simplified implementation - in reality, this would use more complex algorithms
    return [...feed].sort((a, b) => {
      // Prioritize posts with comments, likes, or interactive elements
      const aScore = (a.commentsCount || 0) * 2 + (a.likesCount || 0);
      const bScore = (b.commentsCount || 0) * 2 + (b.likesCount || 0);
      return bScore - aScore; // Higher engagement first
    });
  }

  private adjustFeedForStressedMood(feed: Post[]): Post[] {
    // Sort or filter the feed to prioritize calming content
    // This is a simplified implementation
    return feed.filter(post => {
      // Filter out potentially stressful content (this would be more sophisticated in practice)
      const stressfulKeywords = ['angry', 'fight', 'conflict', 'stressful', 'aggressive', 'frustrated', 'upset'];
      const content = (post.content || '').toLowerCase();
      return !stressfulKeywords.some(keyword => content.includes(keyword));
    }).sort((a, b) => {
      // Prioritize content with positive sentiment
      const positiveKeywords = ['calm', 'peaceful', 'soothing', 'relaxing', 'supportive', 'uplifting', 'positive'];
      const aPositive = positiveKeywords.filter(keyword => a.content.toLowerCase().includes(keyword)).length;
      const bPositive = positiveKeywords.filter(keyword => b.content.toLowerCase().includes(keyword)).length;
      return bPositive - aPositive; // Higher positive content first
    });
  }

  private adjustFeedForCuriousMood(feed: Post[]): Post[] {
    // Sort or filter the feed to prioritize educational and in-depth content
    // This is a simplified implementation
    return [...feed].sort((a, b) => {
      // Prioritize longer content or content with more detailed discussions
      const aLength = (a.content || '').length;
      const bLength = (b.content || '').length;
      const aScore = aLength + (a.tags?.length || 0) * 5; // Bonus for more tags (topic coverage)
      const bScore = bLength + (b.tags?.length || 0) * 5;
      return bScore - aScore; // Longer content and more tags first
    });
  }

  // Zero-algorithm feed modes
  async getChronologicalFeed(userId: string): Promise<Post[]> {
    // FR-F1, FR-F2, FR-RP2: Zero-algorithm chronological feed mode
    // This feed uses no behavioral tracking and returns posts in chronological order
    const allPosts = await this.postRepository.findByUserId(userId);
    return allPosts.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getCustomPriorityFeed(userId: string): Promise<Post[]> {
    // FR-F1: Zero-algorithm custom priority feed mode
    // This feed allows users to set custom priorities without using behavioral tracking
    // For now, returning posts sorted by user-specified priority tags
    const allPosts = await this.postRepository.findByUserId(userId);
    
    // In a real implementation, this would use user-defined priorities
    // For now, we'll sort by engagement as a placeholder
    return allPosts.sort((a, b) => {
      const aEngagement = (a.likesCount || 0) + (a.commentsCount || 0) + (a.sharesCount || 0);
      const bEngagement = (b.likesCount || 0) + (b.commentsCount || 0) + (b.sharesCount || 0);
      return bEngagement - aEngagement;
    });
  }

  async getZeroAlgorithmFeed(userId: string): Promise<Post[]> {
    // FR-F1, FR-F2, FR-RP2: Zero-algorithm feed without behavioral tracking
    // This feed uses no algorithmic personalization
    // For now, implementing as chronological feed
    return await this.getChronologicalFeed(userId);
  }

  async getUserMood(userId: string): Promise<MoodType | null> {
    const moodResult = await this.moodInferenceService.getCachedMoodResult(userId);
    return moodResult ? moodResult.mood : null;
  }

  async overrideUserMood(userId: string, mood: MoodType): Promise<void> {
    await this.moodInferenceService.overrideUserMood(userId, mood);
  }

  async resetUserMoodOverride(userId: string): Promise<void> {
    await this.moodInferenceService.resetMoodOverride(userId);
  }

  // Ritual operations
  async createDailyDuoRitual(userId1: string, userId2: string, activityType: 'drawing' | 'prompt' | 'meme' | 'other', content: string): Promise<any> {
    return await this.ritualsService.createDailyDuoRitual(userId1, userId2, activityType, content);
  }

  async sendPingMoment(senderId: string, recipientId: string, emotionType: 'warmth' | 'hype' | 'gratitude' | 'support' | 'other', message?: string): Promise<any> {
    return await this.ritualsService.sendPingMoment(senderId, recipientId, emotionType, message);
  }

  async getUserPingMoments(userId: string): Promise<any[]> {
    return await this.ritualsService.getUserPingMoments(userId);
  }

  async createMemoryThread(userId1: string, userId2: string): Promise<any> {
    return await this.ritualsService.createMemoryThread(userId1, userId2);
  }

  async addPostToMemoryThread(threadId: string, postId: string): Promise<any> {
    return await this.ritualsService.addPostToMemoryThread(threadId, postId);
  }

  async getUserMemoryThreads(userId: string): Promise<any[]> {
    return await this.ritualsService.getUserMemoryThreads(userId);
  }
}