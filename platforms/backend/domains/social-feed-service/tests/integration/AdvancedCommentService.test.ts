import { Pool, QueryResult } from 'pg';
import { SocialFeedServiceImpl } from '../../src/application/services/SocialFeedServiceImpl';
import { PostgreSQLPostRepository } from '../../src/infrastructure/repositories/PostgreSQLPostRepository';
import { PostgreSQLCommentRepository } from '../../src/infrastructure/repositories/PostgreSQLCommentRepository';
import { PostgreSQLLikeRepository } from '../../src/infrastructure/repositories/PostgreSQLLikeRepository';
import { PostgreSQLFeedRepository } from '../../src/infrastructure/repositories/PostgreSQLFeedRepository';
import { NotificationService } from '../../src/infrastructure/services/NotificationService';
import { FeedGenerationService } from '../../src/infrastructure/services/FeedGenerationService';

// Mock database pool
const mockDbPool = {
  query: jest.fn()
} as unknown as Pool;

// Mock services
const mockNotificationService = {
  notifyCommentLikeReason: jest.fn(),
  notifyCommentDislikeReason: jest.fn(),
  notifyCommentOpinion: jest.fn(),
} as unknown as NotificationService;

const mockFeedGenerationService = {} as FeedGenerationService;

describe('AdvancedCommentService Integration', () => {
  let socialFeedService: SocialFeedServiceImpl;
  let postRepository: PostgreSQLPostRepository;
  let commentRepository: PostgreSQLCommentRepository;
  let likeRepository: PostgreSQLLikeRepository;
  let feedRepository: PostgreSQLFeedRepository;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();

    // Initialize repositories
    postRepository = new PostgreSQLPostRepository(mockDbPool);
    commentRepository = new PostgreSQLCommentRepository(mockDbPool);
    likeRepository = new PostgreSQLLikeRepository(mockDbPool);
    feedRepository = new PostgreSQLFeedRepository(mockDbPool);

    // Initialize social feed service
    socialFeedService = new SocialFeedServiceImpl(
      postRepository,
      commentRepository,
      likeRepository,
      feedRepository,
      mockNotificationService,
      mockFeedGenerationService
    );
  });

  describe('addLikeReason', () => {
    it('should add a like reason to a comment successfully', async () => {
      const commentId = 'comment-1';
      const userId = 'user-1';
      const reason = 'Great insight!';
      
      const mockComment = {
        id: commentId,
        post_id: 'post-1',
        user_id: 'comment-owner',
        content: 'This is a test comment',
        parent_comment_id: null,
        likes_count: 0,
        replies_count: 0,
        created_at: new Date(),
        updated_at: new Date(),
        deleted_at: null
      };

      const mockAdvancedComment = {
        ...mockComment,
        like_reason: reason,
        like_reasons_count: 1,
        dislike_reason: null,
        dislike_reasons_count: 0,
        opinion: null,
        opinions_count: 0,
      };

      // Mock database responses
      const mockQueryResult1: QueryResult = { 
        rows: [mockComment], 
        rowCount: 1, 
        command: '', 
        oid: 0, 
        fields: [] 
      };
      
      const mockQueryResult2: QueryResult = { 
        rows: [mockAdvancedComment], 
        rowCount: 1, 
        command: '', 
        oid: 0, 
        fields: [] 
      };
      
      (mockDbPool.query as jest.Mock)
        .mockResolvedValueOnce(mockQueryResult1) // getAdvancedCommentById (check if user already added like reason)
        .mockResolvedValueOnce(mockQueryResult2) // addLikeReason
        .mockResolvedValueOnce(mockQueryResult2); // getAdvancedCommentById (get comment for notification)

      const advancedComment = await socialFeedService.addLikeReason(commentId, userId, reason);

      expect(advancedComment).toBeDefined();
      expect(advancedComment.id).toBe(commentId);
      expect(advancedComment.likeReason).toBe(reason);
      expect(mockNotificationService.notifyCommentLikeReason).toHaveBeenCalledWith(
        'comment-owner',
        commentId,
        userId,
        reason
      );
    });

    it('should throw an error for empty like reason', async () => {
      const commentId = 'comment-1';
      const userId = 'user-1';
      const reason = ''; // Empty reason

      await expect(
        socialFeedService.addLikeReason(commentId, userId, reason)
      ).rejects.toThrow('Reason is required and must be a non-empty string');
    });
  });

  describe('addDislikeReason', () => {
    it('should add a dislike reason to a comment successfully', async () => {
      const commentId = 'comment-1';
      const userId = 'user-1';
      const reason = 'Not helpful';
      
      const mockComment = {
        id: commentId,
        post_id: 'post-1',
        user_id: 'comment-owner',
        content: 'This is a test comment',
        parent_comment_id: null,
        likes_count: 0,
        replies_count: 0,
        created_at: new Date(),
        updated_at: new Date(),
        deleted_at: null,
        like_reason: null,
        dislike_reason: null,
        opinion: null,
        like_reasons_count: 0,
        dislike_reasons_count: 0,
        opinions_count: 0,
      };

      const mockAdvancedComment = {
        ...mockComment,
        like_reason: null,
        like_reasons_count: 0,
        dislike_reason: reason,
        dislike_reasons_count: 1,
        opinion: null,
        opinions_count: 0,
      };

      // Mock database responses
      const mockQueryResult1: QueryResult = { 
        rows: [mockComment], 
        rowCount: 1, 
        command: '', 
        oid: 0, 
        fields: [] 
      };
      
      const mockQueryResult2: QueryResult = { 
        rows: [mockAdvancedComment], 
        rowCount: 1, 
        command: '', 
        oid: 0, 
        fields: [] 
      };
      
      (mockDbPool.query as jest.Mock)
        .mockResolvedValueOnce(mockQueryResult1) // getAdvancedCommentById (check if user already added dislike reason)
        .mockResolvedValueOnce(mockQueryResult2) // addDislikeReason
        .mockResolvedValueOnce(mockQueryResult2); // getAdvancedCommentById (get comment for notification)

      const advancedComment = await socialFeedService.addDislikeReason(commentId, userId, reason);

      expect(advancedComment).toBeDefined();
      expect(advancedComment.id).toBe(commentId);
      expect(advancedComment.dislikeReason).toBe(reason);
      expect(mockNotificationService.notifyCommentDislikeReason).toHaveBeenCalledWith(
        'comment-owner',
        commentId,
        userId,
        reason
      );
    });

    it('should throw an error for empty dislike reason', async () => {
      const commentId = 'comment-1';
      const userId = 'user-1';
      const reason = ''; // Empty reason

      await expect(
        socialFeedService.addDislikeReason(commentId, userId, reason)
      ).rejects.toThrow('Reason is required and must be a non-empty string');
    });
  });

  describe('addOpinion', () => {
    it('should add an opinion to a comment successfully', async () => {
      const commentId = 'comment-1';
      const userId = 'user-1';
      const opinion = 'I agree with this perspective';
      
      const mockComment = {
        id: commentId,
        post_id: 'post-1',
        user_id: 'comment-owner',
        content: 'This is a test comment',
        parent_comment_id: null,
        likes_count: 0,
        replies_count: 0,
        created_at: new Date(),
        updated_at: new Date(),
        deleted_at: null,
        like_reason: null,
        dislike_reason: null,
        opinion: null,
        like_reasons_count: 0,
        dislike_reasons_count: 0,
        opinions_count: 0,
      };

      const mockAdvancedComment = {
        ...mockComment,
        like_reason: null,
        like_reasons_count: 0,
        dislike_reason: null,
        dislike_reasons_count: 0,
        opinion: opinion,
        opinions_count: 1,
      };

      // Mock database responses
      const mockQueryResult1: QueryResult = { 
        rows: [mockComment], 
        rowCount: 1, 
        command: '', 
        oid: 0, 
        fields: [] 
      };
      
      const mockQueryResult2: QueryResult = { 
        rows: [mockAdvancedComment], 
        rowCount: 1, 
        command: '', 
        oid: 0, 
        fields: [] 
      };
      
      (mockDbPool.query as jest.Mock)
        .mockResolvedValueOnce(mockQueryResult1) // getAdvancedCommentById (check if user already added opinion)
        .mockResolvedValueOnce(mockQueryResult2) // addOpinion
        .mockResolvedValueOnce(mockQueryResult2); // getAdvancedCommentById (get comment for notification)

      const advancedComment = await socialFeedService.addOpinion(commentId, userId, opinion);

      expect(advancedComment).toBeDefined();
      expect(advancedComment.id).toBe(commentId);
      expect(advancedComment.opinion).toBe(opinion);
      expect(mockNotificationService.notifyCommentOpinion).toHaveBeenCalledWith(
        'comment-owner',
        commentId,
        userId,
        opinion
      );
    });

    it('should throw an error for empty opinion', async () => {
      const commentId = 'comment-1';
      const userId = 'user-1';
      const opinion = ''; // Empty opinion

      await expect(
        socialFeedService.addOpinion(commentId, userId, opinion)
      ).rejects.toThrow('Opinion is required and must be a non-empty string');
    });
  });

  describe('getAdvancedCommentById', () => {
    it('should retrieve an advanced comment by ID', async () => {
      const commentId = 'comment-1';
      
      const mockAdvancedComment = {
        id: commentId,
        post_id: 'post-1',
        user_id: 'user-1',
        content: 'This is a test comment',
        parent_comment_id: null,
        likes_count: 5,
        replies_count: 2,
        created_at: new Date(),
        updated_at: new Date(),
        deleted_at: null,
        like_reason: 'Great insight!',
        like_reasons_count: 3,
        dislike_reason: null,
        dislike_reasons_count: 0,
        opinion: 'I agree with this perspective',
        opinions_count: 1,
      };

      // Mock database responses
      const mockQueryResult: QueryResult = { 
        rows: [mockAdvancedComment], 
        rowCount: 1, 
        command: '', 
        oid: 0, 
        fields: [] 
      };
      
      (mockDbPool.query as jest.Mock)
        .mockResolvedValueOnce(mockQueryResult); // getAdvancedCommentById

      const advancedComment = await socialFeedService.getAdvancedCommentById(commentId);

      expect(advancedComment).toBeDefined();
      expect(advancedComment?.id).toBe(commentId);
      expect(advancedComment?.likeReason).toBe('Great insight!');
      expect(advancedComment?.opinion).toBe('I agree with this perspective');
    });

    it('should return null when advanced comment is not found', async () => {
      const commentId = 'non-existent-comment';
      
      // Mock database responses
      const mockQueryResult: QueryResult = { 
        rows: [], 
        rowCount: 0, 
        command: '', 
        oid: 0, 
        fields: [] 
      };
      
      (mockDbPool.query as jest.Mock)
        .mockResolvedValueOnce(mockQueryResult); // getAdvancedCommentById

      const advancedComment = await socialFeedService.getAdvancedCommentById(commentId);

      expect(advancedComment).toBeNull();
    });
  });
});