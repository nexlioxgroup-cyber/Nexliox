import { SocialFeedServiceImpl } from '../../src/application/services/SocialFeedServiceImpl';
import { Post } from '../../src/domain/models/Post';
import { Comment } from '../../src/domain/models/Comment';
import { MoodInferenceService, MoodInferenceData, MoodInferenceResult, MoodType } from '../../src/application/services/MoodInferenceService';
import { RitualsService } from '../../src/application/services/RitualsService';
import { Like } from '../../src/domain/models/Like';
import { PostRepository } from '../../src/domain/repositories/PostRepository';
import { CommentRepository } from '../../src/domain/repositories/CommentRepository';
import { LikeRepository } from '../../src/domain/repositories/LikeRepository';
import { FeedRepository } from '../../src/domain/repositories/FeedRepository';
import { NotificationService } from '../../src/infrastructure/services/NotificationService';
import { FeedGenerationService } from '../../src/infrastructure/services/FeedGenerationService';

// Mock repository implementations for e2e test
class MockPostRepository implements PostRepository {
  private posts: Post[] = [];

  async create(post: Omit<Post, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt' | 'likesCount' | 'commentsCount' | 'sharesCount'>): Promise<Post> {
    const newPost: Post = {
      id: `post-${this.posts.length + 1}`,
      userId: post.userId,
      content: post.content,
      mediaUrls: post.mediaUrls,
      visibility: post.visibility || 'public',
      tags: post.tags,
      likesCount: 0,
      commentsCount: 0,
      sharesCount: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.posts.push(newPost);
    return newPost;
  }

  async findById(id: string): Promise<Post | null> {
    return this.posts.find(p => p.id === id) || null;
  }

  async findByUserId(userId: string): Promise<Post[]> {
    return this.posts.filter(p => p.userId === userId);
  }

  async findByUserIdWithPagination(userId: string, limit: number, offset: number): Promise<Post[]> {
    const userPosts = this.posts.filter(p => p.userId === userId);
    return userPosts.slice(offset, offset + limit);
  }

  async update(id: string, updates: Partial<Post>): Promise<Post> {
    const post = this.posts.find(p => p.id === id);
    if (!post) throw new Error('Post not found');
    
    Object.assign(post, updates);
    post.updatedAt = new Date();
    return post;
  }

  async delete(id: string): Promise<void> {
    const index = this.posts.findIndex(p => p.id === id);
    if (index !== -1) {
      this.posts.splice(index, 1);
    }
  }

  async findAll(limit: number, offset: number): Promise<Post[]> {
    return this.posts.slice(offset, offset + limit);
  }

  async findByTag(tag: string): Promise<Post[]> {
    return this.posts.filter(p => p.tags && p.tags.includes(tag));
  }

  async incrementLikesCount(id: string): Promise<void> {
    const post = this.posts.find(p => p.id === id);
    if (post) {
      post.likesCount = (post.likesCount || 0) + 1;
    }
  }

  async decrementLikesCount(id: string): Promise<void> {
    const post = this.posts.find(p => p.id === id);
    if (post && post.likesCount && post.likesCount > 0) {
      post.likesCount = post.likesCount - 1;
    }
  }

  async incrementCommentsCount(id: string): Promise<void> {
    const post = this.posts.find(p => p.id === id);
    if (post) {
      post.commentsCount = (post.commentsCount || 0) + 1;
    }
  }

  async decrementCommentsCount(id: string): Promise<void> {
    const post = this.posts.find(p => p.id === id);
    if (post && post.commentsCount && post.commentsCount > 0) {
      post.commentsCount = post.commentsCount - 1;
    }
  }

  async incrementSharesCount(id: string): Promise<void> {
    const post = this.posts.find(p => p.id === id);
    if (post) {
      post.sharesCount = (post.sharesCount || 0) + 1;
    }
  }

  async decrementSharesCount(id: string): Promise<void> {
    const post = this.posts.find(p => p.id === id);
    if (post && post.sharesCount && post.sharesCount > 0) {
      post.sharesCount = post.sharesCount - 1;
    }
  }
}

class MockCommentRepository implements CommentRepository {
  private comments: Comment[] = [];

