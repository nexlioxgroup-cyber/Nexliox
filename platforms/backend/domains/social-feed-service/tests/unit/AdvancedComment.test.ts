import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { SocialFeedServiceImpl } from '../../src/application/services/SocialFeedServiceImpl';
import { AdvancedComment } from '../../src/domain/models/AdvancedComment';

// Mock repository implementations
class MockPostRepository {
  async incrementCommentsCount(id: string): Promise<void> {}
  async decrementCommentsCount(id: string): Promise<void> {}
  async incrementLikesCount(id: string): Promise<void> {}
  async decrementLikesCount(id: string): Promise<void> {}
  async incrementSharesCount(id: string): Promise<void> {}
  async decrementSharesCount(id: string): Promise<void> {}
  async create(post: any): Promise<any> {}
  async findById(id: string): Promise<any> {}
  async update(id: string, updates: any): Promise<any> {}
  async delete(id: string): Promise<void> {}
  async findByUserId(userId: string): Promise<any[]> { return []; }
  async findAll(limit: number, offset: number): Promise<any[]> { return []; }
  async findByTag(tag: string): Promise<any[]> { return []; }
}

class MockCommentRepository {
  private comments: any[] = [];
  
  async create(comment: any): Promise<any> {
    const newComment = {
      id: `comment-${this.comments.length + 1}`,
      postId: comment.postId,
      userId: comment.userId,
      parentCommentId: comment.parentCommentId,
      content: comment.content,
      likesCount: 0,
      repliesCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      likeReason: comment.likeReason || null,
      dislikeReason: comment.dislikeReason || null,
      opinion: comment.opinion || null,
      likeReasonsCount: 0,
      dislikeReasonsCount: 0,
      opinionsCount: 0
    };
    this.comments.push(newComment);
    return newComment;
  }
  
  async findById(id: string): Promise<any | null> {
    return this.comments.find(c => c.id === id) || null;
  }
  
  async findByPostId(postId: string): Promise<any[]> {
    return this.comments.filter(c => c.postId === postId);
  }
  
  async findByUserId(userId: string): Promise<any[]> {
    return this.comments.filter(c => c.userId === userId);
  }
  
  async findByParentCommentId(parentCommentId: string): Promise<any[]> {
    return this.comments.filter(c => c.parentCommentId === parentCommentId);
  }
  
  async update(id: string, updates: any): Promise<any> {
    const comment = this.comments.find(c => c.id === id);
    if (!comment) throw new Error('Comment not found');
    Object.assign(comment, updates, { updatedAt: new Date() });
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
    if (comment) comment.likesCount++;
  }
  
  async decrementLikesCount(id: string): Promise<void> {
    const comment = this.comments.find(c => c.id === id);
    if (comment && comment.likesCount > 0) comment.likesCount--;
  }
  
  async incrementRepliesCount(id: string): Promise<void> {
    const comment = this.comments.find(c => c.id === id);
    if (comment) comment.repliesCount++;
  }
  
  async decrementRepliesCount(id: string): Promise<void> {
    const comment = this.comments.find(c => c.id === id);
    if (comment && comment.repliesCount > 0) comment.repliesCount--;
  }
  
  async addLikeReason(id: string, reason: string): Promise<AdvancedComment> {
    const comment = this.comments.find(c => c.id === id);
    if (!comment) throw new Error('Comment not found');
    comment.likeReason = reason;
    comment.likeReasonsCount++;
    comment.updatedAt = new Date();
    return comment as AdvancedComment;
  }
  
  async addDislikeReason(id: string, reason: string): Promise<AdvancedComment> {
    const comment = this.comments.find(c => c.id === id);
    if (!comment) throw new Error('Comment not found');
    comment.dislikeReason = reason;
    comment.dislikeReasonsCount++;
    comment.updatedAt = new Date();
    return comment as AdvancedComment;
  }
  
  async addOpinion(id: string, opinion: string): Promise<AdvancedComment> {
    const comment = this.comments.find(c => c.id === id);
    if (!comment) throw new Error('Comment not found');
    comment.opinion = opinion;
    comment.opinionsCount++;
    comment.updatedAt = new Date();
    return comment as AdvancedComment;
  }
  
  async getAdvancedCommentById(id: string): Promise<AdvancedComment | null> {
    const comment = this.comments.find(c => c.id === id);
    return comment ? comment as AdvancedComment : null;
  }
}

