import { Pool } from 'pg';
import { TemplateRepositoryImpl } from '../../src/infrastructure/repositories/TemplateRepositoryImpl';
import { Template } from '../../src/domain/models';

// Mock the database pool
const mockQuery = jest.fn();
const mockDbPool = {
  query: mockQuery
} as unknown as Pool;

describe('TemplateRepositoryImpl', () => {
  let templateRepository: TemplateRepositoryImpl;

  beforeEach(() => {
    templateRepository = new TemplateRepositoryImpl(mockDbPool);
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a template successfully', async () => {
      const templateData: Omit<Template, 'id' | 'createdAt' | 'updatedAt'> = {
        ownerId: 'user123',
        name: 'Test Template',
        description: 'A test template',
        public: true,
        usageCount: 0,
        rating: 0.00,
        ratingCount: 0,
        category: 'entertainment',
        tags: ['fun', 'test']
      };

      const mockResult = {
        rows: [{
          id: 'template123',
          owner_id: 'user123',
          name: 'Test Template',
          description: 'A test template',
          public: true,
          usage_count: 0,
          rating: 0.00,
          rating_count: 0,
          category: 'entertainment',
          tags: JSON.stringify(['fun', 'test']),
          metadata: null,
          created_at: new Date(),
          updated_at: new Date()
        }]
      };

      mockQuery.mockResolvedValue(mockResult);

      const result = await templateRepository.create(templateData);

      expect(result).toEqual({
        id: 'template123',
        ownerId: 'user123',
        name: 'Test Template',
        description: 'A test template',
        public: true,
        usageCount: 0,
        rating: 0.00,
        ratingCount: 0,
        category: 'entertainment',
        tags: ['fun', 'test'],
        metadata: undefined,
        createdAt: expect.any(Date),
        updatedAt: expect.any(Date)
      });

      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO templates'),
        [
          'user123',
          'Test Template',
          'A test template',
          true,
          0,
          0.00,
          0,
          'entertainment',
          JSON.stringify(['fun', 'test']),
          null
        ]
      );
    });
  });

  describe('findByCategory', () => {
    it('should find templates by category', async () => {
      const category = 'entertainment';
      const mockResult = {
        rows: [{
          id: 'template123',
          owner_id: 'user123',
          name: 'Test Template',
          public: true,
          usage_count: 10,
          rating: 4.5,
          rating_count: 5,
          category: 'entertainment',
          tags: JSON.stringify(['fun', 'test']),
          metadata: null,
          created_at: new Date(),
          updated_at: new Date()
        }]
      };

      mockQuery.mockResolvedValue(mockResult);

      const result = await templateRepository.findByCategory(category);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({
        id: 'template123',
        ownerId: 'user123',
        name: 'Test Template',
        public: true,
        usageCount: 10,
        rating: 4.5,
        ratingCount: 5,
        category: 'entertainment',
        tags: ['fun', 'test'],
        metadata: undefined,
        createdAt: expect.any(Date),
        updatedAt: expect.any(Date)
      });

      expect(mockQuery).toHaveBeenCalledWith(
        'SELECT * FROM templates WHERE category = $1 AND public = true ORDER BY rating DESC, usage_count DESC',
        [category]
      );
    });
  });

  describe('findByTag', () => {
    it('should find templates by tag', async () => {
      const tag = 'fun';
      const mockResult = {
        rows: [{
          id: 'template123',
          owner_id: 'user123',
          name: 'Test Template',
          public: true,
          usage_count: 10,
          rating: 4.5,
          rating_count: 5,
          category: 'entertainment',
          tags: JSON.stringify(['fun', 'test']),
          metadata: null,
          created_at: new Date(),
          updated_at: new Date()
        }]
      };

      mockQuery.mockResolvedValue(mockResult);

      const result = await templateRepository.findByTag(tag);

      expect(result).toHaveLength(1);
      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('SELECT * FROM templates WHERE tags ? $1'),
        [tag]
      );
    });
  });

  describe('searchByName', () => {
    it('should search templates by name', async () => {
      const name = 'test';
      const mockResult = {
        rows: [{
          id: 'template123',
          owner_id: 'user123',
          name: 'Test Template',
          public: true,
          usage_count: 10,
          rating: 4.5,
          rating_count: 5,
          category: 'entertainment',
          tags: JSON.stringify(['fun', 'test']),
          metadata: null,
          created_at: new Date(),
          updated_at: new Date()
        }]
      };

      mockQuery.mockResolvedValue(mockResult);

      const result = await templateRepository.searchByName(name);

      expect(result).toHaveLength(1);
      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('SELECT * FROM templates WHERE name ILIKE'),
        [`%${name}%`]
      );
    });
  });

  describe('findTopRated', () => {
    it('should find top rated templates', async () => {
      const limit = 5;
      const mockResult = {
        rows: [{
          id: 'template123',
          owner_id: 'user123',
          name: 'Test Template',
          public: true,
          usage_count: 10,
          rating: 4.5,
          rating_count: 5,
          category: 'entertainment',
          tags: JSON.stringify(['fun', 'test']),
          metadata: null,
          created_at: new Date(),
          updated_at: new Date()
        }]
      };

      mockQuery.mockResolvedValue(mockResult);

      const result = await templateRepository.findTopRated(limit);

      expect(result).toHaveLength(1);
      expect(mockQuery).toHaveBeenCalledWith(
        'SELECT * FROM templates WHERE public = true ORDER BY rating DESC, usage_count DESC LIMIT $1',
        [limit]
      );
    });
  });

  describe('updateRating', () => {
    it('should update template rating', async () => {
      const templateId = 'template123';
      const rating = 5;
      const mockResult = {
        rows: [{
          id: 'template123',
          owner_id: 'user123',
          name: 'Test Template',
          public: true,
          usage_count: 10,
          rating: 4.6,
          rating_count: 6,
          category: 'entertainment',
          tags: JSON.stringify(['fun', 'test']),
          metadata: null,
          created_at: new Date(),
          updated_at: new Date()
        }]
      };

      mockQuery.mockResolvedValue(mockResult);

      const result = await templateRepository.updateRating(templateId, rating);

      expect(result).toEqual({
        id: 'template123',
        ownerId: 'user123',
        name: 'Test Template',
        public: true,
        usageCount: 10,
        rating: 4.6,
        ratingCount: 6,
        category: 'entertainment',
        tags: ['fun', 'test'],
        metadata: undefined,
        createdAt: expect.any(Date),
        updatedAt: expect.any(Date)
      });

      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE templates'),
        [templateId, rating]
      );
    });

    it('should throw an error if template not found', async () => {
      const templateId = 'nonexistent';
      const rating = 5;
      const mockResult = {
        rows: []
      };

      mockQuery.mockResolvedValue(mockResult);

      await expect(templateRepository.updateRating(templateId, rating))
        .rejects
        .toThrow('Template not found');
    });
  });
});