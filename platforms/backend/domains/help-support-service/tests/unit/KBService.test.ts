import { describe, it, expect, beforeEach } from '@jest/globals';
import { KBServiceImpl } from '../../src/application/services/KBServiceImpl';

describe('KBService', () => {
  let kbService: KBServiceImpl;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
    
    // Create service
    kbService = new KBServiceImpl();
  });

  describe('createArticle', () => {
    it('should create a new KB article', async () => {
      const article = await kbService.createArticle(
        'Test Article',
        'This is a test article',
        ['test', 'article']
      );

      expect(article).toHaveProperty('id');
      expect(article.title).toBe('Test Article');
      expect(article.content).toBe('This is a test article');
      expect(article.tags).toEqual(['test', 'article']);
    });
  });

  describe('getArticleById', () => {
    it('should retrieve a KB article by ID', async () => {
      const article = await kbService.getArticleById('1');

      expect(article).not.toBeNull();
      if (article) {
        expect(article.id).toBe('1');
        expect(article.title).toBe('How to reset your password');
      }
    });

    it('should return null for non-existent article', async () => {
      const article = await kbService.getArticleById('non-existent');

      expect(article).toBeNull();
    });
  });

  describe('updateArticle', () => {
    it('should update a KB article', async () => {
      const updates = {
        title: 'Updated Article',
        content: 'This is an updated article'
      };

      const article = await kbService.updateArticle('1', updates);

      expect(article.id).toBe('1');
      expect(article.title).toBe('Updated Article');
      expect(article.content).toBe('This is an updated article');
    });

    it('should throw error for non-existent article', async () => {
      const updates = {
        title: 'Updated Article'
      };

      await expect(kbService.updateArticle('non-existent', updates))
        .rejects
        .toThrow('Article with id non-existent not found');
    });
  });

  describe('deleteArticle', () => {
    it('should delete a KB article', async () => {
      // This is a void method, so we just check that it doesn't throw
      await expect(kbService.deleteArticle('1')).resolves.toBeUndefined();
    });
  });

  describe('searchKB', () => {
    it('should search KB articles', async () => {
      const results = await kbService.searchKB('test');

      expect(results).toHaveLength(3);
      expect(results[0]).toHaveProperty('id');
      expect(results[0]).toHaveProperty('title');
      expect(results[0]).toHaveProperty('content');
      expect(results[0]).toHaveProperty('relevanceScore');
    });
  });

  describe('refreshEmbeddings', () => {
    it('should refresh embeddings', async () => {
      // This is a void method, so we just check that it doesn't throw
      await expect(kbService.refreshEmbeddings()).resolves.toBeUndefined();
    });
  });

  describe('getEmbeddingForArticle', () => {
    it('should get embedding for existing article', async () => {
      const embedding = await kbService.getEmbeddingForArticle('1');

      expect(embedding).not.toBeNull();
      expect(embedding).toEqual([0.1, 0.2, 0.3, 0.4, 0.5]);
    });

    it('should return null for non-existent article', async () => {
      const embedding = await kbService.getEmbeddingForArticle('non-existent');

      expect(embedding).toBeNull();
    });
  });
});