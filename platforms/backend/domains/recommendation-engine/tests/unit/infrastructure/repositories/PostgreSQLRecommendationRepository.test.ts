import { Pool } from 'pg';
import { PostgreSQLRecommendationRepository } from '../../../../src/infrastructure/repositories/PostgreSQLRecommendationRepository';
import { RecommendationEntity } from '../../../../src/domain/models/Recommendation';

// Mock the database pool
const mockDb = {
  query: jest.fn(),
  connect: jest.fn()
} as any;

describe('PostgreSQLRecommendationRepository', () => {
  let repository: PostgreSQLRecommendationRepository;

  beforeEach(() => {
    repository = new PostgreSQLRecommendationRepository(mockDb);
    jest.clearAllMocks();
  });

  describe('save', () => {
    it('should save a recommendation', async () => {
      // Arrange
      const recommendation = RecommendationEntity.create(
        'user123',
        [{ id: 'content456' }],
        { source: 'preferences' }
      );

      const mockResult = {
        rows: [{
          id: recommendation.id,
          user_id: recommendation.userId,
          candidates: recommendation.candidates,
          context: recommendation.context,
          created_at: recommendation.createdAt,
          served_at: recommendation.servedAt
        }]
      };

      mockDb.query.mockResolvedValue(mockResult);

      // Act
      const result = await repository.save(recommendation);

      // Assert
      expect(result).toEqual(recommendation);
      expect(mockDb.query).toHaveBeenCalledWith(expect.any(String), [
        recommendation.id,
        recommendation.userId,
        JSON.stringify(recommendation.candidates),
        JSON.stringify(recommendation.context),
        'default', // model_version
        'default', // algorithm_type
        0.0, // confidence_score
        recommendation.createdAt,
        recommendation.servedAt,
        null // expires_at
      ]);
    });
  });

  describe('findById', () => {
    it('should retrieve a recommendation by ID', async () => {
      // Arrange
      const recommendationId = 'rec123';
      const mockResult = {
        rows: [{
          id: recommendationId,
          user_id: 'user123',
          candidates: [{ id: 'content456' }],
          context: { source: 'preferences' },
          created_at: new Date(),
          served_at: new Date()
        }]
      };

      mockDb.query.mockResolvedValue(mockResult);

      // Act
      const result = await repository.findById(recommendationId);

      // Assert
      expect(result).toBeDefined();
      expect(result?.id).toBe(recommendationId);
      expect(mockDb.query).toHaveBeenCalledWith(expect.any(String), [recommendationId]);
    });

    it('should return null if recommendation not found', async () => {
      // Arrange
      const recommendationId = 'nonexistent';
      const mockResult = { rows: [] };

      mockDb.query.mockResolvedValue(mockResult);

      // Act
      const result = await repository.findById(recommendationId);

      // Assert
      expect(result).toBeNull();
    });
  });

  describe('saveBatch', () => {
    it('should save multiple recommendations in a transaction', async () => {
      // Arrange
      const recommendations = [
        RecommendationEntity.create('user123', [{ id: 'content1' }], { source: 'popular' }),
        RecommendationEntity.create('user123', [{ id: 'content2' }], { source: 'preferences' })
      ];

      const mockClient = {
        query: jest.fn(),
        release: jest.fn()
      };

      mockClient.query.mockResolvedValue({ rows: [{}] });
      mockDb.connect.mockResolvedValue(mockClient);

      // Act
      const result = await repository.saveBatch(recommendations);

      // Assert
      expect(result).toHaveLength(2);
      expect(mockClient.query).toHaveBeenCalledTimes(7); // BEGIN + 2 INSERTs + COMMIT
      expect(mockClient.release).toHaveBeenCalled();
    });
  });
});