  async create(comment: Omit<Comment, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt' | 'likesCount' | 'repliesCount'>): Promise<Comment> {
    const newComment: Comment = {
      id: `comment-${this.comments.length + 1}`,
      postId: comment.postId,
      userId: comment.userId,
      content: comment.content,
      parentCommentId: comment.parentCommentId,
      likesCount: 0,
      repliesCount: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.comments.push(newComment);
    return newComment;
  }

  async findById(id: string): Promise<Comment | null> {
    return this.comments.find(c => c.id === id) || null;
  }

  async findByPostId(postId: string): Promise<Comment[]> {
    return this.comments.filter(c => c.postId === postId);
  }

  async findByUserId(userId: string): Promise<Comment[]> {
    return this.comments.filter(c => c.userId === userId);
  }

  async findByParentCommentId(parentCommentId: string): Promise<Comment[]> {
    return this.comments.filter(c => c.parentCommentId === parentCommentId);
  }

  async update(id: string, updates: Partial<Comment>): Promise<Comment> {
    const comment = this.comments.find(c => c.id === id);
    if (!comment) throw new Error('Comment not found');
    
    Object.assign(comment, updates);
    comment.updatedAt = new Date();
    return comment;
  }

  async delete(id: string): Promise<void> {
    const index = this.comments.findIndex(c => c.id === id);
    if (index !== -1) {
      this.comments.splice(index, 1);
    }
  }

  async incrementLikesCount(id: string): Promise<void> {
    const comment = this.comments.find(c => c.id === id);
    if (comment) {
      comment.likesCount = (comment.likesCount || 0) + 1;
    }
  }

  async decrementLikesCount(id: string): Promise<void> {
    const comment = this.comments.find(c => c.id === id);
    if (comment && comment.likesCount && comment.likesCount > 0) {
      comment.likesCount = comment.likesCount - 1;
    }
  }

  async incrementRepliesCount(id: string): Promise<void> {
    const comment = this.comments.find(c => c.id === id);
    if (comment) {
      comment.repliesCount = (comment.repliesCount || 0) + 1;
    }
  }

  async decrementRepliesCount(id: string): Promise<void> {
    const comment = this.comments.find(c => c.id === id);
    if (comment && comment.repliesCount && comment.repliesCount > 0) {
      comment.repliesCount = comment.repliesCount - 1;
    }
  }

  // Advanced comment methods
  async addLikeReason(id: string, reason: string): Promise<any> {
    // Mock implementation
    const comment = this.comments.find(c => c.id === id);
    if (!comment) throw new Error('Comment not found');
    return {
      ...comment,
      likeReason: reason,
      likeReasonsCount: ((comment as any).likeReasonsCount || 0) + 1
    };
  }

  async addDislikeReason(id: string, reason: string): Promise<any> {
    // Mock implementation
    const comment = this.comments.find(c => c.id === id);
    if (!comment) throw new Error('Comment not found');
    return {
      ...comment,
      dislikeReason: reason,
      dislikeReasonsCount: ((comment as any).dislikeReasonsCount || 0) + 1
    };
  }

  async addOpinion(id: string, opinion: string): Promise<any> {
    // Mock implementation
    const comment = this.comments.find(c => c.id === id);
    if (!comment) throw new Error('Comment not found');
    return {
      ...comment,
      opinion: opinion,
      opinionsCount: ((comment as any).opinionsCount || 0) + 1
    };
  }

  async getAdvancedCommentById(id: string): Promise<any | null> {
    const comment = this.comments.find(c => c.id === id);
    if (!comment) return null;
    return {
      ...comment,
      likeReason: (comment as any).likeReason || undefined,
      dislikeReason: (comment as any).dislikeReason || undefined,
      opinion: (comment as any).opinion || undefined,
      likeReasonsCount: (comment as any).likeReasonsCount || 0,
      dislikeReasonsCount: (comment as any).dislikeReasonsCount || 0,
      opinionsCount: (comment as any).opinionsCount || 0
    };
  }
}

class MockLikeRepository implements LikeRepository {
  private likes: Like[] = [];

