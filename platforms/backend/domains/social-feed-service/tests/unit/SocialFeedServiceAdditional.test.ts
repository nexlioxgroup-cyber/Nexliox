import { SocialFeedServiceImpl } from '../../src/application/services/SocialFeedServiceImpl';
import { Post } from '../../src/domain/models/Post';
import { Comment } from '../../src/domain/models/Comment';
import { Like } from '../../src/domain/models/Like';
import { Feed } from '../../src/domain/models/Feed';
import { PostRepository } from '../../src/domain/repositories/PostRepository';
import { CommentRepository } from '../../src/domain/repositories/CommentRepository';
import { LikeRepository } from '../../src/domain/repositories/LikeRepository';
import { FeedRepository } from '../../src/domain/repositories/FeedRepository';
import { NotificationService } from '../../src/infrastructure/services/NotificationService';
import { FeedGenerationService } from '../../src/infrastructure/services/FeedGenerationService';

// Mock repository implementations
class MockPostRepository implements PostRepository {
  private posts: Post[] = [];

  async create(post: Omit<Post, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt' | 'likesCount' | 'commentsCount' | 'sharesCount'>): Promise<Post> {
    const newPost: Post = {
      id: `post-${this.posts.length + 1}`,
      userId: post.userId,
      content: post.content,
      mediaUrls: post.mediaUrls || [],
      visibility: post.visibility || 'public',
      tags: post.tags || [],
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

  async findAll(limit: number, offset: number): Promise<Post[]> {
    return this.posts.slice(offset, offset + limit);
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
      parentCommentId: comment.parentCommentId,
      content: comment.content,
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
    const comment = this.comments.find(c => c.id === id);
    if (comment) {
      (comment as any).likeReason = reason;
      (comment as any).likeReasonsCount = ((comment as any).likeReasonsCount || 0) + 1;
      return comment;
    }
    throw new Error('Comment not found');
  }

  async addDislikeReason(id: string, reason: string): Promise<any> {
    const comment = this.comments.find(c => c.id === id);
    if (comment) {
      (comment as any).dislikeReason = reason;
      (comment as any).dislikeReasonsCount = ((comment as any).dislikeReasonsCount || 0) + 1;
      return comment;
    }
    throw new Error('Comment not found');
  }

  async addOpinion(id: string, opinion: string): Promise<any> {
    const comment = this.comments.find(c => c.id === id);
    if (comment) {
      (comment as any).opinion = opinion;
      (comment as any).opinionsCount = ((comment as any).opinionsCount || 0) + 1;
      return comment;
    }
    throw new Error('Comment not found');
  }

  async getAdvancedCommentById(id: string): Promise<any> {
    return this.comments.find(c => c.id === id) || null;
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
  private feeds: Feed[] = [];

  async create(feed: Omit<Feed, 'id' | 'lastUpdated'>): Promise<Feed> {
    const newFeed: Feed = {
      id: `feed-${this.feeds.length + 1}`,
      userId: feed.userId,
      feedType: feed.feedType as 'home' | 'user' | 'community' | 'materialized',
      postIds: feed.postIds || [],
      lastUpdated: new Date()
    };
    this.feeds.push(newFeed);
    return newFeed;
  }

  async findByUserIdAndType(userId: string, feedType: string): Promise<Feed | null> {
    return this.feeds.find(f => f.userId === userId && f.feedType === feedType) || null;
  }

  async update(id: string, updates: Partial<Feed>): Promise<Feed> {
    const feed = this.feeds.find(f => f.id === id);
    if (!feed) throw new Error('Feed not found');
    
    Object.assign(feed, updates);
    feed.lastUpdated = new Date();
    return feed;
  }

  async updatePostIds(id: string, postIds: string[]): Promise<Feed> {
    const feed = this.feeds.find(f => f.id === id);
    if (!feed) throw new Error('Feed not found');
    
    feed.postIds = postIds;
    feed.lastUpdated = new Date();
    return feed;
  }

  async delete(id: string): Promise<void> {
    const index = this.feeds.findIndex(f => f.id === id);
    if (index !== -1) {
      this.feeds.splice(index, 1);
    }
  }
}

class MockNotificationService implements NotificationService {
  async notifyPostLike(userId: string, postId: string, likerId: string): Promise<void> {
    // Mock implementation
  }

  async notifyComment(userId: string, postId: string, commenterId: string, comment: string): Promise<void> {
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

class MockFeedGenerationService implements FeedGenerationService {
  async generateHomeFeed(userId: string): Promise<string[]> {
    // Mock implementation - return some post IDs
    return ['post-1', 'post-2'];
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
}

describe('SocialFeedService Additional Tests', () => {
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
    
    socialFeedService = new SocialFeedServiceImpl(
      mockPostRepository,
      mockCommentRepository,
      mockLikeRepository,
      mockFeedRepository,
      mockNotificationService,
      mockFeedGenerationService
    );
  });

  describe('updateComment', () => {
    it('should update a comment with valid data', async () => {
      // Create a post first
      const post = await socialFeedService.createPost('user-1', 'This is a test post');
      
      // Create a comment
      const comment = await socialFeedService.createComment(post.id, 'user-2', 'This is a test comment');
      
      // Update the comment
      const updatedComment = await socialFeedService.updateComment(comment.id, {
        content: 'This is an updated comment'
      });
      
      expect(updatedComment).toBeDefined();
      expect(updatedComment.content).toBe('This is an updated comment');
    });

    it('should throw an error when trying to update a non-existent comment', async () => {
      await expect(socialFeedService.updateComment('non-existent-id', {
        content: 'Updated content'
      })).rejects.toThrow('Comment not found');
    });
  });

  describe('deleteComment', () => {
    it('should delete a comment successfully', async () => {
      // Create a post first
      const post = await socialFeedService.createPost('user-1', 'This is a test post');
      
      // Create a comment
      const comment = await socialFeedService.createComment(post.id, 'user-2', 'This is a test comment');
      
      // Delete the comment
      await socialFeedService.deleteComment(comment.id);
      
      // Verify the comment was deleted
      const deletedComment = await mockCommentRepository.findById(comment.id);
      expect(deletedComment).toBeNull();
    });

    it('should throw an error when trying to delete a non-existent comment', async () => {
      await expect(socialFeedService.deleteComment('non-existent-id'))
        .rejects.toThrow('Comment not found');
    });
  });

  describe('likeComment', () => {
    it('should create a like for a comment', async () => {
      // Create a post first
      const post = await socialFeedService.createPost('user-1', 'This is a test post');
      
      // Create a comment
      const comment = await socialFeedService.createComment(post.id, 'user-2', 'This is a test comment');
      
      // Like the comment
      const like = await socialFeedService.likeComment('user-3', comment.id);
      
      expect(like).toBeDefined();
      expect(like.userId).toBe('user-3');
      expect(like.targetId).toBe(comment.id);
      expect(like.targetType).toBe('comment');
    });

    it('should throw an error when trying to like the same comment twice', async () => {
      // Create a post first
      const post = await socialFeedService.createPost('user-1', 'This is a test post');
      
      // Create a comment
      const comment = await socialFeedService.createComment(post.id, 'user-2', 'This is a test comment');
      
      // Like the comment
      await socialFeedService.likeComment('user-3', comment.id);
      
      // Try to like the same comment again
      await expect(socialFeedService.likeComment('user-3', comment.id))
        .rejects.toThrow('User already liked this comment');
    });
  });

  describe('unlikeComment', () => {
    it('should remove a like from a comment', async () => {
      // Create a post first
      const post = await socialFeedService.createPost('user-1', 'This is a test post');
      
      // Create a comment
      const comment = await socialFeedService.createComment(post.id, 'user-2', 'This is a test comment');
      
      // Like the comment
      await socialFeedService.likeComment('user-3', comment.id);
      
      // Unlike the comment
      await socialFeedService.unlikeComment('user-3', comment.id);
      
      // Verify the like was removed by trying to like again
      const like = await socialFeedService.likeComment('user-3', comment.id);
      expect(like).toBeDefined();
    });

    it('should throw an error when trying to unlike a comment that was not liked', async () => {
      // Create a post first
      const post = await socialFeedService.createPost('user-1', 'This is a test post');
      
      // Create a comment
      const comment = await socialFeedService.createComment(post.id, 'user-2', 'This is a test comment');
      
      // Try to unlike a comment that wasn't liked
      await expect(socialFeedService.unlikeComment('user-3', comment.id))
        .rejects.toThrow('User has not liked this comment');
    });
  });

  describe('getLikesForPost', () => {
    it('should return all likes for a post', async () => {
      // Create a post first
      const post = await socialFeedService.createPost('user-1', 'This is a test post');
      
      // Add some likes
      await socialFeedService.likePost('user-2', post.id);
      await socialFeedService.likePost('user-3', post.id);
      
      // Get likes for the post
      const likes = await socialFeedService.getLikesForPost(post.id);
      
      expect(likes).toBeDefined();
      expect(likes.length).toBe(2);
      expect(likes[0].targetId).toBe(post.id);
      expect(likes[0].targetType).toBe('post');
    });
  });

  describe('getLikesForComment', () => {
    it('should return all likes for a comment', async () => {
      // Create a post first
      const post = await socialFeedService.createPost('user-1', 'This is a test post');
      
      // Create a comment
      const comment = await socialFeedService.createComment(post.id, 'user-2', 'This is a test comment');
      
      // Add some likes to the comment
      await socialFeedService.likeComment('user-3', comment.id);
      await socialFeedService.likeComment('user-4', comment.id);
      
      // Get likes for the comment
      const likes = await socialFeedService.getLikesForComment(comment.id);
      
      expect(likes).toBeDefined();
      expect(likes.length).toBe(2);
      expect(likes[0].targetId).toBe(comment.id);
      expect(likes[0].targetType).toBe('comment');
    });
  });

  describe('getCommentsByPostId', () => {
    it('should return all comments for a post', async () => {
      // Create a post first
      const post = await socialFeedService.createPost('user-1', 'This is a test post');
      
      // Add some comments
      await socialFeedService.createComment(post.id, 'user-2', 'First comment');
      await socialFeedService.createComment(post.id, 'user-3', 'Second comment');
      await socialFeedService.createComment(post.id, 'user-4', 'Third comment');
      
      // Get comments for the post
      const comments = await socialFeedService.getCommentsByPostId(post.id);
      
      expect(comments).toBeDefined();
      expect(comments.length).toBe(3);
      expect(comments[0].postId).toBe(post.id);
    });
  });

  describe('getPostsByUserId', () => {
    it('should return posts for a user with pagination', async () => {
      // Create posts for user-1
      await socialFeedService.createPost('user-1', 'First post');
      await socialFeedService.createPost('user-1', 'Second post');
      await socialFeedService.createPost('user-1', 'Third post');
      
      // Create a post for another user
      await socialFeedService.createPost('user-2', 'Another user post');
      
      // Get posts for user-1 with pagination
      const posts = await socialFeedService.getPostsByUserId('user-1', 2, 0);
      
      expect(posts).toBeDefined();
      expect(posts.length).toBe(2);
      expect(posts[0].userId).toBe('user-1');
      expect(posts[1].userId).toBe('user-1');
    });
  });

  describe('getAllPosts', () => {
    it('should return all posts with pagination', async () => {
      // Create posts
      await socialFeedService.createPost('user-1', 'First post');
      await socialFeedService.createPost('user-2', 'Second post');
      await socialFeedService.createPost('user-3', 'Third post');
      
      // Get all posts with pagination
      const posts = await socialFeedService.getAllPosts(2, 0);
      
      expect(posts).toBeDefined();
      expect(posts.length).toBe(2);
    });
  });

  describe('refreshHomeFeed', () => {
    it('should refresh a user\'s home feed', async () => {
      // Refresh home feed for a user
      await socialFeedService.refreshHomeFeed('user-1');
      
      // Verify feed was created/updated
      const feed = await mockFeedRepository.findByUserIdAndType('user-1', 'home');
      expect(feed).toBeDefined();
      expect(feed?.feedType).toBe('home');
    });
  });

  describe('refreshUserFeed', () => {
    it('should refresh a user\'s profile feed', async () => {
      // Refresh user feed for a user
      await socialFeedService.refreshUserFeed('user-1');
      
      // Verify feed was created/updated
      const feed = await mockFeedRepository.findByUserIdAndType('user-1', 'user');
      expect(feed).toBeDefined();
      expect(feed?.feedType).toBe('user');
    });
  });

  describe('refreshCommunityFeed', () => {
    it('should refresh a community feed', async () => {
      // Refresh community feed
      await socialFeedService.refreshCommunityFeed('community-1');
      
      // Verify feed was created/updated
      const feed = await mockFeedRepository.findByUserIdAndType('community-1', 'community');
      expect(feed).toBeDefined();
      expect(feed?.feedType).toBe('community');
    });
  });

  describe('generateMaterializedTimeline', () => {
    it('should generate a materialized timeline for a user', async () => {
      // Generate materialized timeline
      const feed = await socialFeedService.generateMaterializedTimeline('user-1');
      
      expect(feed).toBeDefined();
      expect(feed.userId).toBe('user-1');
      expect(feed.feedType).toBe('materialized');
    });
  });

  describe('getHomeFeed', () => {
    it('should return a user\'s home feed', async () => {
      // Create a post first
      const post = await socialFeedService.createPost('user-1', 'This is a test post');
      
      // Create a feed
      await mockFeedRepository.create({
        userId: 'user-2',
        feedType: 'home',
        postIds: [post.id]
      });
      
      // Get home feed
      const feedPosts = await socialFeedService.getHomeFeed('user-2');
      
      expect(feedPosts).toBeDefined();
      expect(feedPosts.length).toBe(1);
      expect(feedPosts[0].id).toBe(post.id);
    });
  });

  describe('getUserFeed', () => {
    it('should return a user\'s profile feed', async () => {
      // Create a post first
      const post = await socialFeedService.createPost('user-1', 'This is a test post');
      
      // Create a feed
      await mockFeedRepository.create({
        userId: 'user-1',
        feedType: 'user',
        postIds: [post.id]
      });
      
      // Get user feed
      const feedPosts = await socialFeedService.getUserFeed('user-1');
      
      expect(feedPosts).toBeDefined();
      expect(feedPosts.length).toBe(1);
      expect(feedPosts[0].id).toBe(post.id);
    });
  });

  describe('getCommunityFeed', () => {
    it('should return a community feed', async () => {
      // Create a post first
      const post = await socialFeedService.createPost('user-1', 'This is a test post');
      
      // Create a feed
      await mockFeedRepository.create({
        userId: 'community-1',
        feedType: 'community',
        postIds: [post.id]
      });
      
      // Get community feed
      const feedPosts = await socialFeedService.getCommunityFeed('community-1');
      
      expect(feedPosts).toBeDefined();
      expect(feedPosts.length).toBe(1);
      expect(feedPosts[0].id).toBe(post.id);
    });
  });

  describe('getPostMetrics', () => {
    it('should return metrics for a post', async () => {
      // Create a post first
      const post = await socialFeedService.createPost('user-1', 'This is a test post');
      
      // Add some interactions
      await socialFeedService.likePost('user-2', post.id);
      await socialFeedService.likePost('user-3', post.id);
      await socialFeedService.createComment(post.id, 'user-4', 'First comment');
      await socialFeedService.createComment(post.id, 'user-5', 'Second comment');
      
      // Get post metrics
      const metrics = await socialFeedService.getPostMetrics(post.id);
      
      expect(metrics).toBeDefined();
      expect(metrics.likes).toBe(2);
      expect(metrics.comments).toBe(2);
      expect(metrics.shares).toBe(0);
    });

    it('should throw an error when trying to get metrics for a non-existent post', async () => {
      await expect(socialFeedService.getPostMetrics('non-existent-id'))
        .rejects.toThrow('Post not found');
    });
  });

  describe('getCommentMetrics', () => {
    it('should return metrics for a comment', async () => {
      // Create a post first
      const post = await socialFeedService.createPost('user-1', 'This is a test post');
      
      // Create a comment
      const comment = await socialFeedService.createComment(post.id, 'user-2', 'This is a test comment');
      
      // Add some interactions
      await socialFeedService.likeComment('user-3', comment.id);
      await socialFeedService.likeComment('user-4', comment.id);
      await socialFeedService.createComment(post.id, 'user-5', 'Reply to comment', comment.id);
      
      // Get comment metrics
      const metrics = await socialFeedService.getCommentMetrics(comment.id);
      
      expect(metrics).toBeDefined();
      expect(metrics.likes).toBe(2);
      expect(metrics.replies).toBe(1);
    });

    it('should throw an error when trying to get metrics for a non-existent comment', async () => {
      await expect(socialFeedService.getCommentMetrics('non-existent-id'))
        .rejects.toThrow('Comment not found');
    });
  });
});