import { CommentRepository } from '../../src/domain/repositories/CommentRepository';
import { PostgreSQLCommentRepository } from '../../src/infrastructure/repositories/PostgreSQLCommentRepository';
import { Comment } from '../../src/domain/models/Comment';

// Mock database client
const mockQuery = jest.fn();
const mockDbClient = {
  query: mockQuery,
  connect: jest.fn(),
  release: jest.fn(),
};

const mockDbPool = {
  query: mockQuery,
} as any;

jest.mock('pg', () => {
  return {
    Pool: jest.fn().mockImplementation(() => {
      return {
        connect: () => Promise.resolve(mockDbClient),
        query: mockQuery,
      };
    }),
  };
});

describe('CommentRepository', () => {
  let commentRepository: CommentRepository;

  beforeEach(() => {
    commentRepository = new PostgreSQLCommentRepository(mockDbPool);
    mockQuery.mockClear();
  });

  describe('create', () => {
    it('should create a comment in the database', async () => {
      const commentData = {
        postId: 'post-1',
        userId: 'user-1',
        content: 'This is a test comment',
        parentCommentId: null,
      };

      mockQuery.mockResolvedValue({
        rows: [{
          id: 'comment-1',
          post_id: 'post-1',
          user_id: 'user-1',
          content: 'This is a test comment',
          parent_comment_id: null,
          likes_count: 0,
          replies_count: 0,
          created_at: new Date(),
          updated_at: new Date(),
        }],
      });

      const comment = await commentRepository.create(commentData);

      expect(comment).toBeDefined();
      expect(comment.postId).toBe('post-1');
      expect(comment.userId).toBe('user-1');
      expect(comment.content).toBe('This is a test comment');
      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('findById', () => {
    it('should retrieve a comment by ID', async () => {
      const commentId = 'comment-1';
      
      mockQuery.mockResolvedValue({
        rows: [{
          id: commentId,
          post_id: 'post-1',
          user_id: 'user-1',
          content: 'This is a test comment',
          parent_comment_id: null,
          likes_count: 5,
          replies_count: 3,
          created_at: new Date(),
          updated_at: new Date(),
        }],
      });

      const comment = await commentRepository.findById(commentId);

      expect(comment).toBeDefined();
      expect(comment?.id).toBe(commentId);
      expect(comment?.userId).toBe('user-1');
      expect(mockQuery).toHaveBeenCalled();
    });

    it('should return null when comment is not found', async () => {
      const commentId = 'non-existent-comment';
      
      mockQuery.mockResolvedValue({
        rows: [],
      });

      const comment = await commentRepository.findById(commentId);

      expect(comment).toBeNull();
      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('findByPostId', () => {
    it('should retrieve comments by post ID', async () => {
      const postId = 'post-1';
      
      mockQuery.mockResolvedValue({
        rows: [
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
          }
        ],
      });

      const comments = await commentRepository.findByPostId(postId);

      expect(comments).toBeDefined();
      expect(comments.length).toBe(2);
      expect(comments[0].postId).toBe(postId);
      expect(comments[1].postId).toBe(postId);
      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('findByUserId', () => {
    it('should retrieve comments by user ID', async () => {
      const userId = 'user-1';
      
      mockQuery.mockResolvedValue({
        rows: [
          {
            id: 'comment-1',
            post_id: 'post-1',
            user_id: userId,
            content: 'First comment',
            parent_comment_id: null,
            likes_count: 5,
            replies_count: 2,
            created_at: new Date(),
            updated_at: new Date(),
          },
          {
            id: 'comment-2',
            post_id: 'post-2',
            user_id: userId,
            content: 'Second comment',
            parent_comment_id: null,
            likes_count: 3,
            replies_count: 0,
            created_at: new Date(),
            updated_at: new Date(),
          }
        ],
      });

      const comments = await commentRepository.findByUserId(userId);

      expect(comments).toBeDefined();
      expect(comments.length).toBe(2);
      expect(comments[0].userId).toBe(userId);
      expect(comments[1].userId).toBe(userId);
      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('findByParentCommentId', () => {
    it('should retrieve replies by parent comment ID', async () => {
      const parentCommentId = 'comment-1';
      
      mockQuery.mockResolvedValue({
        rows: [
          {
            id: 'reply-1',
            post_id: 'post-1',
            user_id: 'user-2',
            content: 'First reply',
            parent_comment_id: parentCommentId,
            likes_count: 2,
            replies_count: 0,
            created_at: new Date(),
            updated_at: new Date(),
          },
          {
            id: 'reply-2',
            post_id: 'post-1',
            user_id: 'user-3',
            content: 'Second reply',
            parent_comment_id: parentCommentId,
            likes_count: 1,
            replies_count: 0,
            created_at: new Date(),
            updated_at: new Date(),
          }
        ],
      });

      const replies = await commentRepository.findByParentCommentId(parentCommentId);

      expect(replies).toBeDefined();
      expect(replies.length).toBe(2);
      expect(replies[0].parentCommentId).toBe(parentCommentId);
      expect(replies[1].parentCommentId).toBe(parentCommentId);
      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('update', () => {
    it('should update a comment', async () => {
      const commentId = 'comment-1';
      const updates = {
        content: 'This is an updated comment',
      };
      
      mockQuery.mockResolvedValue({
        rows: [{
          id: commentId,
          post_id: 'post-1',
          user_id: 'user-1',
          content: 'This is an updated comment',
          parent_comment_id: null,
          likes_count: 5,
          replies_count: 3,
          created_at: new Date(),
          updated_at: new Date(),
        }],
      });

      const comment = await commentRepository.update(commentId, updates);

      expect(comment).toBeDefined();
      expect(comment.id).toBe(commentId);
      expect(comment.content).toBe('This is an updated comment');
      expect(mockQuery).toHaveBeenCalled();
    });

    it('should throw an error when trying to update a non-existent comment', async () => {
      const commentId = 'non-existent-comment';
      const updates = {
        content: 'This is an updated comment',
      };
      
      mockQuery.mockResolvedValue({
        rows: [],
      });

      await expect(commentRepository.update(commentId, updates))
        .rejects.toThrow('Comment not found');
    });
  });

  describe('delete', () => {
    it('should delete a comment', async () => {
      const commentId = 'comment-1';
      
      mockQuery.mockResolvedValue({
        rowCount: 1,
      });

      await commentRepository.delete(commentId);

      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('incrementLikesCount', () => {
    it('should increment likes count for a comment', async () => {
      const commentId = 'comment-1';
      
      mockQuery.mockResolvedValue({
        rowCount: 1,
      });

      await commentRepository.incrementLikesCount(commentId);

      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('decrementLikesCount', () => {
    it('should decrement likes count for a comment', async () => {
      const commentId = 'comment-1';
      
      mockQuery.mockResolvedValue({
        rowCount: 1,
      });

      await commentRepository.decrementLikesCount(commentId);

      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('incrementRepliesCount', () => {
    it('should increment replies count for a comment', async () => {
      const commentId = 'comment-1';
      
      mockQuery.mockResolvedValue({
        rowCount: 1,
      });

      await commentRepository.incrementRepliesCount(commentId);

      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('decrementRepliesCount', () => {
    it('should decrement replies count for a comment', async () => {
      const commentId = 'comment-1';
      
      mockQuery.mockResolvedValue({
        rowCount: 1,
      });

      await commentRepository.decrementRepliesCount(commentId);

      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('addLikeReason', () => {
    it('should add a like reason to a comment', async () => {
      const commentId = 'comment-1';
      const reason = 'This comment is very helpful';
      
      mockQuery.mockResolvedValue({
        rows: [{
          id: commentId,
          post_id: 'post-1',
          user_id: 'user-1',
          content: 'This is a test comment',
          parent_comment_id: null,
          likes_count: 5,
          replies_count: 3,
          like_reason: reason,
          like_reasons_count: 1,
          created_at: new Date(),
          updated_at: new Date(),
        }],
      });

      const comment = await (commentRepository as any).addLikeReason(commentId, reason);

      expect(comment).toBeDefined();
      expect(comment.likeReason).toBe(reason);
      expect(comment.likeReasonsCount).toBe(1);
      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('addDislikeReason', () => {
    it('should add a dislike reason to a comment', async () => {
      const commentId = 'comment-1';
      const reason = 'This comment is not helpful';
      
      mockQuery.mockResolvedValue({
        rows: [{
          id: commentId,
          post_id: 'post-1',
          user_id: 'user-1',
          content: 'This is a test comment',
          parent_comment_id: null,
          likes_count: 5,
          replies_count: 3,
          dislike_reason: reason,
          dislike_reasons_count: 1,
          created_at: new Date(),
          updated_at: new Date(),
        }],
      });

      const comment = await (commentRepository as any).addDislikeReason(commentId, reason);

      expect(comment).toBeDefined();
      expect(comment.dislikeReason).toBe(reason);
      expect(comment.dislikeReasonsCount).toBe(1);
      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('addOpinion', () => {
    it('should add an opinion to a comment', async () => {
      const commentId = 'comment-1';
      const opinion = 'I have a different perspective on this';
      
      mockQuery.mockResolvedValue({
        rows: [{
          id: commentId,
          post_id: 'post-1',
          user_id: 'user-1',
          content: 'This is a test comment',
          parent_comment_id: null,
          likes_count: 5,
          replies_count: 3,
          opinion: opinion,
          opinions_count: 1,
          created_at: new Date(),
          updated_at: new Date(),
        }],
      });

      const comment = await (commentRepository as any).addOpinion(commentId, opinion);

      expect(comment).toBeDefined();
      expect(comment.opinion).toBe(opinion);
      expect(comment.opinionsCount).toBe(1);
      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('getAdvancedCommentById', () => {
    it('should retrieve an advanced comment by ID', async () => {
      const commentId = 'comment-1';
      
      mockQuery.mockResolvedValue({
        rows: [{
          id: commentId,
          post_id: 'post-1',
          user_id: 'user-1',
          content: 'This is a test comment',
          parent_comment_id: null,
          likes_count: 5,
          replies_count: 3,
          like_reason: 'This comment is very helpful',
          dislike_reason: null,
          opinion: 'I have a different perspective',
          like_reasons_count: 1,
          dislike_reasons_count: 0,
          opinions_count: 1,
          created_at: new Date(),
          updated_at: new Date(),
        }],
      });

      const comment = await (commentRepository as any).getAdvancedCommentById(commentId);

      expect(comment).toBeDefined();
      expect(comment?.id).toBe(commentId);
      expect(comment?.likeReason).toBe('This comment is very helpful');
      expect(comment?.opinion).toBe('I have a different perspective');
      expect(comment?.likeReasonsCount).toBe(1);
      expect(comment?.opinionsCount).toBe(1);
      expect(mockQuery).toHaveBeenCalled();
    });
  });
});