  async create(like: Omit<Like, 'id' | 'createdAt'>): Promise<Like> {
    const newLike: Like = {
      id: `like-${this.likes.length + 1}`,
      userId: like.userId,
      targetId: like.targetId,
      targetType: like.targetType,
      reactionType: like.reactionType || 'like',
      createdAt: new Date()
    };
    this.likes.push(newLike);
    return newLike;
  }

  async findByUserIdAndTarget(userId: string, targetId: string, targetType: string): Promise<Like | null> {
    return this.likes.find(l => l.userId === userId && l.targetId === targetId && l.targetType === targetType) || null;
  }

  async findByTarget(targetId: string, targetType: string): Promise<Like[]> {
    return this.likes.filter(l => l.targetId === targetId && l.targetType === targetType);
  }

  async delete(id: string): Promise<void> {
    const index = this.likes.findIndex(l => l.id === id);
    if (index !== -1) {
      this.likes.splice(index, 1);
    }
  }

  async deleteByUserAndTarget(userId: string, targetId: string, targetType: string): Promise<void> {
    const index = this.likes.findIndex(l => l.userId === userId && l.targetId === targetId && l.targetType === targetType);
    if (index !== -1) {
      this.likes.splice(index, 1);
    }
  }
}

class MockFeedRepository implements FeedRepository {
  async findByUserIdAndType(userId: string, feedType: string): Promise<any | null> {
    return null;
  }

  async create(feed: any): Promise<any> {
    return feed;
  }

  async update(id: string, updates: Partial<any>): Promise<any> {
    return updates;
  }

  async updatePostIds(id: string, postIds: string[]): Promise<any> {
    return { id, postIds };
  }

  async delete(id: string): Promise<void> {
    // Mock implementation
  }
}

class MockNotificationService implements NotificationService {
  async notifyComment(userId: string, postId: string, commenterId: string, comment: string): Promise<void> {
    // Mock implementation
  }

  async notifyPostLike(userId: string, postId: string, likerId: string): Promise<void> {
    // Mock implementation
  }

  async notifyCommentLike(userId: string, commentId: string, likerId: string): Promise<void> {
    // Mock implementation
  }

  async notifyPostMention(userId: string, postId: string, mentionerId: string): Promise<void> {
    // Mock implementation
  }

  async notifyCommentMention(userId: string, commentId: string, mentionerId: string): Promise<void> {
    // Mock implementation
  }

  async notifyCommentLikeReason(userId: string, commentId: string, likerId: string, reason: string): Promise<void> {
    // Mock implementation
  }

  async notifyCommentDislikeReason(userId: string, commentId: string, likerId: string, reason: string): Promise<void> {
    // Mock implementation
  }

  async notifyCommentOpinion(userId: string, commentId: string, opinionatorId: string, opinion: string): Promise<void> {
    // Mock implementation
  }
}

// Create a mock class that provides the necessary methods
class MockMoodInferenceService {
  async inferMood(userId: string): Promise<MoodInferenceResult> {
    return {
      mood: MoodType.NEUTRAL,
      confidence: 80,
      timestamp: new Date()
    };
  }

  async updateUserInteractionData(userId: string, interactionData: Partial<MoodInferenceData>): Promise<void> {
    // Mock implementation
  }

  async getCachedMoodResult(userId: string): Promise<MoodInferenceResult | null> {
    return null;
  }

  async overrideUserMood(userId: string, mood: MoodType): Promise<void> {
    // Mock implementation
  }

  async hasMoodOverride(userId: string): Promise<boolean> {
    return false;
  }

  async getOverriddenMood(userId: string): Promise<MoodType | null> {
    return null;
  }

  async resetMoodOverride(userId: string): Promise<void> {
    // Mock implementation
  }
}

class MockRitualsService {
  async createDailyDuoRitual(userId1: string, userId2: string, activityType: any, content: string): Promise<any> {
    return {};
  }

  async sendPingMoment(senderId: string, recipientId: string, emotionType: any, message?: string): Promise<any> {
    return {};
  }

