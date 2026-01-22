import fastify from 'fastify';
import { RecommendationController } from '../../src/presentation/controllers/RecommendationController';
import { RecommendationService } from '../../src/application/services/RecommendationService';

// Mock the recommendation service
const mockRecommendationService = {
  generateRecommendations: jest.fn(),
  getRecommendationsByUserId: jest.fn(),
  getRecommendationById: jest.fn(),
  recordUserInteraction: jest.fn(),
  refreshUserRecommendations: jest.fn()
};

describe('API Integration Tests', () => {
  let app: any;

  beforeAll(() => {
    app = fastify({ logger: false });
    
    // Register routes
    const controller = new RecommendationController(mockRecommendationService as unknown as RecommendationService);
    controller.registerRoutes(app);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /recommendations', () => {
    it('should return recommendations for a valid user', async () => {
      // Arrange
      const mockRecommendations = [
        { id: 'rec1', userId: 'user123', contentItemId: 'content1', confidenceScore: 0.9, rank: 1 }
      ];
      
      mockRecommendationService.generateRecommendations.mockResolvedValue(mockRecommendations);

      // Act
      const response = await app.inject({
        method: 'GET',
        url: '/recommendations?userId=user123'
      });

      // Assert
      expect(response.statusCode).toBe(200);
      expect(JSON.parse(response.body)).toEqual({
        success: true,
        data: mockRecommendations
      });
    });

    it('should return 400 for missing userId', async () => {
      // Act
      const response = await app.inject({
        method: 'GET',
        url: '/recommendations'
      });

      // Assert
      expect(response.statusCode).toBe(400);
      expect(JSON.parse(response.body)).toEqual({
        success: false,
        error: 'userId is required'
      });
    });
  });

  describe('GET /recommendations/user/:userId', () => {
    it('should return user recommendations', async () => {
      // Arrange
      const userId = 'user123';
      const mockRecommendations = [
        { id: 'rec1', userId, contentItemId: 'content1', confidenceScore: 0.9, rank: 1 }
      ];
      
      mockRecommendationService.getRecommendationsByUserId.mockResolvedValue(mockRecommendations);

      // Act
      const response = await app.inject({
        method: 'GET',
        url: `/recommendations/user/${userId}`
      });

      // Assert
      expect(response.statusCode).toBe(200);
      expect(JSON.parse(response.body)).toEqual({
        success: true,
        data: mockRecommendations
      });
    });
  });

  describe('POST /recommendations/interaction', () => {
    it('should record user interaction', async () => {
      // Arrange
      const interactionData = {
        userId: 'user123',
        contentItemId: 'content456',
        interactionType: 'click'
      };
      
      mockRecommendationService.recordUserInteraction.mockResolvedValue(undefined);

      // Act
      const response = await app.inject({
        method: 'POST',
        url: '/recommendations/interaction',
        payload: interactionData
      });

      // Assert
      expect(response.statusCode).toBe(200);
      expect(JSON.parse(response.body)).toEqual({
        success: true,
        message: 'Interaction recorded successfully'
      });
    });
  });
});