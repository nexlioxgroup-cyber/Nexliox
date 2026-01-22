import { RecommendationController } from '../../src/presentation/controllers/RecommendationController';
import { RecommendationService } from '../../src/application/services/RecommendationService';

// Mock RecommendationService
const mockRecommendationService = {
  generateRecommendations: jest.fn(),
  getRecommendationsByUserId: jest.fn(),
  getRecommendationById: jest.fn(),
  recordUserInteraction: jest.fn(),
  refreshUserRecommendations: jest.fn(),
  recordFeedback: jest.fn()
} as any;

describe('RecommendationController', () => {
  let recommendationController: RecommendationController;

  beforeEach(() => {
    jest.clearAllMocks();
    recommendationController = new RecommendationController(mockRecommendationService);
  });

  describe('registerRoutes', () => {
    it('should register all routes', async () => {
      const mockApp = {
        get: jest.fn(),
        post: jest.fn()
      };

      await recommendationController.registerRoutes(mockApp);

      // Verify all routes are registered
      expect(mockApp.get).toHaveBeenCalledWith('/recommendations', expect.any(Function));
      expect(mockApp.get).toHaveBeenCalledWith('/recommendations/:id', expect.any(Function));
      expect(mockApp.get).toHaveBeenCalledWith('/recommendations/user/:userId', expect.any(Function));
      expect(mockApp.get).toHaveBeenCalledWith('/recommend/candidates', expect.any(Function));
      
      expect(mockApp.post).toHaveBeenCalledWith('/recommendations/interaction', expect.any(Function));
      expect(mockApp.post).toHaveBeenCalledWith('/recommendations/refresh/:userId', expect.any(Function));
      expect(mockApp.post).toHaveBeenCalledWith('/recommend/serve', expect.any(Function));
      expect(mockApp.post).toHaveBeenCalledWith('/recommend/feedback', expect.any(Function));
      expect(mockApp.post).toHaveBeenCalledWith('/recommend/model/tune', expect.any(Function));
    });
  });

  describe('getRecommendations', () => {
    it('should return recommendations successfully', async () => {
      const mockRequest = {
        query: { userId: 'user123', limit: '10' }
      };
      
      const mockReply = {
        send: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      const mockRecommendations = [{ id: 'rec1', userId: 'user123' }];
      mockRecommendationService.generateRecommendations.mockResolvedValue(mockRecommendations);

      await (recommendationController as any).getRecommendations(mockRequest, mockReply);

      expect(mockReply.send).toHaveBeenCalledWith({
        success: true,
        data: mockRecommendations
      });
    });

    it('should return error when userId is missing', async () => {
      const mockRequest = {
        query: { limit: '10' }
      };
      
      const mockReply = {
        send: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await (recommendationController as any).getRecommendations(mockRequest, mockReply);

      expect(mockReply.status).toHaveBeenCalledWith(400);
      expect(mockReply.send).toHaveBeenCalledWith({
        success: false,
        error: 'userId is required'
      });
    });
  });

  describe('getRecommendationById', () => {
    it('should return recommendation by ID successfully', async () => {
      const mockRequest = {
        params: { id: 'rec123' }
      };
      
      const mockReply = {
        send: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      const mockRecommendation = { id: 'rec123', userId: 'user123' };
      mockRecommendationService.getRecommendationById.mockResolvedValue(mockRecommendation);

      await (recommendationController as any).getRecommendationById(mockRequest, mockReply);

      expect(mockReply.send).toHaveBeenCalledWith({
        success: true,
        data: mockRecommendation
      });
    });

    it('should return 404 when recommendation is not found', async () => {
      const mockRequest = {
        params: { id: 'nonexistent' }
      };
      
      const mockReply = {
        send: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      mockRecommendationService.getRecommendationById.mockResolvedValue(null);

      await (recommendationController as any).getRecommendationById(mockRequest, mockReply);

      expect(mockReply.status).toHaveBeenCalledWith(404);
      expect(mockReply.send).toHaveBeenCalledWith({
        success: false,
        error: 'Recommendation not found'
      });
    });
  });

  describe('getUserRecommendations', () => {
    it('should return user recommendations successfully', async () => {
      const mockRequest = {
        params: { userId: 'user123' },
        query: { limit: '5' }
      };
      
      const mockReply = {
        send: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      const mockRecommendations = [{ id: 'rec1', userId: 'user123' }];
      mockRecommendationService.getRecommendationsByUserId.mockResolvedValue(mockRecommendations);

      await (recommendationController as any).getUserRecommendations(mockRequest, mockReply);

      expect(mockRecommendationService.getRecommendationsByUserId).toHaveBeenCalledWith('user123', 5);
      expect(mockReply.send).toHaveBeenCalledWith({
        success: true,
        data: mockRecommendations
      });
    });

    it('should return error when userId is missing', async () => {
      const mockRequest = {
        params: {},
        query: { limit: '5' }
      };
      
      const mockReply = {
        send: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await (recommendationController as any).getUserRecommendations(mockRequest, mockReply);

      expect(mockReply.status).toHaveBeenCalledWith(400);
      expect(mockReply.send).toHaveBeenCalledWith({
        success: false,
        error: 'userId is required'
      });
    });
  });

  describe('recordInteraction', () => {
    it('should record interaction successfully', async () => {
      const mockRequest = {
        body: {
          userId: 'user123',
          contentItemId: 'item123',
          interactionType: 'click'
        }
      };
      
      const mockReply = {
        send: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      mockRecommendationService.recordUserInteraction.mockResolvedValue(undefined);

      await (recommendationController as any).recordInteraction(mockRequest, mockReply);

      expect(mockRecommendationService.recordUserInteraction).toHaveBeenCalledWith('user123', 'item123', 'click');
      expect(mockReply.send).toHaveBeenCalledWith({
        success: true,
        message: 'Interaction recorded successfully'
      });
    });

    it('should return error when required fields are missing', async () => {
      const mockRequest = {
        body: {
          userId: 'user123',
          contentItemId: 'item123'
          // interactionType is missing
        }
      };
      
      const mockReply = {
        send: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await (recommendationController as any).recordInteraction(mockRequest, mockReply);

      expect(mockReply.status).toHaveBeenCalledWith(400);
      expect(mockReply.send).toHaveBeenCalledWith({
        success: false,
        error: 'userId, contentItemId, and interactionType are required'
      });
    });
  });

  describe('refreshRecommendations', () => {
    it('should refresh recommendations successfully', async () => {
      const mockRequest = {
        params: { userId: 'user123' }
      };
      
      const mockReply = {
        send: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      const mockRecommendations = [{ id: 'rec1', userId: 'user123' }];
      mockRecommendationService.refreshUserRecommendations.mockResolvedValue(mockRecommendations);

      await (recommendationController as any).refreshRecommendations(mockRequest, mockReply);

      expect(mockRecommendationService.refreshUserRecommendations).toHaveBeenCalledWith('user123');
      expect(mockReply.send).toHaveBeenCalledWith({
        success: true,
        data: mockRecommendations
      });
    });

    it('should return error when userId is missing', async () => {
      const mockRequest = {
        params: {}
      };
      
      const mockReply = {
        send: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await (recommendationController as any).refreshRecommendations(mockRequest, mockReply);

      expect(mockReply.status).toHaveBeenCalledWith(400);
      expect(mockReply.send).toHaveBeenCalledWith({
        success: false,
        error: 'userId is required'
      });
    });
  });
});