  async getUserPingMoments(userId: string): Promise<any[]> {
    return [];
  }

  async createMemoryThread(userId1: string, userId2: string): Promise<any> {
    return {};
  }

  async addPostToMemoryThread(threadId: string, postId: string): Promise<any> {
    return {};
  }

  async getUserMemoryThreads(userId: string): Promise<any[]> {
    return [];
  }
}

class MockFeedGenerationService implements FeedGenerationService {
  async generateHomeFeed(userId: string): Promise<string[]> {
    // Mock implementation - return some post IDs
    return ['post-1', 'post-2', 'post-3'];
  }

  async generateUserFeed(userId: string): Promise<string[]> {
    // Mock implementation - return some post IDs
    return ['post-1'];
  }

  async generateCommunityFeed(communityId: string): Promise<string[]> {
    // Mock implementation - return some post IDs
    return ['post-1', 'post-2', 'post-3'];
  }

  async generateMaterializedTimeline(userId: string): Promise<string[]> {
    // Mock implementation - return some post IDs
    return ['post-1', 'post-2', 'post-3'];
  }
  
  async generateChronologicalFeed(userId: string): Promise<string[]> {
    // Mock implementation - return some post IDs
    return ['post-1', 'post-2', 'post-3'];
  }
  
  async generateCustomPriorityFeed(userId: string): Promise<string[]> {
    // Mock implementation - return some post IDs
    return ['post-1', 'post-2', 'post-3'];
  }
  
