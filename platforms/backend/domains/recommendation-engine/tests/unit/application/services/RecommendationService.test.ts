import { RecommendationServiceImpl } from '../../../../src/application/services/RecommendationServiceImpl';
import { Recommendation, RecommendationEntity } from '../../../../src/domain/models/Recommendation';
import { ContentItem } from '../../../../src/domain/models/ContentItem';
import { UserPreference } from '../../../../src/domain/models/UserPreference';

// Mock repositories
const mockRecommendationRepository = {
  saveBatch: jest.fn(),
  findRecentByUserId: jest.fn(),
  findById: jest.fn(),
  save: jest.fn(),
  findByUserId: jest.fn()
};

const mockContentItemRepository = {
  findPopular: jest.fn(),
  findByCategory: jest.fn(),
  findByTags: jest.fn()
};

const mockUserPreferenceRepository = {
  findByUserId: jest.fn()
};

describe('RecommendationService', () => {
  let recommendationService: RecommendationServiceImpl;

  beforeEach(() => {
    recommendationService = new RecommendationServiceImpl(
      mockRecommendationRepository as any,
      mockContentItemRepository as any,
      mockUserPreferenceRepository as any
    );
    
    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('generateRecommendations', () => {
    it('should generate recommendations based on user preferences', async () => {
      // Arrange
      const userId = 'user123';
      const preferences: UserPreference[] = [
        {
          id: 'pref1',
          userId: 'user123',
          category: 'technology',
          preferenceValue: 'AI,ML',
          weight: 0.8,
          createdAt: new Date(),
          updatedAt: new Date(),
          personalizationOptOut: undefined
        }
      ];
      
      const contentItems: ContentItem[] = [
        {
          id: 'content1',
          title: 'AI in 2023',
          description: 'Latest trends in AI',
          category: 'technology',
          tags: ['AI', 'ML'],
          authorId: 'author1',
          createdAt: new Date(),
          updatedAt: new Date(),
          engagementScore: 95,
          safetyPenalty: 0
        }
      ];
      
      mockUserPreferenceRepository.findByUserId.mockResolvedValue(preferences);
      mockContentItemRepository.findByCategory.mockResolvedValue(contentItems);
      mockContentItemRepository.findByTags.mockResolvedValue(contentItems);
      mockRecommendationRepository.save.mockResolvedValue(
        RecommendationEntity.create(userId, [{ id: 'content1' }], { source: 'preferences' })
      );
      
      // Act
      const recommendations = await recommendationService.generateRecommendations({ userId });
      
      // Assert
      expect(recommendations).toHaveLength(1);
      expect(recommendations[0].userId).toBe(userId);
      expect(recommendations[0].candidates[0].id).toBe('content1');
      expect(mockUserPreferenceRepository.findByUserId).toHaveBeenCalledWith(userId);
    });

    it('should generate recommendations from popular content when no preferences', async () => {
      // Arrange
      const userId = 'user123';
      const popularContent: ContentItem[] = [
        {
          id: 'content1',
          title: 'Popular Content',
          description: 'Trending now',
          category: 'general',
          tags: ['trending'],
          authorId: 'author1',
          createdAt: new Date(),
          updatedAt: new Date(),
          engagementScore: 99,
          safetyPenalty: 0
        }
      ];
      
      mockUserPreferenceRepository.findByUserId.mockResolvedValue([]);
      mockContentItemRepository.findPopular.mockResolvedValue(popularContent);
      mockRecommendationRepository.save.mockResolvedValue(
        RecommendationEntity.create(userId, [{ id: 'content1' }], { source: 'popular' })
      );
      
      // Act
      const recommendations = await recommendationService.generateRecommendations({ userId });
      
      // Assert
      expect(recommendations).toHaveLength(1);
      expect(mockContentItemRepository.findPopular).toHaveBeenCalledWith(20);
    });
  });

  describe('getRecommendationsByUserId', () => {
    it('should retrieve recent recommendations for a user', async () => {
      // Arrange
      const userId = 'user123';
      const recommendations: Recommendation[] = [
        RecommendationEntity.create(userId, [{ id: 'content1' }], { source: 'popular' })
      ];
      
      mockRecommendationRepository.findByUserId.mockResolvedValue(recommendations);
      
      // Act
      const result = await recommendationService.getRecommendationsByUserId(userId);
      
      // Assert
      expect(result).toEqual(recommendations);
      expect(mockRecommendationRepository.findByUserId).toHaveBeenCalledWith(userId);
    });
  });

  describe('getRecommendationById', () => {
    it('should retrieve a recommendation by ID', async () => {
      // Arrange
      const recommendationId = 'rec123';
      const recommendation = RecommendationEntity.create('user123', [{ id: 'content1' }], { source: 'popular' });
      
      mockRecommendationRepository.findById.mockResolvedValue(recommendation);
      
      // Act
      const result = await recommendationService.getRecommendationById(recommendationId);
      
      // Assert
      expect(result).toEqual(recommendation);
      expect(mockRecommendationRepository.findById).toHaveBeenCalledWith(recommendationId);
    });
  });
});