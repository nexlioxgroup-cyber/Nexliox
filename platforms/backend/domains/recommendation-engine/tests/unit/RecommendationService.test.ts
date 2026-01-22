import { RecommendationService } from '../../src/application/services/RecommendationService';
import { RecommendationServiceImpl } from '../../src/application/services/RecommendationServiceImpl';
import { Candidate } from '../../src/domain/models/Candidate';
import { GenerateRecommendationsRequest } from '../../src/application/services/RecommendationService';

// Mock repositories
const mockRecommendationRepository = {
  save: jest.fn(),
  findById: jest.fn(),
  findByUserId: jest.fn(),
  recordFeedback: jest.fn(),
  deleteById: jest.fn(),
  saveBatch: jest.fn(),
  update: jest.fn(),
  delete: jest.fn()
};

const mockContentItemRepository = {
  findPopular: jest.fn(),
  findByCategory: jest.fn(),
  findByTags: jest.fn()
};

const mockUserPreferenceRepository = {
  findByUserId: jest.fn(),
  save: jest.fn(),
  update: jest.fn(),
  delete: jest.fn()
};

const mockCandidateService = {
  generateCandidates: jest.fn()
};

const mockFeatureService = {
  getFeatureVector: jest.fn(),
  getFeatureVectorById: jest.fn(),
  saveFeatureVector: jest.fn()
};

// Mock the external dependencies
jest.mock('../../src/infrastructure/analytics/ClickHouseClient');
jest.mock('../../src/infrastructure/eventbus/KafkaClient');
jest.mock('../../src/infrastructure/ai/AiGatewayClient');
jest.mock('../../src/infrastructure/security/AnonymizationService');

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
    it('should generate recommendations successfully', async () => {
      const request: GenerateRecommendationsRequest = {
        userId: 'user123',
        context: { userId: 'user123' },
        limit: 10
      };

      const mockCandidates: Candidate[] = [
        {
          id: 'candidate1',
          type: 'post',
          score: 0.9,
          features: [],
          metadata: {}
        }
      ];

      const mockRecommendation = {
        id: 'rec123',
        userId: 'user123',
        candidates: mockCandidates,
        context: { userId: 'user123' },
        createdAt: new Date()
      };

      // Mock the repository responses
      mockUserPreferenceRepository.findByUserId.mockResolvedValue([]);
      mockContentItemRepository.findPopular.mockResolvedValue([]);
      mockFeatureService.getFeatureVector.mockResolvedValue(null);
      mockCandidateService.generateCandidates.mockResolvedValue(mockCandidates);
      mockRecommendationRepository.save.mockResolvedValue(mockRecommendation);

      const result = await recommendationService.generateRecommendations(request);

      expect(result).toEqual([mockRecommendation]);
      expect(mockUserPreferenceRepository.findByUserId).toHaveBeenCalledWith('user123');
      expect(mockContentItemRepository.findPopular).toHaveBeenCalledWith(20);
      expect(mockRecommendationRepository.save).toHaveBeenCalledWith(expect.objectContaining({
        userId: 'user123',
        candidates: mockCandidates
      }));
    });

    it('should apply safety filter constraint', async () => {
      const request: GenerateRecommendationsRequest = {
        userId: 'user123',
        context: { userId: 'user123' }
      };

      const mockCandidates: Candidate[] = [
        {
          id: 'candidate1',
          type: 'post',
          score: 0.9,
          features: [],
          metadata: { safety_penalty: 0.9 } // Above threshold, should be filtered out
        },
        {
          id: 'candidate2',
          type: 'post',
          score: 0.8,
          features: [],
          metadata: { safety_penalty: 0.7 } // Below threshold, should be included
        }
      ];

      // Mock the repository responses
      mockUserPreferenceRepository.findByUserId.mockResolvedValue([]);
      mockContentItemRepository.findPopular.mockResolvedValue([]);
      mockFeatureService.getFeatureVector.mockResolvedValue(null);
      mockCandidateService.generateCandidates.mockResolvedValue(mockCandidates);
      mockRecommendationRepository.save.mockImplementation((rec) => Promise.resolve(rec));

      const result = await recommendationService.generateRecommendations(request);

      expect(result[0].candidates).toHaveLength(1);
      expect(result[0].candidates[0].id).toBe('candidate2');
    });
  });

  describe('recordFeedback', () => {
    it('should record feedback successfully', async () => {
      const feedback = {
        recommendationId: 'rec123',
        candidateId: 'candidate1',
        feedback: 'like' as const,
        timestamp: new Date()
      };

      mockRecommendationRepository.recordFeedback.mockResolvedValue(undefined);

      await recommendationService.recordFeedback(feedback);

      expect(mockRecommendationRepository.recordFeedback).toHaveBeenCalledWith(feedback);
    });
  });
});