  async generateZeroAlgorithmFeed(userId: string): Promise<string[]> {
    // Mock implementation - return some post IDs
    return ['post-1', 'post-2', 'post-3'];
  }
}

describe('Social Feed Service End-to-End Flow', () => {
  let socialFeedService: SocialFeedServiceImpl;
  let mockPostRepository: MockPostRepository;
  let mockCommentRepository: MockCommentRepository;
  let mockLikeRepository: MockLikeRepository;
  let mockFeedRepository: MockFeedRepository;
  let mockNotificationService: MockNotificationService;
  let mockFeedGenerationService: MockFeedGenerationService;

  beforeEach(() => {
    mockPostRepository = new MockPostRepository();
    mockCommentRepository = new MockCommentRepository();
    mockLikeRepository = new MockLikeRepository();
    mockFeedRepository = new MockFeedRepository();
    mockNotificationService = new MockNotificationService();
    mockFeedGenerationService = new MockFeedGenerationService();
    const mockMoodInferenceService = new MockMoodInferenceService();
    const mockRitualsService = new MockRitualsService();

    socialFeedService = new SocialFeedServiceImpl(
      mockPostRepository,
      mockCommentRepository,
      mockLikeRepository,
      mockFeedRepository,
      mockNotificationService,
      mockFeedGenerationService,
      mockMoodInferenceService,
      mockRitualsService
    );
  });

  describe('Social Interaction Flow', () => {
    it('should complete the full social interaction flow', async () => {
      const userId1 = 'user-1';
      const userId2 = 'user-2';

      // Step 1: Create a post
      const post = await socialFeedService.createPost(
        userId1,
        'This is my first post!',
        ['https://example.com/image.jpg'],
        'public',
        ['first', 'post']
      );
      expect(post).toBeDefined();
      expect(post.userId).toBe(userId1);
      expect(post.content).toBe('This is my first post!');
      expect(post.mediaUrls).toEqual(['https://example.com/image.jpg']);
      expect(post.tags).toEqual(['first', 'post']);
      expect(post.likesCount).toBe(0);
      expect(post.commentsCount).toBe(0);

      // Step 2: Like the post
      const like = await socialFeedService.likePost(userId2, post.id);
      expect(like).toBeDefined();
      expect(like.userId).toBe(userId2);
      expect(like.targetId).toBe(post.id);
      expect(like.targetType).toBe('post');

      // Verify post likes count was incremented
      const updatedPost = await mockPostRepository.findById(post.id);
      expect(updatedPost).toBeDefined();
      expect(updatedPost?.likesCount).toBe(1);

      // Step 3: Comment on the post
      const comment = await socialFeedService.createComment(
        post.id,
        userId2,
        'Great post! Looking forward to more content.'
      );
      expect(comment).toBeDefined();
      expect(comment.postId).toBe(post.id);
      expect(comment.userId).toBe(userId2);
      expect(comment.content).toBe('Great post! Looking forward to more content.');

      // Verify post comments count was incremented
      const updatedPost2 = await mockPostRepository.findById(post.id);
      expect(updatedPost2).toBeDefined();
      expect(updatedPost2?.commentsCount).toBe(1);

      // Step 4: Like the comment
      const commentLike = await socialFeedService.likeComment(userId1, comment.id);
      expect(commentLike).toBeDefined();
      expect(commentLike.userId).toBe(userId1);
      expect(commentLike.targetId).toBe(comment.id);
      expect(commentLike.targetType).toBe('comment');

      // Verify comment likes count was incremented
      const updatedComment = await mockCommentRepository.findById(comment.id);
      expect(updatedComment).toBeDefined();
      expect(updatedComment?.likesCount).toBe(1);

      // Step 5: Reply to the comment
      const reply = await socialFeedService.createComment(
        post.id,
        userId1,
        'Thanks for the feedback!',
        comment.id
      );
      expect(reply).toBeDefined();
      expect(reply.postId).toBe(post.id);
      expect(reply.userId).toBe(userId1);
      expect(reply.content).toBe('Thanks for the feedback!');
      expect(reply.parentCommentId).toBe(comment.id);

      // Verify comment replies count was incremented
      const updatedComment2 = await mockCommentRepository.findById(comment.id);
      expect(updatedComment2).toBeDefined();
      expect(updatedComment2?.repliesCount).toBe(1);

      // Step 6: Unlike the post
      await socialFeedService.unlikePost(userId2, post.id);

      // Verify post likes count was decremented
      const updatedPost3 = await mockPostRepository.findById(post.id);
      expect(updatedPost3).toBeDefined();
      expect(updatedPost3?.likesCount).toBe(0);

      // Step 7: Get post metrics
      const postMetrics = await socialFeedService.getPostMetrics(post.id);
      expect(postMetrics).toBeDefined();
      expect(postMetrics.likes).toBe(0);
      expect(postMetrics.comments).toBe(2); // 1 original comment + 1 reply
      expect(postMetrics.shares).toBe(0);

      // Step 8: Get comment metrics
      const commentMetrics = await socialFeedService.getCommentMetrics(comment.id);
      expect(commentMetrics).toBeDefined();
      expect(commentMetrics.likes).toBe(1);
      expect(commentMetrics.replies).toBe(1);

      // Step 9: Get home feed
      const homeFeed = await socialFeedService.getHomeFeed(userId1);
      expect(homeFeed).toBeDefined();
      expect(Array.isArray(homeFeed)).toBe(true);
    });

    it('should prevent duplicate likes', async () => {
      const userId = 'user-1';
      const post = await socialFeedService.createPost(
        userId,
        'This is my post!',
        undefined,
        'public'
      );

      // Like the post
      await socialFeedService.likePost(userId, post.id);

      // Try to like the same post again - should throw an error
      await expect(socialFeedService.likePost(userId, post.id)).rejects.toThrow('User already liked this post');

      // Verify post likes count is still 1
      const updatedPost = await mockPostRepository.findById(post.id);
      expect(updatedPost).toBeDefined();
      expect(updatedPost?.likesCount).toBe(1);
    });

    it('should handle unlike when not liked', async () => {
      const userId = 'user-1';
      const post = await socialFeedService.createPost(
        userId,
        'This is my post!',
        undefined,
        'public'
      );

      // Try to unlike a post that hasn't been liked - should throw an error
      await expect(socialFeedService.unlikePost(userId, post.id)).rejects.toThrow('User has not liked this post');

      // Verify post likes count is still 0
      const updatedPost = await mockPostRepository.findById(post.id);
      expect(updatedPost).toBeDefined();
      expect(updatedPost?.likesCount).toBe(0);
    });
  });
});