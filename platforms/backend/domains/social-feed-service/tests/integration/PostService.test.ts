import { Pool, QueryResult } from 'pg';
import { SocialFeedServiceImpl } from '../../src/application/services/SocialFeedServiceImpl';
import { PostgreSQLPostRepository } from '../../src/infrastructure/repositories/PostgreSQLPostRepository';
import { Post } from '../../src/domain/models/Post';

// Mock database pool
const mockDbPool = {
  query: jest.fn()
} as unknown as Pool;

describe('PostService Integration', () => {
  let postService: SocialFeedServiceImpl;
  let postRepository: PostgreSQLPostRepository;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();

    // Initialize repositories
    postRepository = new PostgreSQLPostRepository(mockDbPool);

    // Initialize post service with mock dependencies
    postService = new SocialFeedServiceImpl(
      postRepository,
      {} as any, // commentRepository
      {} as any, // likeRepository
      {} as any, // feedRepository
      {} as any, // notificationService
      {} as any  // feedGenerationService
    );
  });

  describe('createPost', () => {
    it('should create a post successfully', async () => {
      const userId = 'user-1';
      const postData = {
        text: 'This is a test post',
        mediaRefs: ['http://example.com/media1.jpg', 'http://example.com/media2.jpg'],
        visibility: 'public'
      };
      
      const mockPost = {
        id: 'post-1',
        userId: userId,
        content: postData.text,
        mediaUrls: postData.mediaRefs,
        visibility: postData.visibility as 'public' | 'followers_only' | 'private',
        tags: [],
        likesCount: 0,
        commentsCount: 0,
        sharesCount: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null
      };

      // Mock database responses
      const mockQueryResult: QueryResult = { rows: [mockPost], rowCount: 1, command: '', oid: 0, fields: [] };
      (mockDbPool.query as jest.Mock).mockResolvedValueOnce(mockQueryResult); // create

      const post = await postService.createPost(userId, postData.text, postData.mediaRefs, postData.visibility);

      expect(post).toBeDefined();
      expect(post.userId).toBe(userId);
      expect(post.content).toBe(postData.text);
      expect(post.mediaUrls).toEqual(postData.mediaRefs);
      expect(post.visibility).toBe(postData.visibility);
    });

    it('should throw an error for invalid post data', async () => {
      const userId = 'user-1';
      const postData = {
        text: '', // Empty text
        mediaRefs: [],
        visibility: 'public'
      };

      await expect(
        postService.createPost(userId, postData.text, postData.mediaRefs, postData.visibility)
      ).rejects.toThrow('Content is required and must be a non-empty string');
    });
  });

  describe('getPostById', () => {
    it('should retrieve a post by ID', async () => {
      const postId = 'post-1';
      
      const mockPost = {
        id: postId,
        userId: 'user-1',
        content: 'This is a test post',
        mediaUrls: ['http://example.com/media1.jpg', 'http://example.com/media2.jpg'],
        visibility: 'public' as 'public' | 'followers_only' | 'private',
        tags: [],
        likesCount: 10,
        commentsCount: 5,
        sharesCount: 2,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null
      };

      // Mock database responses
      const mockQueryResult: QueryResult = { rows: [mockPost], rowCount: 1, command: '', oid: 0, fields: [] };
      (mockDbPool.query as jest.Mock).mockResolvedValueOnce(mockQueryResult); // findById

      const post = await postService.getPostById(postId);

      expect(post).toBeDefined();
      expect(post?.id).toBe(postId);
      expect(post?.content).toBe('This is a test post');
      expect(post?.likesCount).toBe(10);
    });

    it('should return null when post is not found', async () => {
      const postId = 'non-existent-post';
      
      // Mock database responses
      const mockQueryResult: QueryResult = { rows: [], rowCount: 0, command: '', oid: 0, fields: [] };
      (mockDbPool.query as jest.Mock).mockResolvedValueOnce(mockQueryResult); // findById

      const post = await postService.getPostById(postId);

      expect(post).toBeNull();
    });
  });

  describe('updatePost', () => {
    it('should update a post successfully', async () => {
      const postId = 'post-1';
      const updates = {
        content: 'Updated post text',
        visibility: 'followers_only' as 'public' | 'followers_only' | 'private'
      };
      
      const originalPost = {
        id: postId,
        userId: 'user-1',
        content: 'Original post text',
        mediaUrls: ['http://example.com/media1.jpg'],
        visibility: 'public' as 'public' | 'followers_only' | 'private',
        tags: [],
        likesCount: 0,
        commentsCount: 0,
        sharesCount: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null
      };

      const updatedPost = {
        ...originalPost,
        content: 'Updated post text',
        visibility: 'followers_only' as 'public' | 'followers_only' | 'private',
        updatedAt: new Date(),
      };

      // Mock database responses
      const mockQueryResult1: QueryResult = { rows: [originalPost], rowCount: 1, command: '', oid: 0, fields: [] };
      const mockQueryResult2: QueryResult = { rows: [updatedPost], rowCount: 1, command: '', oid: 0, fields: [] };
      
      (mockDbPool.query as jest.Mock)
        .mockResolvedValueOnce(mockQueryResult1) // findById
        .mockResolvedValueOnce(mockQueryResult2); // update

      const post = await postService.updatePost(postId, updates);

      expect(post).toBeDefined();
      expect(post.id).toBe(postId);
      expect(post.content).toBe('Updated post text');
      expect(post.visibility).toBe('followers_only');
    });

    it('should throw an error if post is not found', async () => {
      const postId = 'non-existent-post';
      const updates = {
        content: 'Updated post text'
      };

      // Mock database responses
      const mockQueryResult: QueryResult = { rows: [], rowCount: 0, command: '', oid: 0, fields: [] };
      (mockDbPool.query as jest.Mock).mockResolvedValueOnce(mockQueryResult); // findById

      await expect(
        postService.updatePost(postId, updates)
      ).rejects.toThrow('Post not found');
    });
  });

  describe('deletePost', () => {
    it('should delete a post successfully', async () => {
      const postId = 'post-1';
      
      // Mock database responses
      const mockQueryResult: QueryResult = { rows: [], rowCount: 1, command: '', oid: 0, fields: [] };
      (mockDbPool.query as jest.Mock).mockResolvedValueOnce(mockQueryResult); // delete

      await expect(postService.deletePost(postId)).resolves.not.toThrow();
      expect(mockDbPool.query).toHaveBeenCalled();
    });
  });
});