class MockLikeRepository {
  async create(like: any): Promise<any> {
    return { ...like, id: 'like-1', createdAt: new Date() };
  }
  
  async findByUserIdAndTarget(userId: string, targetId: string, targetType: string): Promise<any | null> {
    return null;
  }
  
  async deleteByUserAndTarget(userId: string, targetId: string, targetType: string): Promise<void> {}
  
  async findByTarget(targetId: string, targetType: string): Promise<any[]> {
    return [];
  }
}

class MockFeedRepository {
  async create(feed: any): Promise<any> {
    return { ...feed, id: 'feed-1', lastUpdated: new Date() };
  }
  
  async findByUserIdAndType(userId: string, feedType: string): Promise<any | null> {
    return null;
  }
  
  async update(id: string, updates: any): Promise<any> {
    return { id, ...updates };
  }
  
  async updatePostIds(id: string, postIds: string[]): Promise<any> {
    return { id, postIds, lastUpdated: new Date() };
  }
  
  async delete(id: string): Promise<void> {}
}

class MockNotificationService {
  async notifyPostLike(userId: string, postId: string, likerId: string): Promise<void> {}
  async notifyComment(userId: string, postId: string, commenterId: string, comment: string): Promise<void> {}
  async notifyCommentLike(userId: string, commentId: string, likerId: string): Promise<void> {}
  async notifyCommentLikeReason(userId: string, commentId: string, likerId: string, reason: string): Promise<void> {}
  async notifyCommentDislikeReason(userId: string, commentId: string, likerId: string, reason: string): Promise<void> {}
  async notifyCommentOpinion(userId: string, commentId: string, opinionatorId: string, opinion: string): Promise<void> {}
  async notifyPostMention(userId: string, postId: string, mentionerId: string): Promise<void> {}
  async notifyCommentMention(userId: string, commentId: string, mentionerId: string): Promise<void> {}
}

class MockFeedGenerationService {
  async generateHomeFeed(userId: string): Promise<string[]> {
    return ['post-1', 'post-2'];
  }
  
  async generateUserFeed(userId: string): Promise<string[]> {
    return ['post-1'];
  }
  
  async generateCommunityFeed(communityId: string): Promise<string[]> {
    return ['post-1', 'post-2', 'post-3'];
  }
}

