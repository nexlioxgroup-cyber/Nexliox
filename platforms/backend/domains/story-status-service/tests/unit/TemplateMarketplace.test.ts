import { TemplateServiceImpl } from '../../src/application/services/TemplateServiceImpl';
import { TemplateRepository } from '../../src/domain/repositories';
import { Template } from '../../src/domain/models';

// Mock the repository
const mockTemplateRepository: jest.Mocked<TemplateRepository> = {
  create: jest.fn(),
  findById: jest.fn(),
  findByOwnerId: jest.fn(),
  findPublic: jest.fn(),
  findByCategory: jest.fn(),
  findByTag: jest.fn(),
  searchByName: jest.fn(),
  findTopRated: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  incrementUsage: jest.fn(),
  updateRating: jest.fn()
};

describe('Template Marketplace', () => {
  let templateService: TemplateServiceImpl;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
    
    // Create service instance
    templateService = new TemplateServiceImpl(mockTemplateRepository);
  });

  describe('createTemplate', () => {
    it('should create a template with all required fields', async () => {
      const templateData = {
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

      const expectedTemplate: Template = {
        id: 'template123',
        createdAt: new Date(),
        updatedAt: new Date(),
        ...templateData
      };

      mockTemplateRepository.create.mockResolvedValue(expectedTemplate);

      const result = await templateService.createTemplate(templateData);

      expect(result).toEqual(expectedTemplate);
      expect(mockTemplateRepository.create).toHaveBeenCalledWith({
        ...templateData,
        usageCount: 0,
        rating: 0.00,
        ratingCount: 0
      });
    });

    it('should throw an error if template name is missing', async () => {
      const templateData = {
        ownerId: 'user123',
        public: true,
        usageCount: 0
      } as any;

      await expect(templateService.createTemplate(templateData))
        .rejects
        .toThrow('Template name is required');
    });
  });

  describe('getTemplatesByCategory', () => {
    it('should get templates by category', async () => {
      const category = 'entertainment';
      const templates: Template[] = [
        {
          id: 'template1',
          ownerId: 'user1',
          name: 'Template 1',
          public: true,
          usageCount: 10,
          rating: 4.5,
          ratingCount: 5,
          category: 'entertainment',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      mockTemplateRepository.findByCategory.mockResolvedValue(templates);

      const result = await templateService.getTemplatesByCategory(category);

      expect(result).toEqual(templates);
      expect(mockTemplateRepository.findByCategory).toHaveBeenCalledWith(category);
    });

    it('should throw an error if category is missing', async () => {
      await expect(templateService.getTemplatesByCategory(''))
        .rejects
        .toThrow('Category is required');
    });
  });

  describe('getTemplatesByTag', () => {
    it('should get templates by tag', async () => {
      const tag = 'fun';
      const templates: Template[] = [
        {
          id: 'template1',
          ownerId: 'user1',
          name: 'Template 1',
          public: true,
          usageCount: 10,
          rating: 4.5,
          ratingCount: 5,
          category: 'entertainment',
          tags: ['fun', 'test'],
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      mockTemplateRepository.findByTag.mockResolvedValue(templates);

      const result = await templateService.getTemplatesByTag(tag);

      expect(result).toEqual(templates);
      expect(mockTemplateRepository.findByTag).toHaveBeenCalledWith(tag);
    });

    it('should throw an error if tag is missing', async () => {
      await expect(templateService.getTemplatesByTag(''))
        .rejects
        .toThrow('Tag is required');
    });
  });

  describe('searchTemplatesByName', () => {
    it('should search templates by name', async () => {
      const name = 'test';
      const templates: Template[] = [
        {
          id: 'template1',
          ownerId: 'user1',
          name: 'Test Template',
          public: true,
          usageCount: 10,
          rating: 4.5,
          ratingCount: 5,
          category: 'entertainment',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      mockTemplateRepository.searchByName.mockResolvedValue(templates);

      const result = await templateService.searchTemplatesByName(name);

      expect(result).toEqual(templates);
      expect(mockTemplateRepository.searchByName).toHaveBeenCalledWith(name);
    });

    it('should throw an error if name is missing', async () => {
      await expect(templateService.searchTemplatesByName(''))
        .rejects
        .toThrow('Name is required');
    });
  });

  describe('getTopRatedTemplates', () => {
    it('should get top rated templates', async () => {
      const templates: Template[] = [
        {
          id: 'template1',
          ownerId: 'user1',
          name: 'Template 1',
          public: true,
          usageCount: 10,
          rating: 4.5,
          ratingCount: 5,
          category: 'entertainment',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      mockTemplateRepository.findTopRated.mockResolvedValue(templates);

      const result = await templateService.getTopRatedTemplates(10);

      expect(result).toEqual(templates);
      expect(mockTemplateRepository.findTopRated).toHaveBeenCalledWith(10);
    });
  });

  describe('rateTemplate', () => {
    it('should rate a template successfully', async () => {
      const templateId = 'template123';
      const rating = 5;
      const updatedTemplate: Template = {
        id: templateId,
        ownerId: 'user1',
        name: 'Template 1',
        public: true,
        usageCount: 10,
        rating: 4.6,
        ratingCount: 6,
        category: 'entertainment',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockTemplateRepository.updateRating.mockResolvedValue(updatedTemplate);

      const result = await templateService.rateTemplate(templateId, rating);

      expect(result).toEqual(updatedTemplate);
      expect(mockTemplateRepository.updateRating).toHaveBeenCalledWith(templateId, rating);
    });

    it('should throw an error if template ID is missing', async () => {
      await expect(templateService.rateTemplate('', 5))
        .rejects
        .toThrow('Template ID is required');
    });

    it('should throw an error if rating is out of range', async () => {
      await expect(templateService.rateTemplate('template123', 0))
        .rejects
        .toThrow('Rating must be between 1 and 5');
        
      await expect(templateService.rateTemplate('template123', 6))
        .rejects
        .toThrow('Rating must be between 1 and 5');
    });
  });
});