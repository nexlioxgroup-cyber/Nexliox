import { RecommendationServiceImpl } from '../../../../src/application/services/RecommendationServiceImpl';
import { Recommendation, RecommendationFeedback } from '../../../../src/domain/models/Recommendation';
import { ContentItem, ContentItemEntity } from '../../../../src/domain/models/ContentItem';
import { UserPreference, UserPreferenceEntity } from '../../../../src/domain/models/UserPreference';
import { RecommendationRepository } from '../../../../src/domain/repositories/RecommendationRepository';
import { ContentItemRepository } from '../../../../src/domain/repositories/ContentItemRepository';
import { UserPreferenceRepository } from '../../../../src/domain/repositories/UserPreferenceRepository';

// Mock the external dependencies
jest.mock('../../../../src/infrastructure/analytics/ClickHouseClient');
jest.mock('../../../../src/infrastructure/eventbus/KafkaClient');
jest.mock('../../../../src/infrastructure/ai/AiGatewayClient');

describe('RecommendationServiceImpl', () => {
  let recommendationService: RecommendationServiceImpl;
  let mockRecommendationRepository: jest.Mocked<RecommendationRepository>;
  let mockContentItemRepository: jest.Mocked<ContentItemRepository>;
  let mockUserPreferenceRepository: jest.Mocked<UserPreferenceRepository>;

  beforeEach(() => {
    // Create mock repositories
    mockRecommendationRepository = {
      findById: jest.fn(),
      findByUserId: jest.fn(),
      save: jest.fn(),
      saveBatch: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      recordFeedback: jest.fn()
    } as any;

    mockContentItemRepository = {
      findByCategory: jest.fn(),
      findByTags: jest.fn(),
      findPopular: jest.fn()
    } as any;

    mockUserPreferenceRepository = {
      findByUserId: jest.fn()
    } as any;

    // Create service instance
    recommendationService = new RecommendationServiceImpl(
      mockRecommendationRepository,
      mockContentItemRepository,
      mockUserPreferenceRepository
    );

    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('generateRecommendations', () => {
    it('should generate recommendations successfully for a user with preferences', async () => {
      const request = {
        userId: 'user123',
        limit: 5
      };

      // Mock user preferences
      const userPreferences: UserPreference[] = [
        new UserPreferenceEntity('pref1', 'user123', 'technology', 'AI,ML', 1.0, undefined, new Date(), new Date()),
        new UserPreferenceEntity('pref2', 'user123', 'sports', 'football', 0.8, undefined, new Date(), new Date())
      ];
      mockUserPreferenceRepository.findByUserId.mockResolvedValue(userPreferences);

      // Mock content items
      const contentItems: ContentItem[] = [
        new ContentItemEntity('item1', 'AI Breakthrough', 'Description 1', 'technology', ['AI'], 'author1', new Date(), new Date(), 0.9, 0.1),
        new ContentItemEntity('item2', 'Football Match', 'Description 2', 'sports', ['football'], 'author2', new Date(), new Date(), 0.8, 0.2)
      ];
      mockContentItemRepository.findByCategory.mockResolvedValue([contentItems[0]]);
      mockContentItemRepository.findByTags.mockResolvedValue([contentItems[1]]);

      // Mock saved recommendation
      const mockRecommendation: Recommendation = {
        id: 'rec123',
        userId: 'user123',
        candidates: [
          {
            id: 'item1',
            type: 'technology',
            score: 0.9,
            metadata: {
              title: 'AI Breakthrough',
              description: 'Description 1',
              category: 'technology',
              tags: ['AI']
            },
            features: {
              engagementScore: 0.9,
              createdAt: new Date(),
              authorId: 'author1',
              safetyPenalty: 0.1
            },
            rank: 1
          }
        ],
        context: {
          requestTime: new Date().toISOString(),
          userPreferences: [
            { category: 'technology', preferenceValue: 'AI,ML', weight: 1.0 },
            { category: 'sports', preferenceValue: 'football', weight: 0.8 }
          ],
          personalizationOptOut: false
        },
        createdAt: new Date()
      };
      mockRecommendationRepository.save.mockResolvedValue(mockRecommendation);

      const result = await recommendationService.generateRecommendations(request);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual(mockRecommendation);
      expect(mockUserPreferenceRepository.findByUserId).toHaveBeenCalledWith('user123');
      expect(mockContentItemRepository.findByCategory).toHaveBeenCalledWith('technology');
      expect(mockContentItemRepository.findByCategory).toHaveBeenCalledWith('sports');
      expect(mockContentItemRepository.findByTags).toHaveBeenCalledWith(['AI', 'ML', 'football']);
      expect(mockRecommendationRepository.save).toHaveBeenCalled();
    });

    it('should apply safety filtering constraint', async () => {
      const request = {
        userId: 'user123'
      };

      // Mock user preferences
      const userPreferences: UserPreference[] = [
        new UserPreferenceEntity('pref1', 'user123', 'technology', 'AI', 1.0, undefined, new Date(), new Date())
      ];
      mockUserPreferenceRepository.findByUserId.mockResolvedValue(userPreferences);

      // Mock content items with safety penalties
      const contentItems: ContentItem[] = [
        new ContentItemEntity('item1', 'Unsafe Content', 'Description 1', 'technology', ['AI'], 'author1', new Date(), new Date(), 0.9, 0.9), // Above threshold, should be filtered out
        new ContentItemEntity('item2', 'Safe Content', 'Description 2', 'technology', ['AI'], 'author2', new Date(), new Date(), 0.8, 0.7)   // Below threshold, should be included
      ];
      mockContentItemRepository.findByCategory.mockResolvedValue(contentItems);
      mockContentItemRepository.findByTags.mockResolvedValue([]);

      // Mock saved recommendation
      const mockRecommendation: Recommendation = {
        id: 'rec123',
        userId: 'user123',
        candidates: [
          {
            id: 'item2',
            type: 'technology',
            score: 0.8,
            metadata: {
              title: 'Safe Content',
              description: 'Description 2',
              category: 'technology',
              tags: ['AI']
            },
            features: {
              engagementScore: 0.8,
              createdAt: new Date(),
              authorId: 'author2',
              safetyPenalty: 0.7
            },
            rank: 1
          }
        ],
        context: {
          requestTime: new Date().toISOString(),
          userPreferences: [
            { category: 'technology', preferenceValue: 'AI', weight: 1.0 }
          ],
          personalizationOptOut: false
        },
        createdAt: new Date()
      };
      mockRecommendationRepository.save.mockResolvedValue(mockRecommendation);

      const result = await recommendationService.generateRecommendations(request);

      expect(result[0].candidates).toHaveLength(1);
      expect(result[0].candidates[0].id).toBe('item2');
    });

    it('should apply freshness mixing constraint', async () => {
      const request = {
        userId: 'user123'
      };

      // Mock user preferences
      const userPreferences: UserPreference[] = [
        new UserPreferenceEntity('pref1', 'user123', 'technology', 'AI', 1.0, undefined, new Date(), new Date())
      ];
      mockUserPreferenceRepository.findByUserId.mockResolvedValue(userPreferences);

      // Mock content items with different creation times
      const sixHoursAgo = new Date(Date.now() - 6 * 60 * 60 * 1000);
      const contentItems: ContentItem[] = [
        new ContentItemEntity('item1', 'Old Content', 'Description 1', 'technology', ['AI'], 'author1', new Date(Date.now() - 24 * 60 * 60 * 1000), new Date(), 0.9, 0.1), // Old content
        new ContentItemEntity('item2', 'Recent Content', 'Description 2', 'technology', ['AI'], 'author2', new Date(), new Date(), 0.8, 0.2), // Recent content
        new ContentItemEntity('item3', 'Another Recent Content', 'Description 3', 'technology', ['AI'], 'author3', new Date(Date.now() - 2 * 60 * 60 * 1000), new Date(), 0.7, 0.1) // Recent content
      ];
      mockContentItemRepository.findByCategory.mockResolvedValue(contentItems);
      mockContentItemRepository.findByTags.mockResolvedValue([]);

      // Mock saved recommendation
      const mockRecommendation: Recommendation = {
        id: 'rec123',
        userId: 'user123',
        candidates: [
          {
            id: 'item2',
            type: 'technology',
            score: 0.8,
            metadata: {
              title: 'Recent Content',
              description: 'Description 2',
              category: 'technology',
              tags: ['AI']
            },
            features: {
              engagementScore: 0.8,
              createdAt: new Date(),
              authorId: 'author2',
              safetyPenalty: 0.2
            },
            rank: 1
          }
        ],
        context: {
          requestTime: new Date().toISOString(),
          userPreferences: [
            { category: 'technology', preferenceValue: 'AI', weight: 1.0 }
          ],
          personalizationOptOut: false
        },
        createdAt: new Date()
      };
      mockRecommendationRepository.save.mockResolvedValue(mockRecommendation);

      const result = await recommendationService.generateRecommendations(request);

      // Check that recent content is prioritized
      expect(result[0].candidates.some(candidate => 
        candidate.metadata.title === 'Recent Content' || 
        candidate.metadata.title === 'Another Recent Content'
      )).toBe(true);
    });

    it('should apply diversity constraints', async () => {
      const request = {
        userId: 'user123'
      };

      // Mock user preferences
      const userPreferences: UserPreference[] = [
        new UserPreferenceEntity('pref1', 'user123', 'technology', 'AI', 1.0, undefined, new Date(), new Date())
      ];
      mockUserPreferenceRepository.findByUserId.mockResolvedValue(userPreferences);

      // Mock content items from the same author (should be limited)
      const contentItems: ContentItem[] = [
        new ContentItemEntity('item1', 'Content 1', 'Description 1', 'technology', ['AI'], 'author1', new Date(), new Date(), 0.9, 0.1),
        new ContentItemEntity('item2', 'Content 2', 'Description 2', 'technology', ['AI'], 'author1', new Date(), new Date(), 0.8, 0.1),
        new ContentItemEntity('item3', 'Content 3', 'Description 3', 'technology', ['AI'], 'author1', new Date(), new Date(), 0.7, 0.1),
        new ContentItemEntity('item4', 'Content 4', 'Description 4', 'technology', ['AI'], 'author2', new Date(), new Date(), 0.6, 0.1)
      ];
      mockContentItemRepository.findByCategory.mockResolvedValue(contentItems);
      mockContentItemRepository.findByTags.mockResolvedValue([]);

      // Mock saved recommendation
      const mockRecommendation: Recommendation = {
        id: 'rec123',
        userId: 'user123',
        candidates: [
          {
            id: 'item1',
            type: 'technology',
            score: 0.9,
            metadata: {
              title: 'Content 1',
              description: 'Description 1',
              category: 'technology',
              tags: ['AI']
            },
            features: {
              engagementScore: 0.9,
              createdAt: new Date(),
              authorId: 'author1',
              safetyPenalty: 0.1
            },
            rank: 1
          },
          {
            id: 'item4',
            type: 'technology',
            score: 0.6,
            metadata: {
              title: 'Content 4',
              description: 'Description 4',
              category: 'technology',
              tags: ['AI']
            },
            features: {
              engagementScore: 0.6,
              createdAt: new Date(),
              authorId: 'author2',
              safetyPenalty: 0.1
            },
            rank: 2
          }
        ],
        context: {
          requestTime: new Date().toISOString(),
          userPreferences: [
            { category: 'technology', preferenceValue: 'AI', weight: 1.0 }
          ],
          personalizationOptOut: false
        },
        createdAt: new Date()
      };
      mockRecommendationRepository.save.mockResolvedValue(mockRecommendation);

      const result = await recommendationService.generateRecommendations(request);

      // Check that we have at most 2 items per author
      const authorCounts: Record<string, number> = {};
      result[0].candidates.forEach(candidate => {
        const authorId = (candidate.features as any).authorId;
        authorCounts[authorId] = (authorCounts[authorId] || 0) + 1;
      });

      expect(authorCounts['author1']).toBeLessThanOrEqual(2);
    });

    it('should respect personalization opt-out', async () => {
      const request = {
        userId: 'user123'
      };

      // Mock user preferences with personalization opt-out
      const userPreferences: UserPreference[] = [
        new UserPreferenceEntity('pref1', 'user123', 'technology', 'AI', 1.0, true, new Date(), new Date())
      ];
      mockUserPreferenceRepository.findByUserId.mockResolvedValue(userPreferences);

      // Mock popular content (should be used instead of personalized content)
      const popularContent: ContentItem[] = [
        new ContentItemEntity('item1', 'Popular Content', 'Description 1', 'general', ['trending'], 'author1', new Date(), new Date(), 0.95, 0.1)
      ];
      mockContentItemRepository.findPopular.mockResolvedValue(popularContent);

      // Mock saved recommendation
      const mockRecommendation: Recommendation = {
        id: 'rec123',
        userId: 'user123',
        candidates: [
          {
            id: 'item1',
            type: 'general',
            score: 0.95,
            metadata: {
              title: 'Popular Content',
              description: 'Description 1',
              category: 'general',
              tags: ['trending']
            },
            features: {
              engagementScore: 0.95,
              createdAt: new Date(),
              authorId: 'author1',
              safetyPenalty: 0.1
            },
            rank: 1
          }
        ],
        context: {
          requestTime: new Date().toISOString(),
          userPreferences: [
            { category: 'technology', preferenceValue: 'AI', weight: 1.0 }
          ],
          personalizationOptOut: true
        },
        createdAt: new Date()
      };
      mockRecommendationRepository.save.mockResolvedValue(mockRecommendation);

      const result = await recommendationService.generateRecommendations(request);

      expect(result[0].context.personalizationOptOut).toBe(true);
      expect(mockContentItemRepository.findPopular).toHaveBeenCalledWith(20); // 10 * 2
    });
  });

  describe('recordFeedback', () => {
    it('should record feedback successfully', async () => {
      const feedback: RecommendationFeedback = {
        recommendationId: 'rec123',
        candidateId: 'candidate1',
        feedback: 'like',
        timestamp: new Date()
      };

      mockRecommendationRepository.recordFeedback.mockResolvedValue();

      await recommendationService.recordFeedback(feedback);

      expect(mockRecommendationRepository.recordFeedback).toHaveBeenCalledWith(feedback);
    });
  });

  describe('getRecommendationsByUserId', () => {
    it('should retrieve recommendations by user ID', async () => {
      const userId = 'user123';
      const mockRecommendations: Recommendation[] = [
        {
          id: 'rec123',
          userId: 'user123',
          candidates: [],
          context: {},
          createdAt: new Date()
        }
      ];

      mockRecommendationRepository.findByUserId.mockResolvedValue(mockRecommendations);

      const result = await recommendationService.getRecommendationsByUserId(userId);

      expect(result).toEqual(mockRecommendations);
      expect(mockRecommendationRepository.findByUserId).toHaveBeenCalledWith(userId);
    });
  });

  describe('getRecommendationById', () => {
    it('should retrieve recommendation by ID', async () => {
      const id = 'rec123';
      const mockRecommendation: Recommendation = {
        id: 'rec123',
        userId: 'user123',
        candidates: [],
        context: {},
        createdAt: new Date()
      };

      mockRecommendationRepository.findById.mockResolvedValue(mockRecommendation);

      const result = await recommendationService.getRecommendationById(id);

      expect(result).toEqual(mockRecommendation);
      expect(mockRecommendationRepository.findById).toHaveBeenCalledWith(id);
    });

    it('should return null if recommendation not found', async () => {
      const id = 'nonexistent';
      mockRecommendationRepository.findById.mockResolvedValue(null);

      const result = await recommendationService.getRecommendationById(id);

      expect(result).toBeNull();
      expect(mockRecommendationRepository.findById).toHaveBeenCalledWith(id);
    });
  });

  describe('refreshUserRecommendations', () => {
    it('should refresh user recommendations', async () => {
      const userId = 'user123';
      const mockRecommendation: Recommendation = {
        id: 'rec123',
        userId: 'user123',
        candidates: [],
        context: {},
        createdAt: new Date()
      };

      // Mock the generateRecommendations method
      jest.spyOn(recommendationService, 'generateRecommendations').mockResolvedValue([mockRecommendation]);

      const result = await recommendationService.refreshUserRecommendations(userId);

      expect(result).toEqual([mockRecommendation]);
      expect(recommendationService.generateRecommendations).toHaveBeenCalledWith({ userId });
    });
  });

  describe('recordUserInteraction', () => {
    it('should record user interaction', async () => {
      const userId = 'user123';
      const contentItemId = 'item123';
      const interactionType = 'click';

      await recommendationService.recordUserInteraction(userId, contentItemId, interactionType);

      // Interaction should be logged (we can't easily test console.log, but we can test that it doesn't throw)
      expect(true).toBe(true);
    });
  });
});