import { FastifyInstance } from 'fastify';
import { TemplateController } from '../../src/presentation/controllers/TemplateController';
import { TemplateService } from '../../src/application/services/TemplateService';
import { Template } from '../../src/domain/models';

// Mock Fastify instance
const mockFastify = {
  post: jest.fn(),
  get: jest.fn(),
  patch: jest.fn(),
  delete: jest.fn()
};

// Mock TemplateService
const mockTemplateService = {
  createTemplate: jest.fn(),
  getTemplateById: jest.fn(),
  getTemplatesByOwnerId: jest.fn(),
  getPublicTemplates: jest.fn(),
  updateTemplate: jest.fn(),
  deleteTemplate: jest.fn(),
  incrementTemplateUsage: jest.fn()
};

describe('TemplateController', () => {
  let templateController: TemplateController;
  let fastify: FastifyInstance;

  beforeEach(() => {
    templateController = new TemplateController(mockTemplateService as unknown as TemplateService);
    fastify = mockFastify as unknown as FastifyInstance;
    
    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('registerRoutes', () => {
    it('should register all routes', async () => {
      await templateController.registerRoutes(fastify);
      
      // Check that all routes are registered
      expect(fastify.post).toHaveBeenCalledWith('/templates', expect.any(Function));
      expect(fastify.get).toHaveBeenCalledWith('/templates/:templateId', expect.any(Function));
      expect(fastify.get).toHaveBeenCalledWith('/templates/user/:userId', expect.any(Function));
      expect(fastify.get).toHaveBeenCalledWith('/templates/public', expect.any(Function));
      expect(fastify.patch).toHaveBeenCalledWith('/templates/:templateId', expect.any(Function));
      expect(fastify.delete).toHaveBeenCalledWith('/templates/:templateId', expect.any(Function));
      expect(fastify.post).toHaveBeenCalledWith('/templates/:templateId/use', expect.any(Function));
    });
  });

  describe('POST /templates', () => {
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
      
      mockTemplateService.createTemplate.mockResolvedValue(expectedTemplate);
      
      await templateController.registerRoutes(fastify);
      
      // Get the handler function for POST /templates
      const postHandler = (fastify.post as jest.Mock).mock.calls.find(call => call[0] === '/templates')[1];
      
      // Mock request and reply objects
      const mockRequest = {
        body: templateData,
        log: { error: jest.fn() }
      };
      
      const mockReply = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn()
      };
      
      await postHandler(mockRequest, mockReply);
      
      expect(mockReply.status).toHaveBeenCalledWith(201);
      expect(mockReply.send).toHaveBeenCalledWith({ template: expectedTemplate });
    });
  });

  describe('GET /templates/:templateId', () => {
    it('should return a template by ID', async () => {
      const template = {
        id: 'template123',
        ownerId: 'user123',
        public: false,
        usageCount: 5,
        metadata: { name: 'test template' },
        createdAt: new Date()
      };
      
      mockTemplateService.getTemplateById.mockResolvedValue(template);
      
      await templateController.registerRoutes(fastify);
      
      // Get the handler function for GET /templates/:templateId
      const getHandler = (fastify.get as jest.Mock).mock.calls.find(call => call[0] === '/templates/:templateId')[1];
      
      // Mock request and reply objects
      const mockRequest = {
        params: { templateId: 'template123' },
        log: { error: jest.fn() }
      };
      
      const mockReply = {
        send: jest.fn()
      };
      
      await getHandler(mockRequest, mockReply);
      
      expect(mockReply.send).toHaveBeenCalledWith({ template });
    });
    
    it('should return 404 if template is not found', async () => {
      mockTemplateService.getTemplateById.mockResolvedValue(null);
      
      await templateController.registerRoutes(fastify);
      
      // Get the handler function for GET /templates/:templateId
      const getHandler = (fastify.get as jest.Mock).mock.calls.find(call => call[0] === '/templates/:templateId')[1];
      
      // Mock request and reply objects
      const mockRequest = {
        params: { templateId: 'nonexistent' },
        log: { error: jest.fn() }
      };
      
      const mockReply = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn()
      };
      
      await getHandler(mockRequest, mockReply);
      
      expect(mockReply.status).toHaveBeenCalledWith(404);
      expect(mockReply.send).toHaveBeenCalledWith({ error: 'Template not found' });
    });
  });

  describe('POST /templates/:templateId/use', () => {
    it('should increment template usage count', async () => {
      const template = {
        id: 'template123',
        ownerId: 'user123',
        public: false,
        usageCount: 6,
        metadata: { name: 'test template' },
        createdAt: new Date()
      };
      
      mockTemplateService.incrementTemplateUsage.mockResolvedValue(template);
      
      await templateController.registerRoutes(fastify);
      
      // Get the handler function for POST /templates/:templateId/use
      const postUseHandler = (fastify.post as jest.Mock).mock.calls.find(call => call[0] === '/templates/:templateId/use')[1];
      
      // Mock request and reply objects
      const mockRequest = {
        params: { templateId: 'template123' },
        log: { error: jest.fn() }
      };
      
      const mockReply = {
        send: jest.fn()
      };
      
      await postUseHandler(mockRequest, mockReply);
      
      expect(mockReply.send).toHaveBeenCalledWith({ template });
    });
    
    it('should return 404 if template is not found when incrementing usage', async () => {
      mockTemplateService.incrementTemplateUsage.mockRejectedValue(new Error('Template not found'));
      
      await templateController.registerRoutes(fastify);
      
      // Get the handler function for POST /templates/:templateId/use
      const postUseHandler = (fastify.post as jest.Mock).mock.calls.find(call => call[0] === '/templates/:templateId/use')[1];
      
      // Mock request and reply objects
      const mockRequest = {
        params: { templateId: 'nonexistent' },
        log: { error: jest.fn() }
      };
      
      const mockReply = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn()
      };
      
      await postUseHandler(mockRequest, mockReply);
      
      expect(mockReply.status).toHaveBeenCalledWith(404);
      expect(mockReply.send).toHaveBeenCalledWith({ error: 'Template not found' });
    });
  });
});