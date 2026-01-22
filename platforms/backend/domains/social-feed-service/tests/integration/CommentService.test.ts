import { Pool, QueryResult } from 'pg';
import { SocialFeedServiceImpl } from '../../src/application/services/SocialFeedServiceImpl';
import { PostgreSQLPostRepository } from '../../src/infrastructure/repositories/PostgreSQLPostRepository';
import { PostgreSQLCommentRepository } from '../../src/infrastructure/repositories/PostgreSQLCommentRepository';
import { PostgreSQLLikeRepository } from '../../src/infrastructure/repositories/PostgreSQLLikeRepository';
import { PostgreSQLFeedRepository } from '../../src/infrastructure/repositories/PostgreSQLFeedRepository';
import { NotificationService } from '../../src/infrastructure/services/NotificationService';
import { FeedGenerationService } from '../../src/infrastructure/services/FeedGenerationService';
import { Comment } from '../../src/domain/models/Comment';

// Mock database pool
const mockDbPool = {
  query: jest.fn()
} as unknown as Pool;

// Mock services
const mockNotificationService = {} as NotificationService;
const mockFeedGenerationService = {} as FeedGenerationService;

describe('CommentService Integration', () => {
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

  describe('createComment', () => {
    it('should add a comment to a post successfully', async () => {
      const postId = 'post-1';
      const userId = 'user-1';
      const content = 'This is a test comment';
      
      const mockComment = {
        id: 'comment-1',
        post_id: postId,
        user_id: userId,
        content: content,
        parent_comment_id: null,
        likes_count: 0,
        replies_count: 0,
        created_at: new Date(),
        updated_at: new Date(),
        deleted_at: null
      };

      // Mock database responses
      const mockPostResult: QueryResult = { rows: [{ id: postId, user_id: 'post-owner', content: 'Post content', media_urls: [], visibility: 'public', tags: [], likes_count: 0, comments_count: 0, shares_count: 0, created_at: new Date(), updated_at: new Date(), deleted_at: null }], rowCount: 1, command: '', oid: 0, fields: [] };
      const mockCommentResult: QueryResult = { rows: [mockComment], rowCount: 1, command: '', oid: 0, fields: [] };
      
      (mockDbPool.query as jest.Mock)
        .mockResolvedValueOnce(mockPostResult) // getPostById
        .mockResolvedValueOnce(mockCommentResult) // createComment
        .mockResolvedValueOnce({ rows: [], rowCount: 0, command: '', oid: 0, fields: [] }); // incrementCommentsCount

      const comment = await socialFeedService.createComment(postId, userId, content);

      expect(comment).toBeDefined();
      expect(comment.postId).toBe(postId);
      expect(comment.userId).toBe(userId);
      expect(comment.content).toBe(content);
    });

    it('should throw an error if post is not found', async () => {
      const postId = 'non-existent-post';
      const userId = 'user-1';
      const content = 'This is a test comment';

      // Mock database responses
      const mockQueryResult: QueryResult = { rows: [], rowCount: 0, command: '', oid: 0, fields: [] };
      (mockDbPool.query as jest.Mock).mockResolvedValueOnce(mockQueryResult); // getPostById

      await expect(
        socialFeedService.createComment(postId, userId, content)
      ).rejects.toThrow('Post not found');
    });

    it('should throw an error for empty comment content', async () => {
      const postId = 'post-1';
      const userId = 'user-1';
      const content = ''; // Empty content

      // Mock database responses
      const mockQueryResult: QueryResult = { rows: [{ id: postId, user_id: 'post-owner', content: 'Post content', media_urls: [], visibility: 'public', tags: [], likes_count: 0, comments_count: 0, shares_count: 0, created_at: new Date(), updated_at: new Date(), deleted_at: null }], rowCount: 1, command: '', oid: 0, fields: [] };
      (mockDbPool.query as jest.Mock).mockResolvedValueOnce(mockQueryResult); // getPostById

      await expect(
        socialFeedService.createComment(postId, userId, content)
      ).rejects.toThrow('Content is required and must be a non-empty string');
    });
  });

  describe('getCommentsByPostId', () => {
    it('should retrieve comments for a post', async () => {
      const postId = 'post-1';
      
      const mockComments = [
        {
          id: 'comment-1',
          post_id: postId,
          user_id: 'user-1',
          content: 'First comment',
          parent_comment_id: null,
          likes_count: 5,
          replies_count: 2,
          created_at: new Date(),
          updated_at: new Date(),
          deleted_at: null
        },
        {
          id: 'comment-2',
          post_id: postId,
          user_id: 'user-2',
          content: 'Second comment',
          parent_comment_id: null,
          likes_count: 3,
          replies_count: 0,
          created_at: new Date(),
          updated_at: new Date(),
          deleted_at: null
        }
      ];

      // Mock database responses
      const mockQueryResult: QueryResult = { rows: mockComments, rowCount: 2, command: '', oid: 0, fields: [] };
      (mockDbPool.query as jest.Mock).mockResolvedValueOnce(mockQueryResult); // getCommentsByPostId

      const comments = await socialFeedService.getCommentsByPostId(postId);

      expect(comments).toHaveLength(2);
      expect(comments[0].postId).toBe(postId);
      expect(comments[1].postId).toBe(postId);
      expect(comments[0].content).toBe('First comment');
      expect(comments[1].content).toBe('Second comment');
    });

    it('should return empty array when no comments exist', async () => {
      const postId = 'post-with-no-comments';
      
      // Mock database responses
      const mockQueryResult: QueryResult = { rows: [], rowCount: 0, command: '', oid: 0, fields: [] };
      (mockDbPool.query as jest.Mock).mockResolvedValueOnce(mockQueryResult); // getCommentsByPostId

      const comments = await socialFeedService.getCommentsByPostId(postId);

      expect(comments).toHaveLength(0);
    });
  });

  describe('deleteComment', () => {
    it('should delete a comment successfully', async () => {
      const commentId = 'comment-1';
      
      // Mock database responses
      const mockComment = { 
        id: 'comment-1', 
        post_id: 'post-1', 
        user_id: 'user-1', 
        content: 'Test comment', 
        parent_comment_id: null, 
        likes_count: 0, 
        replies_count: 0, 
        created_at: new Date(), 
        updated_at: new Date(),
        deleted_at: null
      };
      
      const mockQueryResult1: QueryResult = { 
        rows: [mockComment], 
        rowCount: 1, 
        command: '', 
        oid: 0, 
        fields: [] 
      };
      
      const mockQueryResult2: QueryResult = { 
        rows: [], 
        rowCount: 0, 
        command: '', 
        oid: 0, 
        fields: [] 
      };
      
      (mockDbPool.query as jest.Mock)
              .mockResolvedValueOnce(mockQueryResult1) // findById
              .mockResolvedValueOnce(mockQueryResult2) // decrementCommentsCount
              .mockResolvedValueOnce(mockQueryResult2); // delete

      await expect(socialFeedService.deleteComment(commentId)).resolves.not.toThrow();
      expect(mockDbPool.query).toHaveBeenCalled();
    });
  });
});