describe('AdvancedComment', () => {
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
      mockPostRepository as any,
      mockCommentRepository as any,
      mockLikeRepository as any,
      mockFeedRepository as any,
      mockNotificationService as any,
      mockFeedGenerationService as any
    );
  });

  describe('addLikeReason', () => {
    it('should add a like reason to a comment', async () => {
      // Create a comment first
      const comment = await socialFeedService.createComment('post-1', 'user-1', 'This is a comment');
      
      // Add a like reason
      const reason = 'This comment is very helpful';
      const updatedComment = await socialFeedService.addLikeReason(comment.id, 'user-2', reason);
      
      expect(updatedComment).toBeDefined();
      expect(updatedComment.likeReason).toBe(reason);
      expect(updatedComment.likeReasonsCount).toBe(1);
    });

    it('should throw an error if user already added a like reason', async () => {
      // Create a comment first
      const comment = await socialFeedService.createComment('post-1', 'user-1', 'This is a comment');
      
      // Add a like reason
      const reason = 'This comment is very helpful';
      await socialFeedService.addLikeReason(comment.id, 'user-2', reason);
      
      // Try to add another like reason from the same user
      await expect(socialFeedService.addLikeReason(comment.id, 'user-2', 'Another reason'))
        .rejects.toThrow('User already added a like reason for this comment');
    });

    it('should throw an error for invalid inputs', async () => {
      await expect(socialFeedService.addLikeReason('', 'user-1', 'reason'))
        .rejects.toThrow('Comment ID is required and must be a string');
        
      await expect(socialFeedService.addLikeReason('comment-1', '', 'reason'))
        .rejects.toThrow('User ID is required and must be a string');
        
      await expect(socialFeedService.addLikeReason('comment-1', 'user-1', ''))
        .rejects.toThrow('Reason is required and must be a non-empty string');
        
      await expect(socialFeedService.addLikeReason('comment-1', 'user-1', 'a'.repeat(201)))
        .rejects.toThrow('Reason must be less than 200 characters');
    });
  });

  describe('addDislikeReason', () => {
    it('should add a dislike reason to a comment', async () => {
      // Create a comment first
      const comment = await socialFeedService.createComment('post-1', 'user-1', 'This is a comment');
      
      // Add a dislike reason
      const reason = 'This comment is not helpful';
      const updatedComment = await socialFeedService.addDislikeReason(comment.id, 'user-2', reason);
      
      expect(updatedComment).toBeDefined();
      expect(updatedComment.dislikeReason).toBe(reason);
      expect(updatedComment.dislikeReasonsCount).toBe(1);
    });

    it('should throw an error if user already added a dislike reason', async () => {
      // Create a comment first
      const comment = await socialFeedService.createComment('post-1', 'user-1', 'This is a comment');
      
      // Add a dislike reason
      const reason = 'This comment is not helpful';
      await socialFeedService.addDislikeReason(comment.id, 'user-2', reason);
      
      // Try to add another dislike reason from the same user
      await expect(socialFeedService.addDislikeReason(comment.id, 'user-2', 'Another reason'))
        .rejects.toThrow('User already added a dislike reason for this comment');
    });

    it('should throw an error for invalid inputs', async () => {
      await expect(socialFeedService.addDislikeReason('', 'user-1', 'reason'))
        .rejects.toThrow('Comment ID is required and must be a string');
        
      await expect(socialFeedService.addDislikeReason('comment-1', '', 'reason'))
        .rejects.toThrow('User ID is required and must be a string');
        
      await expect(socialFeedService.addDislikeReason('comment-1', 'user-1', ''))
        .rejects.toThrow('Reason is required and must be a non-empty string');
        
      await expect(socialFeedService.addDislikeReason('comment-1', 'user-1', 'a'.repeat(201)))
        .rejects.toThrow('Reason must be less than 200 characters');
    });
  });

  describe('addOpinion', () => {
    it('should add an opinion to a comment', async () => {
      // Create a comment first
      const comment = await socialFeedService.createComment('post-1', 'user-1', 'This is a comment');
      
      // Add an opinion
      const opinion = 'I have a different perspective on this';
      const updatedComment = await socialFeedService.addOpinion(comment.id, 'user-2', opinion);
      
      expect(updatedComment).toBeDefined();
      expect(updatedComment.opinion).toBe(opinion);
      expect(updatedComment.opinionsCount).toBe(1);
    });

    it('should throw an error if user already added an opinion', async () => {
      // Create a comment first
      const comment = await socialFeedService.createComment('post-1', 'user-1', 'This is a comment');
      
      // Add an opinion
      const opinion = 'I have a different perspective on this';
      await socialFeedService.addOpinion(comment.id, 'user-2', opinion);
      
      // Try to add another opinion from the same user
      await expect(socialFeedService.addOpinion(comment.id, 'user-2', 'Another opinion'))
        .rejects.toThrow('User already added an opinion for this comment');
    });

    it('should throw an error for invalid inputs', async () => {
      await expect(socialFeedService.addOpinion('', 'user-1', 'opinion'))
        .rejects.toThrow('Comment ID is required and must be a string');
        
      await expect(socialFeedService.addOpinion('comment-1', '', 'opinion'))
        .rejects.toThrow('User ID is required and must be a string');
        
      await expect(socialFeedService.addOpinion('comment-1', 'user-1', ''))
        .rejects.toThrow('Opinion is required and must be a non-empty string');
        
      await expect(socialFeedService.addOpinion('comment-1', 'user-1', 'a'.repeat(501)))
        .rejects.toThrow('Opinion must be less than 500 characters');
    });
  });

  describe('getAdvancedCommentById', () => {
    it('should return an advanced comment by ID', async () => {
      // Create a comment first
      const comment = await socialFeedService.createComment('post-1', 'user-1', 'This is a comment');
      
      // Add a like reason
      const reason = 'This comment is very helpful';
      await socialFeedService.addLikeReason(comment.id, 'user-2', reason);
      
      // Get the advanced comment
      const advancedComment = await socialFeedService.getAdvancedCommentById(comment.id);
      
      expect(advancedComment).toBeDefined();
      expect(advancedComment?.id).toBe(comment.id);
      expect(advancedComment?.likeReason).toBe(reason);
      expect(advancedComment?.likeReasonsCount).toBe(1);
    });

    it('should return null for non-existent comment', async () => {
      const comment = await socialFeedService.getAdvancedCommentById('non-existent-id');
      expect(comment).toBeNull();
    });
  });
});