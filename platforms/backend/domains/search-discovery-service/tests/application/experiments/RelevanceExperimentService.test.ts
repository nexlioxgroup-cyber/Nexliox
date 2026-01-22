import { RelevanceExperimentService, RelevanceConfig } from '../../../src/application/experiments/RelevanceExperimentService';

// Mock the database pool
const mockPool = {};

// Mock the ExperimentService
jest.mock('../../../src/infrastructure/experimentation/ExperimentService');

import { ExperimentService } from '../../../src/infrastructure/experimentation/ExperimentService';

const mockAssignUserToExperiment = jest.fn();
const mockGetExperiment = jest.fn();
const mockGetUserVariant = jest.fn();
const mockRecordResult = jest.fn();

(ExperimentService as jest.Mock).mockImplementation(() => {
  return {
    assignUserToExperiment: mockAssignUserToExperiment,
    getExperiment: mockGetExperiment,
    getUserVariant: mockGetUserVariant,
    recordResult: mockRecordResult,
  };
});

describe('RelevanceExperimentService', () => {
  let relevanceExperimentService: RelevanceExperimentService;

  beforeEach(() => {
    relevanceExperimentService = new RelevanceExperimentService(mockPool as any);
    mockAssignUserToExperiment.mockClear();
    mockGetExperiment.mockClear();
    mockGetUserVariant.mockClear();
    mockRecordResult.mockClear();
  });

  describe('getRelevanceConfig', () => {
    it('should return default config when experiment is not found', async () => {
      mockAssignUserToExperiment.mockResolvedValue('variant-1');
      mockGetExperiment.mockResolvedValue(null);

      const result = await relevanceExperimentService.getRelevanceConfig('user123');

      expect(result).toEqual({
        lexicalWeight: 0.7,
        semanticWeight: 0.3,
        popularityBoost: 1.2,
        freshnessDecay: 0.1,
        personalizationWeight: 0.5,
      });
    });

    it('should return default config when variant is not found', async () => {
      mockAssignUserToExperiment.mockResolvedValue('variant-1');
      mockGetExperiment.mockResolvedValue({
        id: 'relevance-ranking-v1',
        name: 'Relevance Ranking V1',
        description: 'Test experiment',
        enabled: true,
        variants: [],
        startDate: new Date(),
      });

      const result = await relevanceExperimentService.getRelevanceConfig('user123');

      expect(result).toEqual({
        lexicalWeight: 0.7,
        semanticWeight: 0.3,
        popularityBoost: 1.2,
        freshnessDecay: 0.1,
        personalizationWeight: 0.5,
      });
    });

    it('should return variant config when experiment and variant are found', async () => {
      mockAssignUserToExperiment.mockResolvedValue('variant-1');
      mockGetExperiment.mockResolvedValue({
        id: 'relevance-ranking-v1',
        name: 'Relevance Ranking V1',
        description: 'Test experiment',
        enabled: true,
        variants: [
          {
            id: 'variant-1',
            name: 'High Semantic Weight',
            weight: 0.5,
            config: {
              lexicalWeight: 0.3,
              semanticWeight: 0.7,
              popularityBoost: 1.5,
              freshnessDecay: 0.2,
              personalizationWeight: 0.8,
            },
          },
        ],
        startDate: new Date(),
      });

      const result = await relevanceExperimentService.getRelevanceConfig('user123');

      expect(result).toEqual({
        lexicalWeight: 0.3,
        semanticWeight: 0.7,
        popularityBoost: 1.5,
        freshnessDecay: 0.2,
        personalizationWeight: 0.8,
      });
    });

    it('should return default config when there is an error', async () => {
      mockAssignUserToExperiment.mockRejectedValue(new Error('Database error'));

      const result = await relevanceExperimentService.getRelevanceConfig('user123');

      expect(result).toEqual({
        lexicalWeight: 0.7,
        semanticWeight: 0.3,
        popularityBoost: 1.2,
        freshnessDecay: 0.1,
        personalizationWeight: 0.5,
      });
    });
  });

  describe('recordResult', () => {
    it('should record result when user is assigned to variant', async () => {
      mockGetUserVariant.mockResolvedValue('variant-1');

      await relevanceExperimentService.recordResult('user123', 'click_through_rate', 0.25);

      expect(mockRecordResult).toHaveBeenCalledWith({
        experimentId: 'relevance-ranking-v1',
        variantId: 'variant-1',
        metricName: 'click_through_rate',
        value: 0.25,
        timestamp: expect.any(Date),
      });
    });

    it('should not record result when user is not assigned to variant', async () => {
      mockGetUserVariant.mockResolvedValue(null);

      await relevanceExperimentService.recordResult('user123', 'click_through_rate', 0.25);

      expect(mockRecordResult).not.toHaveBeenCalled();
    });

    it('should handle errors gracefully', async () => {
      mockGetUserVariant.mockRejectedValue(new Error('Database error'));

      await expect(relevanceExperimentService.recordResult('user123', 'click_through_rate', 0.25))
        .resolves.toBeUndefined();
    });
  });

  describe('getDefaultConfig', () => {
    it('should return the default configuration', () => {
      // Access private method through reflection
      const defaultConfig = (relevanceExperimentService as any).getDefaultConfig();
      
      expect(defaultConfig).toEqual({
        lexicalWeight: 0.7,
        semanticWeight: 0.3,
        popularityBoost: 1.2,
        freshnessDecay: 0.1,
        personalizationWeight: 0.5,
      });
    });
  });
});