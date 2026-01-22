import { TemplateServiceImpl } from '../../src/application/services/TemplateServiceImpl';
import { Template } from '../../src/domain/models';

// Mock repositories
const mockTemplateRepository = {
  create: jest.fn(),
  findById: jest.fn(),
  findByOwnerId: jest.fn(),
  findPublic: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  incrementUsage: jest.fn()
};

describe('TemplateService', () => {
  let templateService: TemplateServiceImpl;

  beforeEach(() => {
    templateService = new TemplateServiceImpl(
      mockTemplateRepository as any
    );
    
    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('createTemplate', () => {
    it('should create a template', async () => {
      const templateData = {
        ownerId: 'user123',
        public: false,
        usageCount: 0,
        metadata: { name: 'test template' }
      };
      
      const expectedTemplate = {
        ...templateData,
        id: 'template123',
        createdAt: new Date()
      };
      
      mockTemplateRepository.create.mockResolvedValue(expectedTemplate);
      
      const result = await templateService.createTemplate(templateData);
      
      expect(result).toEqual(expectedTemplate);
      expect(mockTemplateRepository.create).toHaveBeenCalledWith(templateData);
    });

    it('should throw an error if owner ID is missing', async () => {
      const templateData = {
        public: false,
        usageCount: 0,
        metadata: { name: 'test template' }
      } as any;
      
      await expect(templateService.createTemplate(templateData))
        .rejects
        .toThrow('Owner ID is required');
    });
  });

  describe('getTemplateById', () => {
    it('should return a template by ID', async () => {
      const template = {
        id: 'template123',
        ownerId: 'user123',
        public: false,
        usageCount: 5,
        metadata: { name: 'test template' },
        createdAt: new Date()
      };
      
      mockTemplateRepository.findById.mockResolvedValue(template);
      
      const result = await templateService.getTemplateById('template123');
      
      expect(result).toEqual(template);
      expect(mockTemplateRepository.findById).toHaveBeenCalledWith('template123');
    });

    it('should return null if template is not found', async () => {
      mockTemplateRepository.findById.mockResolvedValue(null);
      
      const result = await templateService.getTemplateById('nonexistent');
      
      expect(result).toBeNull();
    });
  });

  describe('getTemplatesByOwnerId', () => {
    it('should return templates by owner ID', async () => {
      const templates = [
        {
          id: 'template1',
          ownerId: 'user123',
          public: false,
          usageCount: 5,
          metadata: { name: 'template 1' },
          createdAt: new Date()
        },
        {
          id: 'template2',
          ownerId: 'user123',
          public: true,
          usageCount: 10,
          metadata: { name: 'template 2' },
          createdAt: new Date()
        }
      ];
      
      mockTemplateRepository.findByOwnerId.mockResolvedValue(templates);
      
      const result = await templateService.getTemplatesByOwnerId('user123');
      
      expect(result).toEqual(templates);
      expect(mockTemplateRepository.findByOwnerId).toHaveBeenCalledWith('user123');
    });
  });

  describe('getPublicTemplates', () => {
    it('should return public templates', async () => {
      const templates = [
        {
          id: 'template1',
          ownerId: 'user123',
          public: true,
          usageCount: 5,
          metadata: { name: 'public template 1' },
          createdAt: new Date()
        }
      ];
      
      mockTemplateRepository.findPublic.mockResolvedValue(templates);
      
      const result = await templateService.getPublicTemplates();
      
      expect(result).toEqual(templates);
      expect(mockTemplateRepository.findPublic).toHaveBeenCalled();
    });
  });

  describe('updateTemplate', () => {
    it('should update a template', async () => {
      const template = {
        id: 'template123',
        ownerId: 'user123',
        public: true,
        usageCount: 5,
        metadata: { name: 'updated template' },
        createdAt: new Date()
      };
      
      mockTemplateRepository.update.mockResolvedValue(template);
      
      const result = await templateService.updateTemplate(template);
      
      expect(result).toEqual(template);
      expect(mockTemplateRepository.update).toHaveBeenCalledWith(template);
    });

    it('should throw an error if template ID is missing', async () => {
      const template = {
        ownerId: 'user123',
        public: true,
        usageCount: 5,
        metadata: { name: 'updated template' },
        createdAt: new Date()
      } as any;
      
      await expect(templateService.updateTemplate(template))
        .rejects
        .toThrow('Template ID is required');
    });
  });

  describe('deleteTemplate', () => {
    it('should delete a template', async () => {
      await templateService.deleteTemplate('template123');
      
      expect(mockTemplateRepository.delete).toHaveBeenCalledWith('template123');
    });
  });

  describe('incrementTemplateUsage', () => {
    it('should increment template usage count', async () => {
      const template = {
        id: 'template123',
        ownerId: 'user123',
        public: false,
        usageCount: 6,
        metadata: { name: 'test template' },
        createdAt: new Date()
      };
      
      mockTemplateRepository.incrementUsage.mockResolvedValue(template);
      
      const result = await templateService.incrementTemplateUsage('template123');
      
      expect(result).toEqual(template);
      expect(mockTemplateRepository.incrementUsage).toHaveBeenCalledWith('template123');
    });

    it('should throw an error if template ID is missing', async () => {
      await expect(templateService.incrementTemplateUsage(''))
        .rejects
        .toThrow('Template ID is required');
    });
  });
});