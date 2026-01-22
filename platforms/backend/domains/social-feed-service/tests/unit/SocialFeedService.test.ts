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
      id: 'post-1',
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
      post.likesCount++;
    }
  }

  async decrementLikesCount(id: string): Promise<void> {
    const post = this.posts.find(p => p.id === id);
    if (post && post.likesCount > 0) {
      post.likesCount--;
    }
  }

  async incrementCommentsCount(id: string): Promise<void> {
    const post = this.posts.find(p => p.id === id);
    if (post) {
      post.commentsCount++;
    }
  }

  async decrementCommentsCount(id: string): Promise<void> {
    const post = this.posts.find(p => p.id === id);
    if (post && post.commentsCount > 0) {
      post.commentsCount--;
    }
  }

  async incrementSharesCount(id: string): Promise<void> {
    const post = this.posts.find(p => p.id === id);
    if (post) {
      post.sharesCount++;
    }
  }

  async decrementSharesCount(id: string): Promise<void> {
    const post = this.posts.find(p => p.id === id);
    if (post && post.sharesCount > 0) {
      post.sharesCount--;
    }
  }
}

class MockCommentRepository implements CommentRepository {
  private comments: Comment[] = [];

  async create(comment: Omit<Comment, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt' | 'likesCount' | 'repliesCount'>): Promise<Comment> {
    const newComment: Comment = {
      id: 'comment-1',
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
      comment.likesCount++;
    }
  }

  async decrementLikesCount(id: string): Promise<void> {
    const comment = this.comments.find(c => c.id === id);
    if (comment && comment.likesCount > 0) {
      comment.likesCount--;
    }
  }

  async incrementRepliesCount(id: string): Promise<void> {
    const comment = this.comments.find(c => c.id === id);
    if (comment) {
      comment.repliesCount++;
    }
  }

  async decrementRepliesCount(id: string): Promise<void> {
    const comment = this.comments.find(c => c.id === id);
    if (comment && comment.repliesCount > 0) {
      comment.repliesCount--;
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
      id: 'feed-1',
      userId: feed.userId,
      feedType: feed.feedType,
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

// Mock service implementations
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
    // Mock implementation
    return ['post-1', 'post-2'];
  }

  async generateUserFeed(userId: string): Promise<string[]> {
    // Mock implementation
    return ['post-1'];
  }

  async generateCommunityFeed(communityId: string): Promise<string[]> {
    // Mock implementation
    return ['post-1', 'post-2', 'post-3'];
  }

  async generateMaterializedTimeline(userId: string): Promise<string[]> {
    // Mock implementation
    return ['post-1', 'post-2', 'post-3', 'post-4', 'post-5'];
  }
}

describe('SocialFeedService', () => {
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

  describe('createPost', () => {
    it('should create a post with valid data', async () => {
      const post = await socialFeedService.createPost(
        'user-1',
        'This is a test post',
        ['https://example.com/image.jpg'],
        'public',
        ['test', 'social']
      );

      expect(post).toBeDefined();
      expect(post.userId).toBe('user-1');
      expect(post.content).toBe('This is a test post');
      expect(post.mediaUrls).toEqual(['https://example.com/image.jpg']);
      expect(post.visibility).toBe('public');
      expect(post.tags).toEqual(['test', 'social']);
    });
  });

  describe('getPostById', () => {
    it('should return a post by id', async () => {
      const createdPost = await socialFeedService.createPost(
        'user-1',
        'This is a test post'
      );

      const post = await socialFeedService.getPostById(createdPost.id);

      expect(post).toBeDefined();
      expect(post?.id).toBe(createdPost.id);
      expect(post?.content).toBe('This is a test post');
    });

    it('should return null for non-existent post', async () => {
      const post = await socialFeedService.getPostById('non-existent-id');
      expect(post).toBeNull();
    });
  });

  describe('updatePost', () => {
    it('should update a post with valid data', async () => {
      const createdPost = await socialFeedService.createPost(
        'user-1',
        'Original content'
      );

      const updatedPost = await socialFeedService.updatePost(createdPost.id, {
        content: 'Updated content',
        visibility: 'private'
      });

      expect(updatedPost).toBeDefined();
      expect(updatedPost.content).toBe('Updated content');
      expect(updatedPost.visibility).toBe('private');
    });
  });

  describe('deletePost', () => {
    it('should delete a post', async () => {
      const createdPost = await socialFeedService.createPost(
        'user-1',
        'This is a test post'
      );

      await socialFeedService.deletePost(createdPost.id);

      const post = await socialFeedService.getPostById(createdPost.id);
      expect(post).toBeNull();
    });
  });

  describe('createComment', () => {
    it('should create a comment with valid data', async () => {
      const post = await socialFeedService.createPost(
        'user-1',
        'This is a test post'
      );

      const comment = await socialFeedService.createComment(
        post.id,
        'user-2',
        'This is a test comment'
      );

      expect(comment).toBeDefined();
      expect(comment.postId).toBe(post.id);
      expect(comment.userId).toBe('user-2');
      expect(comment.content).toBe('This is a test comment');
    });
  });

  describe('likePost', () => {
    it('should create a like for a post', async () => {
      const post = await socialFeedService.createPost(
        'user-1',
        'This is a test post'
      );

      const like = await socialFeedService.likePost(
        'user-2',
        post.id
      );

      expect(like).toBeDefined();
      expect(like.userId).toBe('user-2');
      expect(like.targetId).toBe(post.id);
      expect(like.targetType).toBe('post');
    });

    it('should throw an error when trying to like the same post twice', async () => {
      const post = await socialFeedService.createPost(
        'user-1',
        'This is a test post'
      );

      await socialFeedService.likePost('user-2', post.id);

      await expect(socialFeedService.likePost('user-2', post.id))
        .rejects
        .toThrow('User already liked this post');
    });
  });

  describe('unlikePost', () => {
    it('should remove a like from a post', async () => {
      const post = await socialFeedService.createPost(
        'user-1',
        'This is a test post'
      );

      await socialFeedService.likePost('user-2', post.id);
      await socialFeedService.unlikePost('user-2', post.id);

      // Verify the like was removed by trying to like again
      const like = await socialFeedService.likePost('user-2', post.id);
      expect(like).toBeDefined();
    });
  });
});