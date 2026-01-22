import { PostRepository } from '../../src/domain/repositories/PostRepository';
import { PostgreSQLPostRepository } from '../../src/infrastructure/repositories/PostgreSQLPostRepository';
import { Post } from '../../src/domain/models/Post';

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

describe('PostRepository', () => {
  let postRepository: PostRepository;

  beforeEach(() => {
    postRepository = new PostgreSQLPostRepository(mockDbPool);
    mockQuery.mockClear();
  });

  describe('create', () => {
    it('should create a post in the database', async () => {
      const postData = {
        userId: 'user-1',
        content: 'This is a test post',
        mediaUrls: ['https://example.com/image.jpg'],
        visibility: 'public' as 'public' | 'followers_only' | 'private',
        tags: ['test', 'social'],
      };

      mockQuery.mockResolvedValue({
        rows: [{
          id: 'post-1',
          user_id: 'user-1',
          content: 'This is a test post',
          media_urls: ['https://example.com/image.jpg'],
          visibility: 'public' as 'public' | 'followers_only' | 'private',
          tags: ['test', 'social'],
          likes_count: 0,
          comments_count: 0,
          shares_count: 0,
          created_at: new Date(),
          updated_at: new Date(),
        }],
      });

      const post = await postRepository.create(postData);

      expect(post).toBeDefined();
      expect(post.userId).toBe('user-1');
      expect(post.content).toBe('This is a test post');
      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('findById', () => {
    it('should retrieve a post by ID', async () => {
      const postId = 'post-1';
      
      mockQuery.mockResolvedValue({
        rows: [{
          id: postId,
          user_id: 'user-1',
          content: 'This is a test post',
          media_urls: ['https://example.com/image.jpg'],
          visibility: 'public' as 'public' | 'followers_only' | 'private',
          tags: ['test', 'social'],
          likes_count: 5,
          comments_count: 3,
          shares_count: 2,
          created_at: new Date(),
          updated_at: new Date(),
        }],
      });

      const post = await postRepository.findById(postId);

      expect(post).toBeDefined();
      expect(post?.id).toBe(postId);
      expect(post?.userId).toBe('user-1');
      expect(mockQuery).toHaveBeenCalled();
    });

    it('should return null when post is not found', async () => {
      const postId = 'non-existent-post';
      
      mockQuery.mockResolvedValue({
        rows: [],
      });

      const post = await postRepository.findById(postId);

      expect(post).toBeNull();
      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('findByUserId', () => {
    it('should retrieve posts by user ID', async () => {
      const userId = 'user-1';
      
      mockQuery.mockResolvedValue({
        rows: [
          {
            id: 'post-1',
            user_id: userId,
            content: 'This is test post 1',
            media_urls: [],
            visibility: 'public' as 'public' | 'followers_only' | 'private',
            tags: ['test'],
            likes_count: 5,
            comments_count: 3,
            shares_count: 2,
            created_at: new Date(),
            updated_at: new Date(),
          },
          {
            id: 'post-2',
            user_id: userId,
            content: 'This is test post 2',
            media_urls: [],
            visibility: 'public' as 'public' | 'followers_only' | 'private',
            tags: ['social'],
            likes_count: 10,
            comments_count: 1,
            shares_count: 0,
            created_at: new Date(),
            updated_at: new Date(),
          }
        ],
      });

      const posts = await postRepository.findByUserId(userId);

      expect(posts).toBeDefined();
      expect(posts.length).toBe(2);
      expect(posts[0].userId).toBe(userId);
      expect(posts[1].userId).toBe(userId);
      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('update', () => {
    it('should update a post', async () => {
      const postId = 'post-1';
      const updates = {
        content: 'This is an updated test post',
        visibility: 'private' as 'public' | 'followers_only' | 'private',
      };
      
      mockQuery.mockResolvedValue({
        rows: [{
          id: postId,
          user_id: 'user-1',
          content: 'This is an updated test post',
          media_urls: ['https://example.com/image.jpg'],
          visibility: 'private' as 'public' | 'followers_only' | 'private',
          tags: ['test', 'social'],
          likes_count: 5,
          comments_count: 3,
          shares_count: 2,
          created_at: new Date(),
          updated_at: new Date(),
        }],
      });

      const post = await postRepository.update(postId, updates);

      expect(post).toBeDefined();
      expect(post.id).toBe(postId);
      expect(post.content).toBe('This is an updated test post');
      expect(post.visibility).toBe('private');
      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('delete', () => {
    it('should delete a post', async () => {
      const postId = 'post-1';
      
      mockQuery.mockResolvedValue({
        rowCount: 1,
      });

      await postRepository.delete(postId);

      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('incrementLikesCount', () => {
    it('should increment likes count for a post', async () => {
      const postId = 'post-1';
      
      mockQuery.mockResolvedValue({
        rowCount: 1,
      });

      await postRepository.incrementLikesCount(postId);

      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('decrementLikesCount', () => {
    it('should decrement likes count for a post', async () => {
      const postId = 'post-1';
      
      mockQuery.mockResolvedValue({
        rowCount: 1,
      });

      await postRepository.decrementLikesCount(postId);

      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('incrementCommentsCount', () => {
    it('should increment comments count for a post', async () => {
      const postId = 'post-1';
      
      mockQuery.mockResolvedValue({
        rowCount: 1,
      });

      await postRepository.incrementCommentsCount(postId);

      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('decrementCommentsCount', () => {
    it('should decrement comments count for a post', async () => {
      const postId = 'post-1';
      
      mockQuery.mockResolvedValue({
        rowCount: 1,
      });

      await postRepository.decrementCommentsCount(postId);

      expect(mockQuery).toHaveBeenCalled();
    });
  });
});